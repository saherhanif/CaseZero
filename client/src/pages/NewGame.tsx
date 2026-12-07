import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { startGame } from "../services/game.service";

import {Shield, Fingerprint, Skull, ArrowLeft, ArrowRight} from "lucide-react";

import DifficultyCard from "../components/DifficultyCard";
import type { Difficulty } from "../types/game.types";

function NewGame() {
    const [difficulty, setDifficulty] = useState<Difficulty>("medium");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleStartGame() {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const game = await startGame(difficulty);

      navigate(`/game/${game.gameId}/briefing`);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-8 py-10">

      <Link
        to="/"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition"
      >
        <ArrowLeft size={18} />
        Back to Main Menu
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-6xl mx-auto mt-16"
      >

        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-red-600 text-xs tracking-[0.3em] uppercase">
            Criminal Investigation Division
          </p>

          <h1 className="text-4xl md:text-5xl font-black mt-4">
            NEW INVESTIGATION
          </h1>

          <p className="text-zinc-400 mt-4">
            Choose your investigation difficulty.
          </p>
        </div>

        {/* Difficulty selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <DifficultyCard
            title="ROOKIE"
            description="Every detective starts somewhere."
            icon={Shield}
            color="text-green-500"
            suspects={3}
            evidence={5}
            hints="Unlimited"
            selected={difficulty === "easy"}
            onClick={() => setDifficulty("easy")}
          />

          <DifficultyCard
            title="DETECTIVE"
            description="Trust your instincts, not their words."
            icon={Fingerprint}
            color="text-yellow-500"
            suspects={5}
            evidence={10}
            hints="3 available"
            selected={difficulty === "medium"}
            onClick={() => setDifficulty("medium")}
          />

          <DifficultyCard
            title="SPECIAL AGENT"
            description="Nothing is as it seems."
            icon={Skull}
            color="text-red-500"
            suspects={6}
            evidence={15}
            hints="Disabled"
            selected={difficulty === "hard"}
            onClick={() => setDifficulty("hard")}
          />

        </div>

        {/* Start button */}
        <div className="flex flex-col items-center mt-12">

        <motion.button
          whileHover={loading ? {} : { scale: 1.03 }}
          whileTap={loading ? {} : { scale: 0.97 }}
          onClick={handleStartGame}
          disabled={loading}
          className="flex items-center gap-4 bg-red-700
            hover:bg-red-600 px-10 py-4 font-bold
            tracking-widest cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading
            ? "INITIALIZING INVESTIGATION..."
            : "BEGIN INVESTIGATION"}

          {!loading && <ArrowRight size={20} />}
        </motion.button>

        {error && (
          <p className="text-red-500 mt-4 text-sm">
            {error}
          </p>
        )}

      </div>
      </motion.div>

    </main>
  );
}

export default NewGame;