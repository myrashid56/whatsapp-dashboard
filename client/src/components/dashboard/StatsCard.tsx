import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string;
    isPositive: boolean;
  };
  icon: string;
  iconColor: string;
  iconBgColor: string;
}

export default function StatsCard({ 
  title, 
  value, 
  change, 
  icon, 
  iconColor, 
  iconBgColor 
}: StatsCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-neutral-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-neutral-600 text-sm">{title}</p>
          <h3 className="text-2xl font-semibold mt-1">{value}</h3>
          {change && (
            <p className={cn(
              "text-xs mt-1",
              change.isPositive ? "text-green-600" : "text-red-600"
            )}>
              <i className={`fas fa-arrow-${change.isPositive ? 'up' : 'down'}`}></i> {change.value}
            </p>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center",
          iconBgColor,
          iconColor
        )}>
          <i className={icon}></i>
        </div>
      </div>
    </div>
  );
}
