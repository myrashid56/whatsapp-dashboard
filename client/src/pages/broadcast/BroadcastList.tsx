import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import ProgressBar from "@/components/shared/ProgressBar";

interface Broadcast {
  id: string;
  name: string;
  status: "scheduled" | "sending" | "sent" | "failed" | "draft";
  recipients: {
    total: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  };
  template: {
    name: string;
    id: string;
  };
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
  progress: number;
}

export default function BroadcastList() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: broadcasts, isLoading } = useQuery<Broadcast[]>({
    queryKey: ["/api/broadcasts"],
  });

  const filteredBroadcasts = broadcasts?.filter(
    (broadcast) => broadcast.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">Scheduled</Badge>;
      case "sending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Sending</Badge>;
      case "sent":
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Sent</Badge>;
      case "failed":
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">Failed</Badge>;
      case "draft":
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200">Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-neutral-800">Broadcasts</h1>
          <p className="text-neutral-600">Send messages to multiple recipients at once</p>
        </div>
        <Link href="/broadcasts/new">
          <Button className="mt-4 md:mt-0">
            <i className="fas fa-plus mr-2"></i>Create Broadcast
          </Button>
        </Link>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search broadcasts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                icon="fas fa-search"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Broadcasts</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>All Broadcasts</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex justify-between mb-4">
                        <div className="w-1/3">
                          <div className="h-5 bg-gray-200 rounded mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        </div>
                        <div className="h-6 w-20 bg-gray-200 rounded"></div>
                      </div>
                      <div className="h-4 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : !filteredBroadcasts || filteredBroadcasts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-neutral-100 text-neutral-600 mb-4">
                    <i className="fas fa-bullhorn text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No broadcasts found</h3>
                  <p className="text-gray-500 mb-6">
                    {searchQuery
                      ? "Try adjusting your search criteria"
                      : "Create your first broadcast to reach multiple contacts at once"}
                  </p>
                  <Link href="/broadcasts/new">
                    <Button>
                      <i className="fas fa-plus mr-2"></i>Create Broadcast
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBroadcasts.map((broadcast) => (
                    <div key={broadcast.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-lg">{broadcast.name}</h3>
                          <p className="text-sm text-neutral-500">
                            Template: {broadcast.template.name} • Created: {broadcast.createdAt}
                          </p>
                        </div>
                        <div className="mt-2 md:mt-0">
                          {getStatusBadge(broadcast.status)}
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-neutral-600">Progress</span>
                          <span className="text-sm font-medium text-neutral-700">
                            {broadcast.status === "sent" ? "Completed" : `${broadcast.progress}%`}
                          </span>
                        </div>
                        <ProgressBar 
                          percentage={broadcast.progress} 
                          size="md" 
                          color={broadcast.status === "failed" ? "bg-red-500" : "bg-primary"}
                        />
                      </div>
                      
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="bg-neutral-100 text-neutral-800 py-1 px-2 rounded">
                          Recipients: {broadcast.recipients.total}
                        </span>
                        {broadcast.status !== "draft" && broadcast.status !== "scheduled" && (
                          <>
                            <span className="bg-green-100 text-green-800 py-1 px-2 rounded">
                              Delivered: {broadcast.recipients.delivered} ({Math.round((broadcast.recipients.delivered / broadcast.recipients.total) * 100)}%)
                            </span>
                            <span className="bg-blue-100 text-blue-800 py-1 px-2 rounded">
                              Read: {broadcast.recipients.read} ({Math.round((broadcast.recipients.read / broadcast.recipients.total) * 100)}%)
                            </span>
                            {broadcast.recipients.failed > 0 && (
                              <span className="bg-red-100 text-red-800 py-1 px-2 rounded">
                                Failed: {broadcast.recipients.failed}
                              </span>
                            )}
                          </>
                        )}
                        {broadcast.status === "scheduled" && (
                          <span className="bg-blue-100 text-blue-800 py-1 px-2 rounded">
                            Scheduled: {broadcast.scheduledAt}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex justify-end mt-3 gap-2">
                        <Link href={`/broadcasts/${broadcast.id}`}>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-chart-bar mr-1"></i> View Details
                          </Button>
                        </Link>
                        {broadcast.status === "draft" && (
                          <Link href={`/broadcasts/edit/${broadcast.id}`}>
                            <Button size="sm">
                              <i className="fas fa-edit mr-1"></i> Edit
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Other tab contents would follow a similar pattern */}
        <TabsContent value="scheduled" className="mt-4">
          {/* Scheduled broadcasts */}
        </TabsContent>
        
        <TabsContent value="sent" className="mt-4">
          {/* Sent broadcasts */}
        </TabsContent>
        
        <TabsContent value="draft" className="mt-4">
          {/* Draft broadcasts */}
        </TabsContent>
      </Tabs>
    </div>
  );
}
