import { useEffect, useState } from "react";

import { Fingerprint, LoaderCircle, Search } from "lucide-react";

import EvidenceCard from "./EvidenceCard";

import { getCollectedEvidence } from "../../services/evidence.service";

import type { GameResponse } from "../../types/game.types";

import type { EvidenceInventoryResponse } from "../../types/evidence.types";

interface EvidenceTabProps {
  game: GameResponse;
}

function EvidenceTab({ game }: EvidenceTabProps) {
  const [inventory, setInventory] = useState<EvidenceInventoryResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvidence() {
      try {
        setLoading(true);
        setError("");

        const data = await getCollectedEvidence(game.gameId);

        if (!active) return;

        setInventory(data);
      } catch (error) {
        if (!active) return;

        setError(error instanceof Error ? error.message : "Failed to retrieve evidence");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvidence();

    return () => {
      active = false;
    };
  }, [game.gameId]);

  // Loading state
  if (loading) {
    return (
      <div
        className="flex flex-col items-center
        justify-center py-24"
      >
        <LoaderCircle size={40} className="animate-spin text-red-500" />

        <p className="text-zinc-400 mt-4">Loading collected evidence...</p>
      </div>
    );
  }

  // Error state
  if (error || !inventory) {
    return <p className="text-red-500">{error || "Evidence inventory not available"}</p>;
  }

  // Calculate collection progress
  const progress =
    inventory.totalEvidence > 0
      ? Math.round((inventory.collectedCount / inventory.totalEvidence) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Tab header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black uppercase">Evidence</h2>

          <p className="text-zinc-400 mt-2">Review collected clues and uncover connections.</p>
        </div>

        <span className="text-red-500 font-bold">
          {inventory.collectedCount}/{inventory.totalEvidence} Collected
        </span>
      </div>

      {/* Collection progress */}
      <section
        className="bg-zinc-900/50 border
        border-zinc-800 rounded-lg p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <Fingerprint size={20} className="text-red-500" />

            <h3 className="text-xs tracking-widest">EVIDENCE COLLECTION PROGRESS</h3>
          </div>

          <span className="text-red-500 font-bold">{progress}%</span>
        </div>

        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-red-600 rounded-full
              transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {/* Empty inventory */}
      {inventory.evidence.length === 0 && (
        <div
          className="border border-zinc-800 rounded-lg
          flex flex-col items-center justify-center py-20"
        >
          <Search size={60} strokeWidth={1} className="text-zinc-600 mb-6" />

          <h3 className="text-xl font-bold uppercase">No evidence collected</h3>

          <p className="text-zinc-500 mt-3 text-center">
            Explore locations to discover and collect clues.
          </p>
        </div>
      )}

      {/* Evidence inventory */}
      <div
        className="grid grid-cols-1
        lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {inventory.evidence.map((evidence) => {
          const location = game.case.locations.find((item) => item.id === evidence.locationId);

          return (
            <EvidenceCard
              key={evidence.id}
              evidence={evidence}
              locationName={location?.name || "Unknown location"}
            />
          );
        })}
      </div>
    </div>
  );
}

export default EvidenceTab;
