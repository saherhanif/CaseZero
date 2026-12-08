import { motion } from "motion/react";

import {
  UserRound,
  MessageSquare,
  CheckCircle
} from "lucide-react";

import type { Suspect } from "../../types/game.types";

interface SuspectCardProps {
  suspect: Suspect;
  questioned: boolean;
  onInterrogate: () => void;
}

function SuspectCard({
  suspect,
  questioned,
  onInterrogate
}: SuspectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="bg-zinc-900/50 border border-zinc-800
        rounded-lg p-6 flex flex-col"
    >

      {/* Card header */}
      <div className="flex justify-between items-center mb-5">

        <p className="text-xs text-zinc-500 tracking-widest">
          SUSPECT #{suspect.id.replace("s", "").padStart(2, "0")}
        </p>

        <span
          className={`flex items-center gap-2 text-xs
            tracking-wider ${
              questioned
                ? "text-green-500"
                : "text-yellow-500"
            }`}
        >
          {questioned && <CheckCircle size={14} />}

          {questioned ? "QUESTIONED" : "UNQUESTIONED"}
        </span>

      </div>

      {/* Suspect profile */}
      <div className="flex gap-5">

        <div className="w-24 h-28 bg-zinc-800 rounded
          flex items-center justify-center shrink-0">

          <UserRound
            size={45}
            className="text-zinc-500"
          />

        </div>

        <div>
          <h3 className="text-xl font-bold">
            {suspect.name}
          </h3>

          <p className="text-sm text-zinc-400 mt-2">
            {suspect.age} years old
          </p>

          <p className="text-sm text-zinc-400 mt-1">
            {suspect.occupation}
          </p>

          <p className="text-sm text-red-500 mt-2">
            {suspect.relationship}
          </p>
        </div>

      </div>

      {/* Description */}
      <p className="text-sm text-zinc-300 leading-relaxed my-6">
        {suspect.description}
      </p>

      {/* Interrogate button */}
      <button
        onClick={onInterrogate}
        className="mt-auto flex items-center justify-center
          gap-3 border border-red-900 bg-red-950/20
          hover:bg-red-950/60 hover:border-red-600
          text-red-500 py-3 w-full rounded
          transition-colors cursor-pointer
          text-sm tracking-widest"
      >
        <MessageSquare size={18} />

        {questioned
          ? "CONTINUE INTERROGATION"
          : "INTERROGATE"}
      </button>

    </motion.article>
  );
}

export default SuspectCard;