import { motion } from "motion/react";

import {
  UserRound,
  Fingerprint
} from "lucide-react";

import type { Message } from "../../types/interrogation.types";

interface ChatMessageProps {
  message: Message;
  suspectName: string;
}

function ChatMessage({
  message,
  suspectName
}: ChatMessageProps) {

  const isDetective = message.role === "detective";

  const time = new Date(
    message.timestamp
  ).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${
        isDetective ? "justify-end" : "justify-start"
      }`}
    >

      {!isDetective && (
        <div className="w-10 h-10 rounded bg-zinc-800
          flex items-center justify-center shrink-0">

          <UserRound
            size={22}
            className="text-zinc-400"
          />

        </div>
      )}

      <div className={`max-w-[80%] ${
        isDetective ? "text-right" : "text-left"
      }`}>

        <div className="flex items-center gap-3 mb-2">

          <span className={`text-xs tracking-widest ${
            isDetective
              ? "text-red-500"
              : "text-zinc-400"
          }`}>
            {isDetective
              ? "DETECTIVE"
              : suspectName.toUpperCase()}
          </span>

          <span className="text-xs text-zinc-600">
            {time}
          </span>

        </div>

        <div className={`px-5 py-4 rounded-lg text-sm
          leading-relaxed text-left whitespace-pre-wrap
          break-words ${
            isDetective
              ? "bg-red-950/50 border border-red-900/50"
              : "bg-zinc-800/70 border border-zinc-700"
          }`}>

          {message.content}

        </div>

      </div>

      {isDetective && (
        <div className="w-10 h-10 rounded bg-red-950/50
          flex items-center justify-center shrink-0">

          <Fingerprint
            size={22}
            className="text-red-500"
          />

        </div>
      )}

    </motion.div>
  );
}

export default ChatMessage;