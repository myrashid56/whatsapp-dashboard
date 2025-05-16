import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Template {
  id: string;
  name: string;
  category: string;
  status: "approved" | "pending" | "rejected";
  language: string;
  createdAt: string;
  content: string;
  components: {
    type: string;
    text?: string;
    example?: {
      header_text?: string;
      body_text?: string[];
      header_handle?: string;
    };
  }[];
}

export default function TemplateList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  const filteredTemplates = templates?.filter(
    (template) =>
      (searchQuery === "" ||
        template.name.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (statusFilter === "all" || template.status === statusFilter)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-neutral-800">Message Templates</h1>
          <p className="text-neutral-600">Manage and create WhatsApp message templates</p>
        </div>
        <Button className="mt-4 md:mt-0">
          <i className="fas fa-plus mr-2"></i>Create New Template
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                icon="fas fa-search"
              />
            </div>
            <div className="w-full md:w-40">
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
          <TabsTrigger value="utility">Utility</TabsTrigger>
          <TabsTrigger value="authentication">Authentication</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader className="pb-2">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-24 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3 mt-4"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !filteredTemplates || filteredTemplates.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-neutral-200">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-neutral-100 text-neutral-600 mb-4">
                <i className="fas fa-file-alt text-xl"></i>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-500 mb-6">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "Create your first WhatsApp message template to get started"}
              </p>
              <Button>
                <i className="fas fa-plus mr-2"></i>Create New Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>{template.language}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(template.status)} variant="outline">
                        {template.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-24 overflow-y-auto text-sm text-neutral-600 border-l-2 border-neutral-200 pl-3">
                      {template.content}
                    </div>
                    <div className="flex items-center mt-4 text-xs text-neutral-500">
                      <i className="far fa-calendar-alt mr-1"></i> 
                      Created: {template.createdAt}
                    </div>
                  </CardContent>
                  <CardFooter className="bg-neutral-50 border-t flex justify-end gap-2 py-2">
                    <Button size="sm" variant="ghost">
                      <i className="far fa-edit mr-1"></i> Edit
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-800 hover:bg-red-50">
                      <i className="far fa-trash-alt mr-1"></i> Delete
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        {/* Other tabs content would be similar but filtered by category */}
        <TabsContent value="marketing" className="mt-4">
          {/* Marketing templates */}
        </TabsContent>
        <TabsContent value="utility" className="mt-4">
          {/* Utility templates */}
        </TabsContent>
        <TabsContent value="authentication" className="mt-4">
          {/* Authentication templates */}
        </TabsContent>
      </Tabs>

      {/* Pagination controls would go here */}
    </div>
  );
}
