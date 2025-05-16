import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Phone, Send, Sparkles, FileText, Clock } from "lucide-react";

const formSchema = z.object({
  recipient: z.string().min(1, "Recipient is required"),
  messageType: z.enum(["text", "template", "media"]),
  message: z.string().min(1, "Message is required"),
  template: z.string().optional(),
  mediaUrl: z.string().url().optional(),
  useAI: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

interface Contact {
  id: string;
  name: string;
  phone: string;
}

interface Template {
  id: string;
  name: string;
  status: string;
}

export default function SendMessage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [messageTab, setMessageTab] = useState("text");
  
  const { data: contacts, isLoading: isLoadingContacts } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });
  
  const { data: templates, isLoading: isLoadingTemplates } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipient: "",
      messageType: "text",
      message: "",
      template: "",
      mediaUrl: "",
      useAI: false,
    },
  });

  const sendMessage = useMutation({
    mutationFn: (data: FormValues) => {
      return apiRequest("POST", "/api/messages/send", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/recent"] });
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully",
      });
      form.reset({
        recipient: "",
        messageType: messageTab as "text" | "template" | "media",
        message: "",
        template: "",
        mediaUrl: "",
        useAI: false,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to send message",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    sendMessage.mutate({
      ...data,
      messageType: messageTab as "text" | "template" | "media",
    });
  };

  const handleTabChange = (value: string) => {
    setMessageTab(value);
    form.setValue("messageType", value as "text" | "template" | "media");
  };

  const handleAIOptimize = async () => {
    if (!form.getValues("message")) {
      toast({
        title: "No message",
        description: "Please enter a message to optimize",
        variant: "destructive",
      });
      return;
    }
    
    try {
      const response = await apiRequest("POST", "/api/ai/optimize", {
        text: form.getValues("message")
      });
      const data = await response.json();
      form.setValue("message", data.optimizedText);
      toast({
        title: "Message optimized",
        description: "Your message has been enhanced with AI",
      });
    } catch (error) {
      toast({
        title: "AI optimization failed",
        description: error instanceof Error ? error.message : "Could not optimize your message",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-neutral-800">Send Message</h1>
        <p className="text-neutral-600">Send WhatsApp messages to your contacts</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Compose Message</CardTitle>
              <CardDescription>Create and send a WhatsApp message</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="recipient"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select contact" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {isLoadingContacts ? (
                              <SelectItem value="loading" disabled>Loading contacts...</SelectItem>
                            ) : !contacts || contacts.length === 0 ? (
                              <SelectItem value="empty" disabled>No contacts found</SelectItem>
                            ) : (
                              contacts.map((contact) => (
                                <SelectItem key={contact.id} value={contact.id}>
                                  {contact.name} ({contact.phone})
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          <Button variant="link" className="h-auto p-0 text-xs">
                            <Phone className="h-3 w-3 mr-1" /> Add New Contact
                          </Button>
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <Tabs value={messageTab} onValueChange={handleTabChange}>
                      <TabsList className="mb-4">
                        <TabsTrigger value="text">
                          <Send className="h-4 w-4 mr-2" />
                          Quick Text
                        </TabsTrigger>
                        <TabsTrigger value="template">
                          <FileText className="h-4 w-4 mr-2" />
                          Template
                        </TabsTrigger>
                        <TabsTrigger value="media">
                          <img 
                            src="https://cdn-icons-png.flaticon.com/512/660/660611.png" 
                            alt="media"
                            className="h-4 w-4 mr-2"
                          />
                          Media
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="text">
                        <FormField
                          control={form.control}
                          name="message"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Message</FormLabel>
                              <div className="flex flex-col space-y-2">
                                <FormControl>
                                  <Textarea
                                    placeholder="Type your message here..."
                                    className="min-h-32"
                                    {...field}
                                  />
                                </FormControl>
                                <div className="flex justify-between items-center">
                                  <FormField
                                    control={form.control}
                                    name="useAI"
                                    render={({ field }) => (
                                      <FormItem className="flex items-center space-x-2">
                                        <FormControl>
                                          <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                          />
                                        </FormControl>
                                        <FormLabel className="text-sm m-0">Use AI suggestions</FormLabel>
                                      </FormItem>
                                    )}
                                  />
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAIOptimize}
                                  >
                                    <Sparkles className="h-4 w-4 mr-2" />
                                    Optimize with AI
                                  </Button>
                                </div>
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>

                      <TabsContent value="template">
                        <FormField
                          control={form.control}
                          name="template"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Select Template</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Choose a template" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {isLoadingTemplates ? (
                                    <SelectItem value="loading" disabled>Loading templates...</SelectItem>
                                  ) : !templates || templates.length === 0 ? (
                                    <SelectItem value="empty" disabled>No templates found</SelectItem>
                                  ) : (
                                    templates.map((template) => (
                                      <SelectItem
                                        key={template.id}
                                        value={template.id}
                                        disabled={template.status !== "approved"}
                                      >
                                        {template.name} {template.status !== "approved" && `(${template.status})`}
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {/* Template parameters would be added here dynamically */}
                      </TabsContent>

                      <TabsContent value="media">
                        <FormField
                          control={form.control}
                          name="mediaUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Media URL</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="https://example.com/image.jpg"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>
                                Provide a URL to an image, video, or document (max 64MB)
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="message"
                          render={({ field }) => (
                            <FormItem className="mt-4">
                              <FormLabel>Caption (optional)</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Add a caption to your media..."
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                    </Tabs>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline">
                      <Clock className="h-4 w-4 mr-2" />
                      Schedule
                    </Button>
                    <Button type="submit" disabled={sendMessage.isPending}>
                      {sendMessage.isPending ? (
                        <>
                          <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Message Preview</CardTitle>
              <CardDescription>How your message will appear</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 p-4 rounded-lg mb-4">
                <div className="max-w-xs ml-auto bg-primary-light rounded-lg p-3 mb-3">
                  <p className="text-sm whitespace-pre-wrap break-words text-neutral-800">
                    {form.watch("message") || "Your message will appear here"}
                  </p>
                  <p className="text-xs text-right text-neutral-500 mt-1">
                    12:34 PM ✓✓
                  </p>
                </div>
              </div>
              <div className="text-sm text-neutral-500">
                <p className="flex items-center">
                  <i className="fas fa-check mr-2"></i> Message preview may differ on recipient's device
                </p>
                {form.watch("useAI") && (
                  <p className="flex items-center mt-2">
                    <i className="fas fa-robot mr-2"></i> AI enhancement is enabled
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-gray-50 border-t">
              <div className="text-xs text-neutral-500">
                <p><i className="fas fa-info-circle mr-1"></i> Messages are end-to-end encrypted</p>
              </div>
            </CardFooter>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Message Tools</CardTitle>
              <CardDescription>Enhance your messaging experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-800 mb-2">AI Message Generator</h3>
                <p className="text-xs text-blue-700 mb-3">Let AI create professional messages based on your needs</p>
                <Button variant="outline" size="sm" className="w-full bg-white">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Message
                </Button>
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-2">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm">Save as Template</Button>
                  <Button variant="outline" size="sm">Use Recent Message</Button>
                  <Button variant="outline" size="sm">Grammar Check</Button>
                  <Button variant="outline" size="sm">Translate</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
