import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, CheckCircle2, Copy, RefreshCw, Link as LinkIcon, Zap } from "lucide-react";

interface ApiConfig {
  connected: boolean;
  metaAppId: string;
  phoneNumberId: string;
  wabaId: string;
  accessToken: string;
  businessName: string;
  businessAbout: string;
  webhookUrl: string;
  webhookVerifyToken: string;
}

const apiFormSchema = z.object({
  metaAppId: z.string().min(1, "Meta App ID is required"),
  phoneNumberId: z.string().min(1, "Phone Number ID is required"),
  wabaId: z.string().min(1, "WhatsApp Business Account ID is required"),
  accessToken: z.string().min(1, "Access Token is required"),
  businessName: z.string().min(1, "Business name is required"),
  businessAbout: z.string(),
  webhookVerifyToken: z.string().min(8, "Verification token must be at least 8 characters"),
});

type ApiFormValues = z.infer<typeof apiFormSchema>;

declare global {
  interface Window {
    FB: any;
    fbAsyncInit: () => void;
  }
}

export default function ApiSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("embedded-signup");
  const [showToken, setShowToken] = useState(false);
  const [fbSdkLoaded, setFbSdkLoaded] = useState(false);
  
  const { data: apiConfig, isLoading } = useQuery<ApiConfig>({
    queryKey: ["/api/whatsapp/config"],
  });
  
  const form = useForm<ApiFormValues>({
    resolver: zodResolver(apiFormSchema),
    defaultValues: {
      metaAppId: "",
      phoneNumberId: "",
      wabaId: "",
      accessToken: "",
      businessName: "",
      businessAbout: "",
      webhookVerifyToken: "",
    },
  });
  
  const updateConfig = useMutation({
    mutationFn: (data: ApiFormValues) => 
      apiRequest("POST", "/api/whatsapp/config", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/config"] });
      toast({
        title: "Configuration updated",
        description: "Your WhatsApp API settings have been saved",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to update configuration",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    }
  });
  
  const verifyConnection = useMutation({
    mutationFn: () => apiRequest("POST", "/api/whatsapp/verify", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/config"] });
      toast({
        title: "Connection verified",
        description: "Your WhatsApp API connection is working properly",
      });
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : "Failed to connect to WhatsApp API";
      toast({
        title: "Connection failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  });
  
  // Load Facebook SDK
  useEffect(() => {
    if (window.FB) {
      setFbSdkLoaded(true);
      return;
    }

    const appId = apiConfig?.metaAppId || import.meta.env.VITE_META_APP_ID;
    
    if (!appId) {
      console.warn('Meta App ID not configured. Embedded signup will not work.');
      return;
    }

    window.fbAsyncInit = function() {
      window.FB.init({
        appId: appId,
        cookie: true,
        xfbml: true,
        version: 'v22.0'
      });
      setFbSdkLoaded(true);
    };

    const script = document.createElement('script');
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [apiConfig?.metaAppId]);

  // Listen for WhatsApp signup completion
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.facebook.com" && 
          event.origin !== "https://web.facebook.com") {
        return;
      }
      
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'WA_EMBEDDED_SIGNUP' && data.event === 'FINISH') {
          console.log('WhatsApp Signup Event:', data);
          toast({
            title: "Signup Progress",
            description: "WhatsApp signup is being completed...",
          });
        }
      } catch (e) {
        // Non-JSON message, ignore
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [toast]);

  // When data is loaded, update form values
  useEffect(() => {
    if (apiConfig) {
      form.reset({
        metaAppId: apiConfig.metaAppId,
        phoneNumberId: apiConfig.phoneNumberId,
        wabaId: apiConfig.wabaId,
        accessToken: apiConfig.accessToken,
        businessName: apiConfig.businessName,
        businessAbout: apiConfig.businessAbout,
        webhookVerifyToken: apiConfig.webhookVerifyToken,
      });
    }
  }, [apiConfig, form]);
  
  const exchangeToken = useMutation({
    mutationFn: (code: string) => 
      apiRequest("POST", "/api/whatsapp/embedded-signup/exchange", { code }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/config"] });
      toast({
        title: "WhatsApp Connected!",
        description: "Your WhatsApp Business account has been connected successfully",
      });
      setSelectedTab("api-keys");
    },
    onError: (error) => {
      toast({
        title: "Connection failed",
        description: error instanceof Error ? error.message : "Failed to complete WhatsApp signup",
        variant: "destructive",
      });
    }
  });

  const launchWhatsAppSignup = () => {
    const appId = apiConfig?.metaAppId || import.meta.env.VITE_META_APP_ID;
    
    if (!appId) {
      toast({
        title: "Configuration required",
        description: "Meta App ID is not configured. Please configure it in the API Configuration tab or contact support.",
        variant: "destructive",
      });
      return;
    }

    if (!window.FB) {
      toast({
        title: "SDK not loaded",
        description: "Facebook SDK is still loading. Please wait a moment and try again.",
        variant: "destructive",
      });
      return;
    }

    window.FB.login((response: any) => {
      if (response.authResponse) {
        const code = response.authResponse.code;
        console.log('Authorization Code received:', code);
        exchangeToken.mutate(code);
      } else {
        console.log('Signup response:', response);
        toast({
          title: "Signup cancelled",
          description: response.status === 'not_authorized' 
            ? "You need to authorize the app to continue" 
            : "You cancelled the WhatsApp signup process",
        });
      }
    }, {
      config_id: '24513082438371813',
      response_type: 'code',
      override_default_response_type: true,
      extras: {
        feature: 'whatsapp_embedded_signup',
        setup: {}
      }
    });
  };

  const onSubmit = (data: ApiFormValues) => {
    updateConfig.mutate(data);
  };
  
  const copyToClipboard = (text: string, description: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description,
    });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-neutral-800">API Settings</h1>
        <p className="text-neutral-600">Configure your WhatsApp Cloud API connection</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>WhatsApp Business API Configuration</CardTitle>
              <CardDescription>
                Enter your Meta for Developers API credentials to connect with WhatsApp
              </CardDescription>
            </CardHeader>
            
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <div className="px-6">
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="embedded-signup" data-testid="tab-embedded-signup">
                    <Zap className="h-4 w-4 mr-1" />
                    Quick Setup
                  </TabsTrigger>
                  <TabsTrigger value="api-keys" data-testid="tab-api-keys">API Configuration</TabsTrigger>
                  <TabsTrigger value="business" data-testid="tab-business">Business Profile</TabsTrigger>
                  <TabsTrigger value="webhooks" data-testid="tab-webhooks">Webhooks</TabsTrigger>
                </TabsList>
              </div>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <TabsContent value="embedded-signup" className="p-0">
                    <CardContent className="pt-6 space-y-6">
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
                        <div className="flex items-start gap-4">
                          <div className="bg-white rounded-full p-3 shadow-sm">
                            <Zap className="h-6 w-6 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                              WhatsApp Embedded Signup
                            </h3>
                            <p className="text-sm text-neutral-600 mb-4">
                              Connect your WhatsApp Business account in minutes using Meta's streamlined OAuth flow. 
                              This method automatically configures your webhooks, phone numbers, and access tokens.
                            </p>
                            <div className="bg-white rounded-lg p-4 mb-4">
                              <h4 className="text-sm font-medium text-neutral-700 mb-2">What you'll get:</h4>
                              <ul className="space-y-2 text-sm text-neutral-600">
                                <li className="flex items-center">
                                  <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
                                  Automatic webhook configuration
                                </li>
                                <li className="flex items-center">
                                  <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
                                  Secure access token generation
                                </li>
                                <li className="flex items-center">
                                  <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
                                  Phone number setup & verification
                                </li>
                                <li className="flex items-center">
                                  <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
                                  Business profile configuration
                                </li>
                              </ul>
                            </div>
                            <Button
                              type="button"
                              size="lg"
                              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                              onClick={launchWhatsAppSignup}
                              disabled={exchangeToken.isPending || !fbSdkLoaded}
                              data-testid="button-whatsapp-signup"
                            >
                              {exchangeToken.isPending ? (
                                <>
                                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Connecting...
                                </>
                              ) : !fbSdkLoaded ? (
                                <>
                                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Loading...
                                </>
                              ) : (
                                <>
                                  <i className="fab fa-whatsapp mr-2"></i>
                                  Connect WhatsApp Business
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="border-t pt-4">
                        <p className="text-sm text-neutral-500 text-center">
                          Already have your API credentials?{" "}
                          <button
                            type="button"
                            onClick={() => setSelectedTab("api-keys")}
                            className="text-primary-dark hover:text-primary font-medium"
                            data-testid="link-manual-setup"
                          >
                            Switch to manual setup
                          </button>
                        </p>
                      </div>
                    </CardContent>
                  </TabsContent>
                  
                  <TabsContent value="api-keys" className="p-0">
                    <CardContent className="pt-6 space-y-4">
                      <FormField
                        control={form.control}
                        name="metaAppId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Meta App ID</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your Meta App ID" {...field} />
                            </FormControl>
                            <FormDescription>
                              Found in the Meta for Developers dashboard
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phoneNumberId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number ID</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your Phone Number ID" {...field} />
                            </FormControl>
                            <FormDescription>
                              Found in WhatsApp &gt; API Setup in Meta dashboard
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="wabaId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>WhatsApp Business Account ID</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your WABA ID" {...field} />
                            </FormControl>
                            <FormDescription>
                              Your WhatsApp Business Account identifier
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="accessToken"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Access Token</FormLabel>
                            <div className="flex">
                              <FormControl>
                                <Input 
                                  type={showToken ? "text" : "password"} 
                                  placeholder="Enter your Access Token" 
                                  {...field}
                                />
                              </FormControl>
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="icon" 
                                className="ml-2"
                                onClick={() => setShowToken(!showToken)}
                              >
                                <i className={`fas fa-${showToken ? 'eye-slash' : 'eye'}`}></i>
                              </Button>
                            </div>
                            <FormDescription>
                              Permanent access token from Meta for Developers
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </TabsContent>
                  
                  <TabsContent value="business" className="p-0">
                    <CardContent className="pt-6 space-y-4">
                      <FormField
                        control={form.control}
                        name="businessName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Your business name" {...field} />
                            </FormControl>
                            <FormDescription>
                              This will be displayed to your contacts
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="businessAbout"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>About</FormLabel>
                            <FormControl>
                              <Input placeholder="About your business" {...field} />
                            </FormControl>
                            <FormDescription>
                              A short description about your business
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </TabsContent>
                  
                  <TabsContent value="webhooks" className="p-0">
                    <CardContent className="pt-6 space-y-4">
                      <div>
                        <FormLabel>Webhook URL</FormLabel>
                        <div className="flex mt-1.5">
                          <Input 
                            value={apiConfig?.webhookUrl || ""}
                            readOnly
                            className="bg-neutral-50"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="icon" 
                            className="ml-2"
                            onClick={() => copyToClipboard(
                              apiConfig?.webhookUrl || "", 
                              "Webhook URL copied to clipboard"
                            )}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-sm text-neutral-500 mt-1.5">
                          Add this URL to your Meta for Developers webhook configuration
                        </p>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="webhookVerifyToken"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Webhook Verify Token</FormLabel>
                            <div className="flex">
                              <FormControl>
                                <Input 
                                  type={showToken ? "text" : "password"} 
                                  placeholder="Verification token" 
                                  {...field}
                                />
                              </FormControl>
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="icon" 
                                className="ml-2"
                                onClick={() => setShowToken(!showToken)}
                              >
                                <i className={`fas fa-${showToken ? 'eye-slash' : 'eye'}`}></i>
                              </Button>
                            </div>
                            <FormDescription>
                              This token will be used to verify webhook requests from Meta
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="bg-neutral-50 rounded-md p-4 border border-neutral-200">
                        <h4 className="text-sm font-medium mb-2">Webhook Fields to Subscribe</h4>
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <Checkbox id="messages" defaultChecked />
                            <label htmlFor="messages" className="ml-2 text-sm">
                              messages
                            </label>
                          </div>
                          <div className="flex items-center">
                            <Checkbox id="message_status" defaultChecked />
                            <label htmlFor="message_status" className="ml-2 text-sm">
                              message_status
                            </label>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </TabsContent>
                  
                  <CardFooter className="flex justify-between border-t p-6">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => verifyConnection.mutate()}
                      disabled={verifyConnection.isPending}
                    >
                      {verifyConnection.isPending ? (
                        <>
                          <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Verifying...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Test Connection
                        </>
                      )}
                    </Button>
                    
                    <Button type="submit" disabled={updateConfig.isPending}>
                      {updateConfig.isPending ? "Saving..." : "Save Settings"}
                    </Button>
                  </CardFooter>
                </form>
              </Form>
            </Tabs>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Connection Status</CardTitle>
              <CardDescription>
                Current WhatsApp API connection status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-10 bg-gray-200 rounded"></div>
                  <div className="h-24 bg-gray-200 rounded"></div>
                </div>
              ) : apiConfig?.connected ? (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">Connected</AlertTitle>
                  <AlertDescription className="text-green-700">
                    Your WhatsApp Business API is properly configured and connected.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="bg-yellow-50 border-yellow-200">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertTitle className="text-yellow-800">Not Connected</AlertTitle>
                  <AlertDescription className="text-yellow-700">
                    Please configure your WhatsApp API credentials to connect your account.
                  </AlertDescription>
                </Alert>
              )}
              
              <div className="mt-6 space-y-4">
                <h4 className="text-sm font-medium">Quick Links</h4>
                <ul className="space-y-2">
                  <li>
                    <a 
                      href="https://developers.facebook.com/apps/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary-dark hover:text-primary flex items-center"
                    >
                      <LinkIcon className="h-3.5 w-3.5 mr-2" />
                      Meta for Developers Dashboard
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://developers.facebook.com/docs/whatsapp/cloud-api/get-started" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary-dark hover:text-primary flex items-center"
                    >
                      <LinkIcon className="h-3.5 w-3.5 mr-2" />
                      WhatsApp Cloud API Documentation
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://business.facebook.com/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary-dark hover:text-primary flex items-center"
                    >
                      <LinkIcon className="h-3.5 w-3.5 mr-2" />
                      Business Manager
                    </a>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Setup Guide</CardTitle>
              <CardDescription>
                Follow these steps to set up your WhatsApp API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4 list-decimal list-inside text-sm">
                <li className="text-neutral-700">
                  <span className="font-medium">Create a Meta for Developers account</span>
                  <p className="text-neutral-500 ml-5 mt-1">
                    Sign up at developers.facebook.com if you haven't already
                  </p>
                </li>
                <li className="text-neutral-700">
                  <span className="font-medium">Create a Meta App</span>
                  <p className="text-neutral-500 ml-5 mt-1">
                    Set up a new app with WhatsApp integration
                  </p>
                </li>
                <li className="text-neutral-700">
                  <span className="font-medium">Set up WhatsApp Business Account</span>
                  <p className="text-neutral-500 ml-5 mt-1">
                    Link your business phone number to your account
                  </p>
                </li>
                <li className="text-neutral-700">
                  <span className="font-medium">Generate access token</span>
                  <p className="text-neutral-500 ml-5 mt-1">
                    Create a permanent access token in the Meta dashboard
                  </p>
                </li>
                <li className="text-neutral-700">
                  <span className="font-medium">Configure webhooks</span>
                  <p className="text-neutral-500 ml-5 mt-1">
                    Add our webhook URL to your app configuration
                  </p>
                </li>
              </ol>
              
              <div className="mt-6">
                <Button variant="outline" className="w-full">
                  <i className="fas fa-book mr-2"></i>
                  View Detailed Guide
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
