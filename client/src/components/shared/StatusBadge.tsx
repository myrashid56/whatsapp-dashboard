import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  icon: string;
  color: string;
}

export default function StatusBadge({ status, icon, color }: StatusBadgeProps) {
  return (
    <span 
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        color
      )}
    >
      <i className={cn(icon, "mr-1.5")}></i> {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
