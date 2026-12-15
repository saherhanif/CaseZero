import { useState } from "react";
import { motion } from "motion/react";
import { Lightbulb, LoaderCircle, Lock } from "lucide-react";

import { requestHint } from "../../services/hint.service";

import type { GameResponse } from "../../types/game.types";

interface HintPanelProps {
  game: GameResponse;
  hint: string;
  onHintReceived: (hint: string, hintsRemaining: number) => void;
}

function HintPanel({ game, hint, onHintReceived }: HintPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const unlimited = game.hintsRemaining === -1;
  const hardDifficulty = game.case.difficulty === "hard";
  const investigationEnded = game.status !== "in_progress";

  const noHints = game.hintsRemaining === 0;

  const canRequestHint = !loading && !hardDifficulty && !noHints && !investigationEnded;

  async function handleRequestHint() {
    if (!canRequestHint) return;

    try {
      setLoading(true);
      setError("");

      const data = await requestHint(game.gameId);

      onHintReceived(data.hint, data.hintsRemaining);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to generate hint");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
      {/* Panel header */}
      <div className="flex items-center gap-4">
        <Lightbulb size={30} className="text-yellow-500 shrink-0" />

        <div>
          <h3 className="font-bold tracking-wider uppercase">Investigation Assistance</h3>

          <p className="text-sm text-zinc-400 mt-1">Need help finding your next lead?</p>
        </div>
      </div>

      {/* Remaining hints */}
      <div className="flex items-center justify-between border-t border-zinc-800 pt-5">
        <span className="text-xs text-zinc-400 tracking-widest">HINTS AVAILABLE</span>

        {unlimited ? (
          <span className="text-yellow-500 font-bold">UNLIMITED</span>
        ) : hardDifficulty ? (
          <div className="flex items-center gap-2 text-zinc-500">
            <Lock size={16} />
            <span className="text-sm">DISABLED</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((number) => (
                <Lightbulb key={number} size={22} className={number <= game.hintsRemaining ? "text-yellow-500" : "text-zinc-700"} />
              ))}
            </div>

            <span className="text-yellow-500 font-bold">{game.hintsRemaining}/3</span>
          </div>
        )}
      </div>

      {/* Generated hint */}
      {hint && (
        <motion.div
          key={hint}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-950/20 border border-yellow-900 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-yellow-500">
            <Lightbulb size={18} />

            <h4 className="text-xs tracking-widest">DETECTIVE HINT</h4>
          </div>

          <p className="text-zinc-300 text-sm leading-relaxed">{hint}</p>
        </motion.div>
      )}

      {/* Error message */}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* Request hint button */}
      <button
        type="button"
        disabled={!canRequestHint}
        onClick={handleRequestHint}
        className="w-full flex items-center justify-center gap-2 border border-yellow-900 bg-yellow-950/20 hover:bg-yellow-950/50 text-yellow-500 rounded-lg py-3 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <LoaderCircle size={18} className="animate-spin" /> : hardDifficulty ? <Lock size={18} /> : <Lightbulb size={18} />}

        {loading
          ? "GENERATING HINT..."
          : investigationEnded
            ? "INVESTIGATION COMPLETED"
            : hardDifficulty
              ? "HINTS DISABLED"
              : noHints
                ? "NO HINTS REMAINING"
                : "REQUEST HINT"}
      </button>

      {/* Difficulty information */}
      <p className="text-xs text-zinc-500 text-center">
        {hardDifficulty
          ? "Hints are unavailable on Hard difficulty."
          : unlimited
            ? "You have unlimited hints on Easy difficulty."
            : "Requesting a hint consumes one available hint."}
      </p>
    </section>
  );
}

export default HintPanel;
