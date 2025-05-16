import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Lock, Key, AlertTriangle, CheckCircle } from "lucide-react";

// Form schema for API key configuration
const formSchema = z.object({
  openaiApiKey: z.string().min(1, "API Key is required"),
  isEnabled: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

export default function AiSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showApiKey, setShowApiKey] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "success" | "error">("idle");
  
  // Fetch current AI configuration
  const { data: aiConfig, isLoading } = useQuery({
    queryKey: ["/api/ai"],
    retry: false,
  });
  
  // Initialize form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      openaiApiKey: "",
      isEnabled: true,
    },
  });
  
  // Update form values when data is loaded
  useEffect(() => {
    if (aiConfig) {
      form.reset({
        // If the API key exists (shown as masked), use a placeholder
        // The user will need to enter the key again when updating
        openaiApiKey: aiConfig.openaiApiKey ? "" : "",
        isEnabled: aiConfig.isEnabled,
      });
    }
  }, [aiConfig, form]);
  
  // Update AI configuration
  const updateMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await apiRequest("POST", "/api/ai", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "AI settings updated",
        description: "Your OpenAI API key has been saved and AI features are now available.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ai"] });
      setTestStatus("idle");
    },
    onError: (error) => {
      toast({
        title: "Error updating AI settings",
        description: "There was a problem saving your OpenAI API key.",
        variant: "destructive",
      });
    },
  });
  
  // Test API key
  const testMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/test", {});
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setTestStatus("success");
        toast({
          title: "API key is valid",
          description: "Your OpenAI API key is working correctly.",
        });
      } else {
        setTestStatus("error");
        toast({
          title: "API key validation failed",
          description: data.message || "Please check your API key and try again.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      setTestStatus("error");
      toast({
        title: "API key validation failed",
        description: "There was a problem testing your OpenAI API key.",
        variant: "destructive",
      });
    },
  });
  
  // Handle form submission
  const onSubmit = (data: FormValues) => {
    updateMutation.mutate(data);
  };
  
  // Test the current API key
  const testApiKey = () => {
    testMutation.mutate();
  };
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">AI Settings</h1>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>OpenAI Integration</CardTitle>
          <CardDescription>
            Connect your OpenAI account to enable AI features like message optimization, 
            automated replies, and sentiment analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {aiConfig && aiConfig.openaiApiKey && (
            <Alert className="mb-6">
              <CheckCircle className="h-4 w-4" />
              <AlertTitle>API Key Configured</AlertTitle>
              <AlertDescription>
                Your OpenAI API key is currently configured and {aiConfig.isEnabled ? "enabled" : "disabled"}.
              </AlertDescription>
            </Alert>
          )}
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="openaiApiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OpenAI API Key</FormLabel>
                    <div className="flex">
                      <FormControl>
                        <div className="relative flex-grow">
                          <Input
                            placeholder={aiConfig?.openaiApiKey ? "••••••••••••••••••••••••••••••" : "Enter your OpenAI API key"}
                            type={showApiKey ? "text" : "password"}
                            {...field}
                          />
                          <Key className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        </div>
                      </FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="ml-2"
                        onClick={() => setShowApiKey(!showApiKey)}
                      >
                        <Lock className="h-4 w-4" />
                      </Button>
                    </div>
                    <FormDescription>
                      Your OpenAI API key is stored securely and used only for processing requests initiated by you.
                      {aiConfig?.openaiApiKey && " Leave blank to keep using your existing API key."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="isEnabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Enable AI Features</FormLabel>
                      <FormDescription>
                        Turn AI features on or off across your account
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={testApiKey}
                  disabled={!aiConfig?.openaiApiKey || !aiConfig?.isEnabled || testMutation.isPending}
                >
                  {testMutation.isPending ? "Testing..." : "Test API Key"}
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? "Saving..." : "Save Settings"}
                </Button>
              </div>
              
              {testStatus === "success" && (
                <Alert variant="default" className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">API Key Valid</AlertTitle>
                  <AlertDescription className="text-green-700">
                    Your OpenAI API key is working correctly. AI features are ready to use.
                  </AlertDescription>
                </Alert>
              )}
              
              {testStatus === "error" && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>API Key Invalid</AlertTitle>
                  <AlertDescription>
                    There was a problem with your OpenAI API key. Please check that it's valid and has sufficient credits.
                  </AlertDescription>
                </Alert>
              )}
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col items-start bg-muted/50 text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>Note:</strong> You'll need your own OpenAI API key to use AI features. Your account will be billed by OpenAI based on your usage.
          </p>
          <p>
            Don't have an API key? <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary underline">Get one from OpenAI</a>
          </p>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>AI Features</CardTitle>
          <CardDescription>
            These features are available when you provide your OpenAI API key
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Message Optimization</h3>
              <p className="text-sm text-muted-foreground">
                Improve your message grammar, tone, and clarity before sending
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Smart Reply Suggestions</h3>
              <p className="text-sm text-muted-foreground">
                Get AI-powered response suggestions based on message context
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Sentiment Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Understand the sentiment of incoming messages for better customer service
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Content Generation</h3>
              <p className="text-sm text-muted-foreground">
                Generate template content and marketing messages with AI assistance
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}