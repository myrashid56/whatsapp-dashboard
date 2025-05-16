import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import ProgressBar from "@/components/shared/ProgressBar";

interface Broadcast {
  id: string;
  name: string;
  template: string;
  recipients: number;
  sentDate: string;
  status: {
    percentage: number;
  };
}

export default function RecentBroadcasts() {
  const { data: broadcasts, isLoading } = useQuery<Broadcast[]>({
    queryKey: ["/api/broadcasts/recent"],
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
      <div className="border-b border-neutral-200 p-4 flex justify-between items-center">
        <h2 className="font-heading font-semibold">Recent Broadcasts</h2>
        <Link href="/broadcasts/new">
          <a className="text-primary-dark text-sm hover:text-primary">Create New</a>
        </Link>
      </div>
      <div className="p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left text-neutral-500 text-sm">
                <th className="pb-3 font-medium">Campaign</th>
                <th className="pb-3 font-medium">Recipients</th>
                <th className="pb-3 font-medium">Sent</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-neutral-500">
                    Loading recent broadcasts...
                  </td>
                </tr>
              ) : !broadcasts || broadcasts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-neutral-500">
                    No recent broadcasts to display
                  </td>
                </tr>
              ) : (
                broadcasts.map((broadcast) => (
                  <tr key={broadcast.id} className="border-t border-neutral-100">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-neutral-800">{broadcast.name}</p>
                      <p className="text-xs text-neutral-500">Template: {broadcast.template}</p>
                    </td>
                    <td className="py-3 pr-4 text-neutral-600 text-sm">{broadcast.recipients.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-neutral-500 text-sm">{broadcast.sentDate}</td>
                    <td className="py-3 pr-4">
                      <ProgressBar 
                        percentage={broadcast.status.percentage} 
                        showLabel={true}
                      />
                    </td>
                    <td className="py-3">
                      <Link href={`/broadcasts/${broadcast.id}`}>
                        <a className="text-secondary hover:text-secondary/80 text-sm">View</a>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
