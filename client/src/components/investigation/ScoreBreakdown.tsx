import { motion } from "motion/react";
import { Trophy } from "lucide-react";

import type { ScoreBreakdown as ScoreBreakdownData } from "../../types/accusation.types";

interface ScoreBreakdownProps {
  breakdown: ScoreBreakdownData;
}

function ScoreBreakdown({ breakdown }: ScoreBreakdownProps) {
  const scores = [
    {
      label: "Suspect Accuracy",
      score: breakdown.suspectScore,
      maximum: 60
    },
    {
      label: "Supporting Evidence",
      score: breakdown.evidenceScore,
      maximum: 30
    },
    {
      label: "Motive Accuracy",
      score: breakdown.motiveScore,
      maximum: 10
    }
  ];

  return (
    <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Trophy size={24} className="text-yellow-500" />

        <h2 className="text-sm font-bold tracking-widest">SCORE BREAKDOWN</h2>
      </div>

      {scores.map((item) => (
        <div key={item.label} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">{item.label}</span>

            <span className="font-bold">
              {item.score}/{item.maximum}
            </span>
          </div>

          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.score / item.maximum) * 100}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${item.score === item.maximum ? "bg-green-500" : "bg-red-600"}`}
            />
          </div>
        </div>
      ))}

      <div className="border-t border-zinc-800 pt-5 flex justify-between items-center">
        <span className="text-sm tracking-widest">TOTAL SCORE</span>

        <span className="text-2xl font-black">{breakdown.totalScore}/100</span>
      </div>
    </section>
  );
}

export default ScoreBreakdown;
