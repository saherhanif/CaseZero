import { motion } from "motion/react";
import { Fingerprint, MapPin, CheckCircle } from "lucide-react";

import type { Evidence } from "../../types/evidence.types";

interface EvidenceCardProps {
  evidence: Evidence;
  locationName: string;
}

function EvidenceCard({ evidence, locationName }: EvidenceCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 border border-zinc-800
        hover:border-red-900 rounded-lg p-6
        flex flex-col transition-colors"
    >
      {/* Evidence header */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs text-zinc-500 tracking-widest">
          EVIDENCE #{evidence.id.replace("e", "").padStart(2, "0")}
        </span>

        <div className="flex items-center gap-2 text-green-500">
          <CheckCircle size={14} />

          <span className="text-xs">COLLECTED</span>
        </div>
      </div>

      {/* Evidence artwork placeholder */}
      <div
        className="h-40 bg-zinc-800/50 rounded-lg
        flex items-center justify-center mb-6"
      >
        <Fingerprint size={64} strokeWidth={1} className="text-red-500" />
      </div>

      {/* Evidence name */}
      <h3 className="text-xl font-bold uppercase mb-3">{evidence.name}</h3>

      {/* Evidence description */}
      <p className="text-sm text-zinc-400 leading-relaxed mb-6">{evidence.description}</p>

      {/* Evidence location */}
      <div className="mt-auto pt-4 border-t border-zinc-800">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-red-500" />

          <span className="text-sm text-zinc-400">{locationName}</span>
        </div>
      </div>
    </motion.article>
  );
}

export default EvidenceCard;
