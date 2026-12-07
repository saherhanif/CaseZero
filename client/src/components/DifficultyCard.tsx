import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

interface DifficultyCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  suspects: number;
  evidence: number;
  hints: string;
  selected: boolean;
  onClick: () => void;
}

function DifficultyCard({
  title,
  description,
  icon: Icon,
  color,
  suspects,
  evidence,
  hints,
  selected,
  onClick
}: DifficultyCardProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      aria-pressed={selected}
      className={`
        w-full p-8 border rounded-lg text-center
        bg-zinc-900/50 transition-colors cursor-pointer
        ${
          selected
            ? "border-red-600 bg-red-950/20"
            : "border-zinc-800 hover:border-zinc-500"
        }
      `}
    >
      <Icon
        size={48}
        className={`mx-auto mb-6 ${color}`}
      />

      <h2 className={`text-2xl font-bold ${color}`}>
        {title}
      </h2>

      <p className="text-sm text-zinc-400 mt-3">
        {description}
      </p>

      <div className="border-t border-zinc-800 my-6" />

      <div className="space-y-3 text-sm text-zinc-300">
        <p>{suspects} Suspects</p>
        <p>{evidence} Evidence Items</p>
        <p>Hints: {hints}</p>
      </div>

      <div className="mt-6 text-xs uppercase tracking-widest">
        {selected ? "Selected" : "Select Difficulty"}
      </div>
    </motion.button>
  );
}

export default DifficultyCard;