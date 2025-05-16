interface ProgressBarProps {
  percentage: number;
  showLabel?: boolean;
  size?: "sm" | "md";
  color?: string;
}

export default function ProgressBar({ 
  percentage, 
  showLabel = false, 
  size = "sm", 
  color = "bg-green-500" 
}: ProgressBarProps) {
  // Ensure percentage is within 0-100 range
  const normalizedPercentage = Math.min(100, Math.max(0, percentage));
  
  // Adjust height based on size
  const height = size === "sm" ? "h-1.5" : "h-2";
  
  return (
    <div className="flex items-center">
      <div className={`bg-gray-200 rounded-full ${size === 'sm' ? 'w-16' : 'w-24'} ${height} mr-2`}>
        <div 
          className={`${color} ${height} rounded-full`} 
          style={{ width: `${normalizedPercentage}%` }}
        ></div>
      </div>
      {showLabel && (
        <span className="text-xs text-neutral-600">{normalizedPercentage}%</span>
      )}
    </div>
  );
}
