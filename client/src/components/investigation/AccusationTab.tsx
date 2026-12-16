import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Users,
  UserRound,
  NotebookPen,
  Fingerprint,
  Gavel,
  CheckCircle,
  Circle,
  LoaderCircle,
  TriangleAlert,
  ShieldCheck,
  XCircle
} from "lucide-react";

import { motion } from "motion/react";

import { getCollectedEvidence } from "../../services/evidence.service";
import { submitAccusation } from "../../services/accusation.service";

import type { GameResponse } from "../../types/game.types";
import type { Evidence } from "../../types/evidence.types";
import type { AccusationResponse } from "../../types/accusation.types";

interface AccusationTabProps {
  game: GameResponse;
  onAccusationSubmitted: (result: AccusationResponse) => void;
}

function AccusationTab({ game, onAccusationSubmitted }: AccusationTabProps) {
  const [selectedSuspectId, setSelectedSuspectId] = useState("");
  const [motive, setMotive] = useState("");
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvidence() {
      try {
        setLoading(true);
        setError("");

        const data = await getCollectedEvidence(game.gameId);

        if (!active) return;

        setEvidence(data.evidence);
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

  function handleEvidenceSelection(evidenceId: string) {
    if (submitting) return;

    setSelectedEvidenceIds((previousIds) => {
      if (previousIds.includes(evidenceId)) {
        return previousIds.filter((id) => id !== evidenceId);
      }

      return [...previousIds, evidenceId];
    });
  }

  async function handleSubmitAccusation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) return;

    const confirmed = window.confirm("Are you sure you want to submit your final accusation? This will permanently end your investigation.");

    if (!confirmed) return;

    try {
      setSubmitting(true);
      setError("");

      const result = await submitAccusation(game.gameId, {
        suspectId: selectedSuspectId,
        motive: motive.trim(),
        evidenceIds: selectedEvidenceIds
      });

      onAccusationSubmitted(result);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to submit accusation");
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    selectedSuspectId !== "" &&
    motive.trim().length > 0 &&
    motive.trim().length <= 2000 &&
    selectedEvidenceIds.length > 0 &&
    !loading &&
    !submitting &&
    game.status === "in_progress";

  if (game.status !== "in_progress") {
    const solved = game.status === "solved";

    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-12 text-center space-y-6">
        {solved ? <ShieldCheck size={80} className="text-green-500 mx-auto" /> : <XCircle size={80} className="text-red-500 mx-auto" />}

        <h2 className={`text-4xl font-black ${solved ? "text-green-500" : "text-red-500"}`}>{solved ? "CASE SOLVED" : "CASE FAILED"}</h2>

        <p className="text-zinc-400">This investigation has been completed.</p>

        <div>
          <p className="text-xs text-zinc-500 tracking-widest">FINAL SCORE</p>

          <p className="text-6xl font-black mt-3">{game.score}/100</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmitAccusation} className="space-y-8">
      {/* Introduction */}
      <div>
        <p className="text-zinc-400">Identify the culprit, explain their motive and select the evidence supporting your conclusion.</p>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-950/20 border border-red-900 rounded-lg p-4">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      )}

      {/* Suspect selection */}
      <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
        <div className="flex items-center gap-3 text-red-500">
          <Users size={24} />

          <h3 className="text-sm tracking-widest font-bold">IDENTIFY THE CULPRIT</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {game.case.suspects.map((suspect) => {
            const selected = selectedSuspectId === suspect.id;

            return (
              <motion.button
                key={suspect.id}
                type="button"
                disabled={submitting}
                aria-pressed={selected}
                whileHover={{ y: -3 }}
                onClick={() => setSelectedSuspectId(suspect.id)}
                className={`flex items-center gap-4 p-5 border rounded-lg text-left cursor-pointer transition-colors disabled:opacity-50 ${
                  selected ? "bg-red-950/30 border-red-600" : "bg-zinc-900 border-zinc-800 hover:border-zinc-600"
                }`}>
                <div className="w-16 h-20 bg-zinc-800 rounded flex items-center justify-center shrink-0">
                  <UserRound size={32} className="text-zinc-500" />
                </div>

                <div className="flex-1">
                  <h4 className="font-bold text-lg">{suspect.name}</h4>

                  <p className="text-sm text-zinc-400 mt-1">{suspect.occupation}</p>

                  <p className="text-xs text-red-500 mt-2">{suspect.relationship}</p>
                </div>

                {selected ? <CheckCircle size={24} className="text-red-500 shrink-0" /> : <Circle size={24} className="text-zinc-600 shrink-0" />}
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Motive */}
      <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
        <div className="flex items-center gap-3 text-red-500">
          <NotebookPen size={24} />

          <h3 className="text-sm tracking-widest font-bold">EXPLAIN THE MOTIVE</h3>
        </div>

        <p className="text-sm text-zinc-400">Explain why you believe the selected suspect committed the murder.</p>

        <textarea
          value={motive}
          onChange={(event) => setMotive(event.target.value)}
          placeholder="Describe the suspect's motive and your reasoning..."
          maxLength={2000}
          disabled={submitting}
          rows={5}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-300 focus:outline-none focus:border-red-700 resize-y disabled:opacity-50"
        />

        <p className="text-xs text-zinc-500 text-right">{motive.length}/2000 characters</p>
      </section>

      {/* Evidence selection */}
      <section className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3 text-red-500">
            <Fingerprint size={24} />

            <h3 className="text-sm tracking-widest font-bold">SUPPORTING EVIDENCE</h3>
          </div>

          <span className="text-sm text-zinc-400">{selectedEvidenceIds.length} Selected</span>
        </div>

        <p className="text-sm text-zinc-400">Select the collected evidence that supports your accusation.</p>

        {loading && (
          <div className="flex justify-center py-10">
            <LoaderCircle size={36} className="animate-spin text-red-500" />
          </div>
        )}

        {!loading && evidence.length === 0 && !error && (
          <div className="border border-zinc-800 rounded-lg p-8 text-center">
            <Fingerprint size={40} className="text-zinc-600 mx-auto mb-4" />

            <p className="text-zinc-400">No evidence collected yet.</p>

            <p className="text-sm text-zinc-500 mt-2">Explore locations and collect evidence before submitting an accusation.</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {evidence.map((item) => {
            const selected = selectedEvidenceIds.includes(item.id);

            const location = game.case.locations.find((location) => location.id === item.locationId);

            return (
              <button
                key={item.id}
                type="button"
                disabled={submitting}
                aria-pressed={selected}
                onClick={() => handleEvidenceSelection(item.id)}
                className={`flex items-start gap-4 border rounded-lg p-5 text-left cursor-pointer transition-colors disabled:opacity-50 ${
                  selected ? "bg-red-950/30 border-red-600" : "bg-zinc-900 border-zinc-800 hover:border-zinc-600"
                }`}>
                <Fingerprint size={28} className="text-red-500 shrink-0" />

                <div className="flex-1">
                  <h4 className="font-bold">{item.name}</h4>

                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{item.description}</p>

                  <p className="text-xs text-zinc-500 mt-3">{location?.name || "Unknown location"}</p>
                </div>

                {selected ? <CheckCircle size={22} className="text-red-500 shrink-0" /> : <Circle size={22} className="text-zinc-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Warning */}
      <div className="flex items-start gap-4 bg-yellow-950/20 border border-yellow-900 rounded-lg p-6">
        <TriangleAlert size={26} className="text-yellow-500 shrink-0" />

        <div>
          <h4 className="font-bold text-yellow-500">This action is irreversible</h4>

          <p className="text-sm text-zinc-400 mt-2">
            Submitting your final accusation will permanently end the investigation. Make sure you are confident in your conclusion.
          </p>
        </div>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full flex items-center justify-center gap-3 bg-red-700 hover:bg-red-600 py-5 rounded-lg font-bold tracking-widest cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
        {submitting ? <LoaderCircle size={22} className="animate-spin" /> : <Gavel size={22} />}

        {submitting ? "EVALUATING ACCUSATION..." : "SUBMIT FINAL ACCUSATION"}
      </button>
    </form>
  );
}

export default AccusationTab;
