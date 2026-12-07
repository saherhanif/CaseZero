import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
}

function StatCard({
  label,
  value,
  icon: Icon
}: StatCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg text-center">

      <Icon
        size={26}
        className="mx-auto text-red-500 mb-3"
      />

      <h3 className="text-3xl font-bold text-white">
        {value}
      </h3>

      <p className="text-sm text-zinc-400 mt-2">
        {label}
      </p>

    </div>
  );
}

export default StatCard;