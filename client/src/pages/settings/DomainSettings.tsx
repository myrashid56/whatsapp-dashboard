import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Globe, Check, AlertTriangle } from "lucide-react";
import { 
  useDomainConfig, 
  useUpdateDomainConfig, 
  useVerifyDomain, 
  useDeleteDomain, 
  useExportApplication 
} from "@/hooks/useDomainConfig";
import type { DomainConfig } from "@shared/schema";

const formSchema = z.object({
  domain: z.string().min(4, "Domain must be at least 4 characters").refine(
    value => {
      const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z][a-zA-Z0-9\-]{0,61}[a-zA-Z0-9]$/;
      return domainRegex.test(value);
    },
    {
      message: "Please enter a valid domain (e.g., example.com)"
    }
  ),
});

type FormValues = z.infer<typeof formSchema>;

export default function DomainSettings() {
  const { toast } = useToast();
  const [domainStatus, setDomainStatus] = useState<"idle" | "verifying" | "verified" | "failed">("idle");
  const [currentDomain, setCurrentDomain] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      domain: "",
    },
  });

  const { data: domainData, isLoading: isLoadingDomain } = useDomainConfig() as {
    data: { domain?: DomainConfig };
    isLoading: boolean;
  };
  const { mutate: updateDomain, isPending: isUpdatingDomain } = useUpdateDomainConfig();
  const { mutate: verifyDomain, isPending: isVerifyingDomain } = useVerifyDomain();
  const { mutate: deleteDomain, isPending: isDeletingDomain } = useDeleteDomain();
  const { mutate: exportApp, isPending: isExporting } = useExportApplication();
  
  // Set initial form values and domain status when data is loaded
  React.useEffect(() => {
    if (domainData && domainData.domain) {
      setCurrentDomain(domainData.domain.domain);
      setDomainStatus(domainData.domain.status === "active" ? "verified" : "idle");
    }
  }, [domainData]);
  
  const onSubmit = (data: FormValues) => {
    setDomainStatus("verifying");
    
    updateDomain(
      { domain: data.domain },
      {
        onSuccess: (response) => {
          // After adding domain, trigger verification
          verifyDomain(undefined, {
            onSuccess: (verifyResponse) => {
              setDomainStatus("verified");
              setCurrentDomain(data.domain);
              
              toast({
                title: "Domain verified",
                description: "Your custom domain has been successfully verified and configured.",
              });
              
              form.reset();
            },
            onError: (error) => {
              setDomainStatus("failed");
              toast({
                title: "Verification failed",
                description: "Unable to verify your domain. Please check your DNS settings and try again.",
                variant: "destructive",
              });
            }
          });
        },
        onError: (error) => {
          setDomainStatus("idle");
          toast({
            title: "Failed to add domain",
            description: "Please check that the domain is valid and try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleRemoveDomain = () => {
    deleteDomain(
      undefined,
      {
        onSuccess: () => {
          setDomainStatus("idle");
          setCurrentDomain(null);
          
          toast({
            title: "Domain removed",
            description: "Your custom domain has been removed successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error removing domain",
            description: "Failed to remove the domain. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleExportApplication = () => {
    toast({
      title: "Export in progress",
      description: "Your application is being prepared for download. This may take a moment.",
    });
    
    exportApp(
      undefined,
      {
        onSuccess: (response: any) => {
          toast({
            title: "Export complete",
            description: "Your application has been exported and is ready for download.",
          });
          
          // Create a download link to the exported deployment guide
          if (response && response.exportData && response.exportData.downloadUrl) {
            const downloadLink = document.createElement('a');
            downloadLink.href = response.exportData.downloadUrl;
            downloadLink.target = '_blank';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
          }
        },
        onError: (error) => {
          toast({
            title: "Export failed",
            description: "Unable to export your application. Please ensure your domain is verified and try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Domain Settings</h1>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Custom Domain</CardTitle>
          <CardDescription>
            Configure a custom domain for your WhatsApp Cloud API instance. This allows you to 
            host the application on your own domain.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentDomain && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <Check className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800">Domain Active</AlertTitle>
              <AlertDescription className="text-green-700">
                Your application is currently using the custom domain: <strong>{currentDomain}</strong>
              </AlertDescription>
            </Alert>
          )}
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="domain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Domain Name</FormLabel>
                    <div className="flex">
                      <FormControl>
                        <div className="relative flex-grow">
                          <Input
                            placeholder="yourdomain.com"
                            {...field}
                            disabled={domainStatus === "verified" || domainStatus === "verifying"}
                          />
                          <Globe className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        </div>
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {domainStatus !== "verified" && (
                <Button 
                  type="submit" 
                  disabled={domainStatus === "verifying"}
                >
                  {domainStatus === "verifying" ? "Verifying..." : "Add Domain"}
                </Button>
              )}
              
              {domainStatus === "verified" && (
                <div className="flex space-x-4">
                  <Button 
                    type="button" 
                    variant="destructive"
                    onClick={handleRemoveDomain}
                  >
                    Remove Domain
                  </Button>
                  
                  <Button 
                    type="button"
                    onClick={handleExportApplication}
                  >
                    Export Application
                  </Button>
                </div>
              )}
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col items-start bg-muted/50 text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>Note:</strong> To use a custom domain, you'll need to:
          </p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Configure DNS settings for your domain to point to your hosting server</li>
            <li>Set up SSL/TLS certificates for secure HTTPS connections</li>
            <li>Configure your web server (Nginx, Apache, etc.) to serve the application</li>
          </ol>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Self-Hosting Instructions</CardTitle>
          <CardDescription>
            Follow these steps to self-host your WhatsApp Cloud API application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">1. Export Your Application</h3>
              <p className="text-sm text-muted-foreground">
                Use the "Export Application" button above after configuring your domain. This will download a ZIP file containing your application with all necessary configuration files.
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">2. Set Up Your Server</h3>
              <p className="text-sm text-muted-foreground">
                Prepare a server with Node.js (v18+) and PostgreSQL (v14+) installed. You'll need to create a database for the application.
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">3. Deploy Configuration</h3>
              <p className="text-sm text-muted-foreground">
                Extract the ZIP file to your server and configure environment variables for your database connection, session secrets, and other settings.
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">4. Start the Application</h3>
              <p className="text-sm text-muted-foreground">
                Run <code className="bg-neutral-100 px-1 py-0.5 rounded">npm install</code> to install dependencies, then <code className="bg-neutral-100 px-1 py-0.5 rounded">npm run start</code> to start the server. For production, we recommend using PM2 or a similar process manager.
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">5. Configure Web Server</h3>
              <p className="text-sm text-muted-foreground">
                Set up Nginx or Apache as a reverse proxy to your Node.js application, and configure SSL with Let's Encrypt or another certificate provider.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}