import { useEffect, useState } from "react";
import { Link, useParams,useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
  Fingerprint,
  Users,
  MapPin,
  Lightbulb,
  UserRound,
  FileText,
  ArrowRight,
  ArrowLeft,
  LoaderCircle
} from "lucide-react";

import { getGame } from "../services/game.service";
import type { GameResponse } from "../types/game.types";
import StatCard from "../components/StatCard";

function CaseBriefing() {

  const { gameId } = useParams();
  const navigate = useNavigate();

  const [game, setGame] =
    useState<GameResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {

    async function loadGame() {
      try {
        setLoading(true);
        setError("");

        if (!gameId) {
          throw new Error("Game ID is missing");
        }

        const data = await getGame(gameId);

        setGame(data);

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

    loadGame();

  }, [gameId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">

        <LoaderCircle
          size={40}
          className="animate-spin text-red-600"
        />

        <p className="mt-5 tracking-widest text-sm">
          RETRIEVING CASE FILE...
        </p>

      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">

        <h1 className="text-3xl font-bold text-red-600">
          ACCESS FAILED
        </h1>

        <p className="mt-4 text-zinc-400">
          {error || "Game not found"}
        </p>

        <Link to="/" className="mt-8 text-red-500">
          Return to Main Menu
        </Link>

      </div>
    );
  }

  const caseData = game.case;

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-8 py-10">

      <Link
        to="/"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white"
      >
        <ArrowLeft size={18} />
        Main Menu
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto mt-10"
      >

        {/* Case header */}
        <header className="border-b border-zinc-800 pb-8">

          <div className="flex items-center gap-3 text-red-600">

            <Fingerprint size={26} />

            <span className="text-xs tracking-[0.3em] uppercase">
              Criminal Investigation Division
            </span>

          </div>

          <p className="text-red-500 text-xs tracking-widest mt-8">
            CONFIDENTIAL CASE FILE
          </p>

          <h1 className="text-4xl md:text-6xl font-black uppercase mt-3">
            {caseData.title}
          </h1>

          <p className="text-zinc-400 mt-4 uppercase tracking-widest text-sm">
            Difficulty: {caseData.difficulty}
          </p>

        </header>

        {/* Victim profile */}
        <section className="mt-8 bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">

          <h2 className="text-red-500 text-sm tracking-widest mb-6">
            VICTIM PROFILE
          </h2>

          <div className="flex flex-col sm:flex-row gap-6">

            <div className="w-28 h-32 bg-zinc-800 flex items-center justify-center rounded shrink-0">

              <UserRound
                size={55}
                className="text-zinc-500"
              />

            </div>

            <div>

              <h3 className="text-3xl font-bold">
                {caseData.victim.name}
              </h3>

              <p className="text-zinc-400 mt-2">
                {caseData.victim.age} years old
                {" • "}
                {caseData.victim.occupation}
              </p>

              <p className="text-zinc-300 mt-4 leading-relaxed">
                {caseData.victim.description}
              </p>

            </div>

          </div>

        </section>

        {/* Incident report */}
        <section className="mt-8">

          <div className="flex items-center gap-3 text-red-500">

            <FileText size={22} />

            <h2 className="tracking-widest text-sm">
              INCIDENT REPORT
            </h2>

          </div>

          <p className="mt-4 text-zinc-300 leading-relaxed">
            {caseData.description}
          </p>

        </section>

        {/* Case statistics */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">

          <StatCard
            label="Suspects"
            value={caseData.suspects.length}
            icon={Users}
          />

          <StatCard
            label="Evidence Items"
            value={caseData.totalEvidence}
            icon={Fingerprint}
          />

          <StatCard
            label="Locations"
            value={caseData.locations.length}
            icon={MapPin}
          />

          <StatCard
            label="Available Hints"
            value={
              game.hintsRemaining === -1
                ? "Unlimited"
                : game.hintsRemaining
            }
            icon={Lightbulb}
          />

        </section>

        {/* Continue button */}
        <div className="flex justify-center mt-10">

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(`/game/${gameId}/investigation`)}
            className="flex items-center gap-4 bg-red-700 hover:bg-red-600 px-10 py-4 font-bold tracking-widest cursor-pointer"
          >
            ENTER INVESTIGATION

            <ArrowRight size={20} />

          </motion.button>

        </div>

      </motion.div>

    </main>
  );
}

export default CaseBriefing;