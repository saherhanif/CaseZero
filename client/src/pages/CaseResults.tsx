import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";

import {
  ShieldCheck,
  ShieldX,
  Fingerprint,
  Users,
  MapPin,
  Clock,
  UserRound,
  FileText,
  CheckCircle,
  XCircle,
  Circle,
  LoaderCircle,
  Home,
  Play,
  Gavel,
  Target
} from "lucide-react";

import StatCard from "../components/StatCard";
import ScoreBreakdown from "../components/investigation/ScoreBreakdown";

import { getAccusationResult } from "../services/accusation.service";

import type { AccusationResult } from "../types/accusation.types";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

function CaseResults() {
  const { gameId } = useParams();

  const [result, setResult] = useState<AccusationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadResults() {
      try {
        setLoading(true);
        setError("");

        if (!gameId) {
          throw new Error("Game ID is missing");
        }

        const data = await getAccusationResult(gameId);

        if (!active) return;

        setResult(data);
      } catch (error) {
        if (!active) return;

        setError(error instanceof Error ? error.message : "Failed to retrieve results");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadResults();

    return () => {
      active = false;
    };
  }, [gameId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">
        <LoaderCircle size={48} className="animate-spin text-red-500" />

        <p className="mt-5 text-zinc-400 tracking-widest text-sm">RETRIEVING INVESTIGATION RESULTS...</p>
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center px-6">
        <ShieldX size={60} className="text-red-500 mb-6" />

        <h1 className="text-3xl font-black text-red-500">ACCESS FAILED</h1>

        <p className="text-zinc-400 mt-4">{error || "Investigation results not found"}</p>

        <Link to={gameId ? `/game/${gameId}/investigation` : "/"} className="text-red-500 mt-8 hover:text-red-400">
          Return to Investigation
        </Link>
      </main>
    );
  }

  const solved = result.status === "solved";
  const statistics = result.statistics;
  return (
    <main className="min-h-screen bg-zinc-950 text-white px-6 md:px-12 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto space-y-10">
        {/* Case outcome */}
        <header className="text-center space-y-6 py-10">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 120 }} className="flex justify-center">
            {solved ? (
              <ShieldCheck size={100} strokeWidth={1.5} className="text-green-500" />
            ) : (
              <ShieldX size={100} strokeWidth={1.5} className="text-red-500" />
            )}
          </motion.div>

          <p className="text-xs text-zinc-500 tracking-[0.3em]">INVESTIGATION COMPLETED</p>

          <h1 className={`text-5xl md:text-7xl font-black tracking-tight ${solved ? "text-green-500" : "text-red-500"}`}>
            {solved ? "CASE SOLVED" : "CASE FAILED"}
          </h1>

          <h2 className="text-2xl font-bold uppercase">{result.caseTitle}</h2>

          <p className="text-zinc-400 uppercase tracking-widest text-sm">Difficulty: {result.difficulty}</p>

          {/* Animated score circle */}
          <div className="relative w-52 h-52 mx-auto my-10">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="52" strokeWidth="6" fill="none" className="stroke-zinc-800" />

              <motion.circle
                cx="60"
                cy="60"
                r="52"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: result.score / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={solved ? "stroke-green-500" : "stroke-red-500"}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-black">{result.score}</span>
              <span className="text-sm text-zinc-500 mt-2">OUT OF 100</span>
            </div>
          </div>

          <p className="text-zinc-400">
            {solved ? "You successfully identified the murderer." : "Your accusation did not identify the actual murderer."}
          </p>
        </header>

        {/* Score breakdown */}
        <ScoreBreakdown breakdown={result.scoreBreakdown} />

        {/* Investigation statistics */}
        <section className="space-y-5">
          <h2 className="text-sm font-bold tracking-widest text-red-500">INVESTIGATION STATISTICS</h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Suspects Questioned" value={`${statistics.suspectsQuestioned}/${statistics.totalSuspects}`} icon={Users} />

            <StatCard label="Evidence Collected" value={`${statistics.evidenceCollected}/${statistics.totalEvidence}`} icon={Fingerprint} />

            <StatCard label="Locations Explored" value={`${statistics.locationsExplored}/${statistics.totalLocations}`} icon={MapPin} />

            <StatCard label="Time Elapsed" value={formatDuration(result.durationSeconds)} icon={Clock} />
          </div>
        </section>

        {/* Player accusation */}
        <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
          <div className="flex items-center gap-3 text-red-500">
            <Gavel size={24} />
            <h2 className="text-sm font-bold tracking-widest">YOUR ACCUSATION</h2>
          </div>

          <div>
            <p className="text-xs text-zinc-500 tracking-widest mb-3">ACCUSED SUSPECT</p>

            <div className="flex items-center gap-3">
              {result.accusation.isCorrect ? <CheckCircle size={24} className="text-green-500" /> : <XCircle size={24} className="text-red-500" />}

              <h3 className="text-2xl font-bold">{result.accusation.suspectName}</h3>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-zinc-500 tracking-widest">YOUR EXPLANATION OF THE MOTIVE</p>

              <span className={`text-xs font-bold ${result.accusation.motiveCorrect ? "text-green-500" : "text-red-500"}`}>
                {result.accusation.motiveCorrect ? "CORRECT" : "INCORRECT"}
              </span>
            </div>

            <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap break-words mt-4">{result.accusation.motive}</p>
          </div>
        </section>

        {/* Actual solution */}
        <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
          <div className="flex items-center gap-3 text-red-500">
            <Target size={24} />
            <h2 className="text-sm font-bold tracking-widest">THE TRUTH REVEALED</h2>
          </div>

          <div className="flex gap-6 items-center">
            <div className="w-28 h-36 bg-zinc-800 rounded-lg flex items-center justify-center shrink-0">
              <UserRound size={60} className="text-zinc-500" />
            </div>

            <div>
              <p className="text-xs text-red-500 tracking-widest mb-3">ACTUAL CULPRIT</p>

              <h3 className="text-3xl font-black">{result.solution.culpritName}</h3>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6">
            <p className="text-xs text-red-500 tracking-widest mb-3">ACTUAL MOTIVE</p>

            <p className="text-zinc-300 leading-relaxed">{result.solution.motive}</p>
          </div>

          <div className="border-t border-zinc-800 pt-6">
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <FileText size={20} />
              <h3 className="text-xs tracking-widest">CASE EXPLANATION</h3>
            </div>

            <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{result.solution.explanation}</p>
          </div>
        </section>

        {/* Required evidence review */}
        <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
          <div className="flex items-center gap-3 text-red-500">
            <Fingerprint size={24} />
            <h2 className="text-sm font-bold tracking-widest">KEY EVIDENCE REVIEW</h2>
          </div>

          <p className="text-sm text-zinc-400">Review the evidence required to support a complete accusation.</p>

          <div className="space-y-3">
            {result.evidenceReview.map((item) => (
              <div key={item.id} className="flex items-center gap-4 border border-zinc-800 bg-zinc-900 rounded-lg p-4">
                {item.submitted ? (
                  <CheckCircle size={22} className="text-green-500 shrink-0" />
                ) : item.collected ? (
                  <Circle size={22} className="text-yellow-500 shrink-0" />
                ) : (
                  <XCircle size={22} className="text-red-500 shrink-0" />
                )}

                <span className="flex-1 font-medium">{item.name}</span>

                <span className={`text-xs tracking-wider ${item.submitted ? "text-green-500" : item.collected ? "text-yellow-500" : "text-red-500"}`}>
                  {item.submitted ? "SUBMITTED" : item.collected ? "NOT SUBMITTED" : "MISSED"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 pb-10">
          <Link
            to="/"
            className="flex items-center justify-center gap-3 border border-zinc-700 hover:border-red-600 rounded-lg py-5 transition-colors">
            <Home size={20} />
            MAIN MENU
          </Link>

          <Link
            to="/new-game"
            className="flex items-center justify-center gap-3 bg-red-700 hover:bg-red-600 rounded-lg py-5 font-bold transition-colors">
            <Play size={20} />
            NEW INVESTIGATION
          </Link>
        </div>
      </motion.div>
    </main>
  );
}

export default CaseResults;
