import { useEffect, useState, useRef } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, UserRound, Send, MessageSquare, LoaderCircle, Activity, ShieldCheck, Fingerprint, X } from "lucide-react";
import type { Suspect } from "../../types/game.types";
import type { Message } from "../../types/interrogation.types";
import { getInterrogation, askQuestion } from "../../services/interrogation.service";
import ChatMessage from "./ChatMessage";
import EvidenceSelector from "./EvidenceSelector";
import type { Evidence } from "../../types/evidence.types";

interface InterrogationRoomProps {
  gameId: string;
  suspect: Suspect;
  onBack: () => void;
  onQuestioned: (suspectId: string) => void;
}

function InterrogationRoom({ gameId, suspect, onBack, onQuestioned }: InterrogationRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [stressLevel, setStressLevel] = useState(20);
  const [trustLevel, setTrustLevel] = useState(50);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showEvidenceSelector, setShowEvidenceSelector] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);

  // Load previous conversation
  useEffect(() => {
    let active = true;

    async function loadConversation() {
      try {
        setLoading(true);
        setError("");

        const data = await getInterrogation(gameId, suspect.id);

        if (!active) return;

        setMessages(data.messages);
        setStressLevel(data.stressLevel);
        setTrustLevel(data.trustLevel);
      } catch (error) {
        if (!active) return;

        setError(error instanceof Error ? error.message : "Failed to load conversation");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadConversation();

    return () => {
      active = false;
    };
  }, [gameId, suspect.id]);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, sending]);

  // Send a question to the suspect
  async function handleSendQuestion(e: FormEvent) {
    e.preventDefault();

    const cleanQuestion = question.trim();

    if (!cleanQuestion || sending || loading) return;

    try {
      setSending(true);
      setError("");
      setQuestion("");

      const data = await askQuestion(gameId, suspect.id, cleanQuestion, selectedEvidence?.id);

      setMessages(data.messages);
      setStressLevel(data.stressLevel);
      setTrustLevel(data.trustLevel);
      onQuestioned(suspect.id);
      setSelectedEvidence(null);
      setShowEvidenceSelector(false);
    } catch (error) {
      setQuestion(cleanQuestion);

      setError(error instanceof Error ? error.message : "Failed to send question");
    } finally {
      setSending(false);
    }
  }
  function handleEvidenceSelect(evidence: Evidence) {
    setSelectedEvidence(evidence);
    setShowEvidenceSelector(false);
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        disabled={sending}
        className="flex items-center gap-2 text-zinc-400
          hover:text-white transition-colors cursor-pointer
          disabled:opacity-50 disabled:cursor-not-allowed">
        <ArrowLeft size={18} />
        Back to Suspects
      </button>

      {/* Interrogation layout */}
      <div
        className="grid grid-cols-1 xl:grid-cols-[280px_1fr]
        gap-6">
        {/* Suspect profile panel */}
        <aside
          className="bg-zinc-900/50 border
          border-zinc-800 rounded-lg p-6">
          <p className="text-red-500 text-xs tracking-widest">SUSPECT PROFILE</p>

          {/* Placeholder portrait */}
          <div
            className="h-52 bg-zinc-800 rounded-lg
            flex items-center justify-center mt-6">
            <UserRound size={90} className="text-zinc-500" />
          </div>

          <h2 className="text-2xl font-bold mt-6">{suspect.name}</h2>

          <p className="text-zinc-400 text-sm mt-2">{suspect.age} years old</p>

          <p className="text-zinc-400 text-sm mt-1">{suspect.occupation}</p>

          <p className="text-red-500 text-sm mt-2">{suspect.relationship}</p>

          <p
            className="text-zinc-400 text-sm
            leading-relaxed mt-5">
            {suspect.description}
          </p>

          <div className="border-t border-zinc-800 my-6" />

          {/* Stress level */}
          <div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Activity size={17} className="text-yellow-500" />

                <span className="text-sm">Stress Level</span>
              </div>

              <span className="text-yellow-500 text-sm">{stressLevel}%</span>
            </div>

            <div
              className="h-2 bg-zinc-800
              rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-yellow-500
                  transition-all duration-500"
                style={{ width: `${stressLevel}%` }}
              />
            </div>
          </div>

          {/* Trust level */}
          <div className="mt-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-green-500" />

                <span className="text-sm">Trust Level</span>
              </div>

              <span className="text-green-500 text-sm">{trustLevel}%</span>
            </div>

            <div
              className="h-2 bg-zinc-800
              rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-green-500
                  transition-all duration-500"
                style={{ width: `${trustLevel}%` }}
              />
            </div>
          </div>
        </aside>

        {/* Conversation panel */}
        <section
          className="bg-zinc-900/30 border
          border-zinc-800 rounded-lg flex flex-col
          h-[650px] min-w-0">
          {/* Chat header */}
          <header
            className="flex items-center gap-3
            border-b border-zinc-800 p-5">
            <MessageSquare size={24} className="text-red-500" />

            <div>
              <h3 className="font-bold">Interrogation Session</h3>

              <p className="text-xs text-zinc-500 mt-1">Conversation with {suspect.name}</p>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
            {loading && (
              <div
                className="h-full flex flex-col
                items-center justify-center">
                <LoaderCircle size={32} className="animate-spin text-red-500" />

                <p className="text-zinc-400 text-sm mt-4">Loading conversation...</p>
              </div>
            )}

            {!loading && !error && messages.length === 0 && (
              <div
                className="h-full flex flex-col
                items-center justify-center text-center">
                <MessageSquare size={50} className="text-zinc-700" />

                <h3 className="font-bold mt-5">Interrogation Started</h3>

                <p className="text-zinc-500 text-sm mt-2">Ask your first question to begin.</p>
              </div>
            )}

            {!loading && messages.map((message, index) => <ChatMessage key={index} message={message} suspectName={suspect.name} />)}

            {/* AI response indicator */}
            {sending && (
              <div
                className="flex items-center gap-3
                text-zinc-400 text-sm">
                <LoaderCircle size={18} className="animate-spin text-red-500" />
                {suspect.name} is responding...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {error && <p className="px-6 pb-3 text-red-500 text-sm">{error}</p>}
          {selectedEvidence && (
            <div
              className="bg-yellow-950/20 border
            border-yellow-900 rounded-lg p-4 mb-3 shrink-0">
              <div className="flex items-center gap-3">
                <Fingerprint size={24} className="text-yellow-500 shrink-0" />

                <div className="flex-1">
                  <p className="text-xs tracking-widest text-yellow-500">SELECTED EVIDENCE</p>

                  <h4 className="font-bold mt-1">{selectedEvidence.name}</h4>

                  <p className="text-xs text-zinc-400 mt-1">{selectedEvidence.description}</p>
                </div>

                <button
                  type="button"
                  disabled={sending}
                  onClick={() => setSelectedEvidence(null)}
                  className="text-zinc-400 hover:text-white
                    cursor-pointer disabled:opacity-50">
                  <X size={20} />
                </button>
              </div>
            </div>
          )}
          {/* Question input */}
          <form onSubmit={handleSendQuestion} className="border-t border-zinc-800 p-5 flex gap-3 shrink-0">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask the suspect a question..."
              maxLength={1000}
              disabled={loading || sending}
              className="flex-1 min-w-0 bg-zinc-900
                border border-zinc-700 rounded-lg
                px-4 py-3 text-sm outline-none
                focus:border-red-600
                disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!question.trim() || loading || sending}
              className="bg-red-700 hover:bg-red-600
                px-5 rounded-lg transition-colors
                cursor-pointer disabled:opacity-40
                disabled:cursor-not-allowed">
              {sending ? <LoaderCircle size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </form>

          <div className="mt-3 space-y-3">
            <button
              type="button"
              disabled={loading || sending}
              onClick={() => setShowEvidenceSelector(true)}
              className="w-full flex items-center justify-center
                gap-2 border border-red-900 bg-red-950/20
                hover:bg-red-950/50 text-red-500 rounded-lg
                py-3 cursor-pointer transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed">
              <Fingerprint size={18} />
              PRESENT EVIDENCE
            </button>

            {showEvidenceSelector && !sending && (
              <EvidenceSelector gameId={gameId} onSelect={handleEvidenceSelect} onClose={() => setShowEvidenceSelector(false)} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default InterrogationRoom;
