import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle 
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, MoreVertical, FileText, Tags, Pencil, Trash2, MessageSquare, UserPlus } from "lucide-react";

interface Contact {
  id: string;
  name: string;
  phone: string;
  labels: string[];
  lastContact: string;
  notes: number;
  status: "active" | "inactive" | "blocked";
}

interface Label {
  id: string;
  name: string;
  color: string;
  count: number;
}

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  labels: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isAddContactDialogOpen, setIsAddContactDialogOpen] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  
  const { data: contacts, isLoading: isLoadingContacts } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });
  
  const { data: labels, isLoading: isLoadingLabels } = useQuery<Label[]>({
    queryKey: ["/api/contacts/labels"],
  });

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      labels: [],
      notes: "",
    },
  });

  const addContact = useMutation({
    mutationFn: (data: ContactFormValues) => apiRequest("POST", "/api/contacts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      setIsAddContactDialogOpen(false);
      form.reset();
      toast({
        title: "Contact added",
        description: "The contact has been successfully added",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to add contact",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  });

  const deleteContacts = useMutation({
    mutationFn: (ids: string[]) => apiRequest("DELETE", "/api/contacts", { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      setSelectedContacts([]);
      toast({
        title: "Contacts deleted",
        description: `${selectedContacts.length} contacts have been removed`,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete contacts",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  });

  const filteredContacts = contacts?.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          contact.phone.includes(searchQuery);
    const matchesLabel = selectedLabel ? contact.labels.includes(selectedLabel) : true;
    return matchesSearch && matchesLabel;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked && filteredContacts) {
      setSelectedContacts(filteredContacts.map(contact => contact.id));
    } else {
      setSelectedContacts([]);
    }
  };

  const handleSelectContact = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedContacts(prev => [...prev, id]);
    } else {
      setSelectedContacts(prev => prev.filter(contactId => contactId !== id));
    }
  };

  const isAllSelected = filteredContacts?.length === selectedContacts.length && filteredContacts?.length > 0;

  const onSubmit = (data: ContactFormValues) => {
    addContact.mutate(data);
  };

  const getLabelColor = (labelName: string) => {
    const label = labels?.find(l => l.name === labelName);
    return label?.color || "bg-gray-200 text-gray-800";
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-neutral-800">Contacts</h1>
          <p className="text-neutral-600">Manage your WhatsApp contacts and labels</p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button variant="outline" onClick={() => setIsImportDialogOpen(true)}>
            <FileText className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button onClick={() => setIsAddContactDialogOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Contact
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Labels</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="px-4 py-2 hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedLabel(null)}>
                <div className="flex items-center justify-between">
                  <span className={`text-neutral-800 ${selectedLabel === null ? "font-medium" : ""}`}>All Contacts</span>
                  <Badge variant="outline" className="bg-neutral-100 text-neutral-800">
                    {contacts?.length || 0}
                  </Badge>
                </div>
              </div>
              
              {isLoadingLabels ? (
                <div className="p-4 animate-pulse">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-6 bg-gray-200 rounded my-2"></div>
                  ))}
                </div>
              ) : (
                labels?.map(label => (
                  <div 
                    key={label.id} 
                    className="px-4 py-2 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedLabel(label.name)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className={`w-3 h-3 rounded-full ${label.color.split(' ')[0]} mr-2`}></span>
                        <span className={`text-neutral-800 ${selectedLabel === label.name ? "font-medium" : ""}`}>
                          {label.name}
                        </span>
                      </div>
                      <Badge variant="outline" className={label.color}>
                        {label.count}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
              
              <div className="p-4 border-t">
                <Button variant="ghost" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Label
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3">
          <Card>
            <CardHeader className="pb-0">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by name or phone number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                {selectedContacts.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-neutral-600">{selectedContacts.length} selected</span>
                    <Button variant="outline" size="sm">
                      <Tags className="h-4 w-4 mr-1" /> Add Label
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1" /> Message
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => deleteContacts.mutate(selectedContacts)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="mt-4">
                <TabsList>
                  <TabsTrigger value="all">All Contacts</TabsTrigger>
                  <TabsTrigger value="active">Active</TabsTrigger>
                  <TabsTrigger value="inactive">Inactive</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="mt-4">
                  {isLoadingContacts ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="h-12 bg-gray-200 rounded my-2"></div>
                      ))}
                    </div>
                  ) : !filteredContacts || filteredContacts.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-neutral-100 text-neutral-600 mb-4">
                        <i className="fas fa-address-book text-xl"></i>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No contacts found</h3>
                      <p className="text-gray-500 mb-6">
                        {searchQuery || selectedLabel
                          ? "Try adjusting your search or filter criteria"
                          : "Add your first contact to get started"}
                      </p>
                      <Button onClick={() => setIsAddContactDialogOpen(true)}>
                        <UserPlus className="h-4 w-4 mr-2" /> Add New Contact
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">
                              <Checkbox 
                                checked={isAllSelected}
                                onCheckedChange={handleSelectAll}
                              />
                            </TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Phone Number</TableHead>
                            <TableHead>Labels</TableHead>
                            <TableHead>Last Contact</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredContacts.map(contact => (
                            <TableRow key={contact.id}>
                              <TableCell>
                                <Checkbox 
                                  checked={selectedContacts.includes(contact.id)}
                                  onCheckedChange={(checked) => 
                                    handleSelectContact(contact.id, checked as boolean)
                                  }
                                />
                              </TableCell>
                              <TableCell>
                                <div className="font-medium">{contact.name}</div>
                              </TableCell>
                              <TableCell>{contact.phone}</TableCell>
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  {contact.labels.map(label => (
                                    <Badge key={label} variant="outline" className={getLabelColor(label)}>
                                      {label}
                                    </Badge>
                                  ))}
                                </div>
                              </TableCell>
                              <TableCell>{contact.lastContact}</TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem>
                                      <MessageSquare className="h-4 w-4 mr-2" /> Send Message
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Tags className="h-4 w-4 mr-2" /> Manage Labels
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <FileText className="h-4 w-4 mr-2" /> View Notes ({contact.notes})
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem>
                                      <Pencil className="h-4 w-4 mr-2" /> Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="text-red-600">
                                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
                
                {/* Other tabs would follow a similar pattern */}
                <TabsContent value="active" className="mt-4">
                  {/* Active contacts */}
                </TabsContent>
                
                <TabsContent value="inactive" className="mt-4">
                  {/* Inactive contacts */}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Add Contact Dialog */}
      <Dialog open={isAddContactDialogOpen} onOpenChange={setIsAddContactDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Contact</DialogTitle>
            <DialogDescription>
              Add a new contact to your WhatsApp contact list
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Contact name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="labels"
                render={() => (
                  <FormItem>
                    <FormLabel>Labels</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {labels?.map(label => (
                        <Badge 
                          key={label.id} 
                          variant="outline" 
                          className={`${label.color} cursor-pointer`}
                          // Implementation would be added here
                        >
                          {label.name}
                        </Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Add notes about this contact" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddContactDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={addContact.isPending}>
                  {addContact.isPending ? "Adding..." : "Add Contact"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Import Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Contacts</DialogTitle>
            <DialogDescription>
              Import contacts from a CSV or Excel file
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6">
            <div className="border-2 border-dashed border-neutral-200 rounded-lg p-8 text-center">
              <div className="mx-auto h-12 w-12 text-neutral-400 mb-4">
                <i className="fas fa-file-upload text-3xl"></i>
              </div>
              <div className="text-sm mb-4">
                <p className="text-neutral-800 font-medium">Click to upload or drag and drop</p>
                <p className="text-neutral-500">CSV, XLS or XLSX files (max 10MB)</p>
              </div>
              <Button variant="outline" size="sm">
                Select File
              </Button>
            </div>
            
            <div className="mt-4 text-xs text-neutral-500">
              <p>
                <i className="fas fa-info-circle mr-1"></i>
                Your file should contain columns for name and phone number at minimum
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsImportDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled>
              Import Contacts
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
