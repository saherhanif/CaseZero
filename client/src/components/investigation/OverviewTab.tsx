import {
  Users,
  Fingerprint,
  MapPin,
  Lightbulb,
  FileText,
  Target
} from "lucide-react";

import StatCard from "../StatCard";
import type { GameResponse } from "../../types/game.types";

interface OverviewTabProps {
  game: GameResponse;
}

function OverviewTab({ game }: OverviewTabProps) {

  const caseData = game.case;

  const progress = Math.round(
    (game.discoveredEvidenceIds.length /
      Math.max(caseData.totalEvidence, 1)) * 100
  );

  return (
    <div className="space-y-8">

      {/* Case information */}
      <div>
        <p className="text-red-500 text-xs tracking-widest">
          ACTIVE CASE
        </p>

        <h2 className="text-3xl font-black mt-3 uppercase">
          {caseData.title}
        </h2>

        <p className="text-zinc-400 mt-2 capitalize">
          Difficulty: {caseData.difficulty}
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          label="Suspects Questioned"
          value={`${game.interrogatedSuspectIds.length}/${caseData.suspects.length}`}
          icon={Users}
        />

        <StatCard
          label="Evidence Collected"
          value={`${game.discoveredEvidenceIds.length}/${caseData.totalEvidence}`}
          icon={Fingerprint}
        />

        <StatCard
          label="Locations Explored"
          value={`${game.visitedLocationIds.length}/${caseData.locations.length}`}
          icon={MapPin}
        />

        <StatCard
          label="Hints Remaining"
          value={
            game.hintsRemaining === -1
              ? "Unlimited"
              : game.hintsRemaining
          }
          icon={Lightbulb}
        />

      </div>

      {/* Evidence progress */}
      <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">

        <div className="flex justify-between items-center">
          <h3 className="font-bold tracking-wider text-sm">
            EVIDENCE COLLECTION PROGRESS
          </h3>

          <span className="text-red-500 font-bold">
            {progress}%
          </span>
        </div>

        <div className="h-2 bg-zinc-800 rounded-full mt-5 overflow-hidden">

          <div
            className="h-full bg-red-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />

        </div>

      </section>

      {/* Incident report */}
      <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">

        <div className="flex items-center gap-3 text-red-500">
          <FileText size={22} />
          <h3 className="text-sm tracking-widest">
            INCIDENT REPORT
          </h3>
        </div>

        <p className="text-zinc-300 mt-4 leading-relaxed">
          {caseData.description}
        </p>

      </section>

      {/* Current objective */}
      <section className="border border-red-900/50 bg-red-950/10 rounded-lg p-6">

        <div className="flex items-center gap-3 text-red-500">
          <Target size={22} />
          <h3 className="text-sm tracking-widest">
            CURRENT OBJECTIVE
          </h3>
        </div>

        <p className="text-zinc-300 mt-4">
          Question the suspects, explore the available locations
          and collect evidence to identify the culprit.
        </p>

      </section>

    </div>
  );
}

export default OverviewTab;