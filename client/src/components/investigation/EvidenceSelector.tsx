import { useEffect, useState } from "react";

import { Fingerprint, X, ChevronRight, LoaderCircle } from "lucide-react";

import { motion } from "motion/react";

import { getCollectedEvidence } from "../../services/evidence.service";

import type { Evidence } from "../../types/evidence.types";

interface EvidenceSelectorProps {
  gameId: string;
  onSelect: (evidence: Evidence) => void;
  onClose: () => void;
}

function EvidenceSelector({ gameId, onSelect, onClose }: EvidenceSelectorProps) {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvidence() {
      try {
        setLoading(true);
        setError("");

        const data = await getCollectedEvidence(gameId);

        if (!active) return;

        setEvidence(data.evidence);
      } catch (error) {
        if (!active) return;

        setError(error instanceof Error ? error.message : "Failed to load evidence");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvidence();

    return () => {
      active = false;
    };
  }, [gameId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center
      justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Select collected evidence"
        className="bg-zinc-900 border border-zinc-700
        rounded-xl p-6 space-y-4 w-full max-w-2xl
        max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-red-500">
            <Fingerprint size={20} />

            <h3 className="text-xs tracking-widest">SELECT COLLECTED EVIDENCE</h3>
          </div>

          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-white cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-8">
            <LoaderCircle size={30} className="animate-spin text-red-500" />
          </div>
        )}

        {/* Error */}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {/* Empty inventory */}
        {!loading && !error && evidence.length === 0 && (
          <div className="text-center py-8">
            <Fingerprint size={40} className="text-zinc-600 mx-auto mb-3" />

            <p className="text-zinc-400">No evidence collected yet.</p>

            <p className="text-sm text-zinc-500 mt-2">Explore locations to collect evidence.</p>
          </div>
        )}

        {/* Evidence list */}
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
          {evidence.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className="w-full flex items-center gap-4
              text-left bg-zinc-800/50 border
              border-zinc-700 hover:border-red-500
              rounded-lg p-4 cursor-pointer transition-colors">
              <Fingerprint size={26} className="text-red-500 shrink-0" />

              <div className="flex-1">
                <h4 className="font-bold">{item.name}</h4>

                <p className="text-xs text-zinc-400 mt-1">{item.description}</p>
              </div>

              <ChevronRight size={18} className="text-zinc-500 shrink-0" />
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default EvidenceSelector;
