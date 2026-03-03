import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: ReactNode;
  iconColor?: string;
}

export function StatCard({ title, value, change, changeType = "neutral", icon, iconColor = "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" }: StatCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
        {change && (
          <span className={`text-sm font-medium px-2 py-1 rounded-lg ${
            changeType === "positive" ? "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30" :
            changeType === "negative" ? "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30" :
            "text-gray-700 bg-gray-100 dark:text-gray-400 dark:bg-gray-800"
          }`}>
            {change}
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </Card>
  );
}
