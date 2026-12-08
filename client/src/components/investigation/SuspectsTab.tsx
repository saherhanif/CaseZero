import type { GameResponse } from "../../types/game.types";
import SuspectCard from "./SuspectCard";

interface SuspectsTabProps {
  game: GameResponse;
  onInterrogate: (suspectId: string) => void;
}

function SuspectsTab({
  game,
  onInterrogate
}: SuspectsTabProps) {

  const suspects = game.case.suspects;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <p className="text-zinc-400">
          Review suspect profiles and conduct interrogations.
        </p>

        <div className="flex justify-between mt-6">

          <p className="text-red-500 text-xs tracking-widest">
            {suspects.length} PERSONS OF INTEREST
          </p>

          <p className="text-zinc-400 text-sm">
            {game.interrogatedSuspectIds.length}
            /{suspects.length} Questioned
          </p>

        </div>
      </div>

      {/* Suspect cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2
        2xl:grid-cols-3 gap-6">

        {suspects.map((suspect) => (
          <SuspectCard
            key={suspect.id}
            suspect={suspect}
            questioned={
              game.interrogatedSuspectIds.includes(suspect.id)
            }
            onInterrogate={() => onInterrogate(suspect.id)}
          />
        ))}

      </div>

    </div>
  );
}

export default SuspectsTab;