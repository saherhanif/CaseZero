import { useState, useEffect, useCallback } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { getGame } from "../services/game.service";
import type { GameResponse } from "../types/game.types";
import OverviewTab from "../components/investigation/OverviewTab";
import SuspectsTab from "../components/investigation/SuspectsTab";
import InterrogationRoom from "../components/investigation/InterrogationRoom";
import LocationsTab from "../components/investigation/LocationsTab";
import LocationRoom from "../components/investigation/LocationRoom";
import EvidenceTab from "../components/investigation/EvidenceTab";
import EvidenceBoardTab from "../components/investigation/EvidenceBoardTab";
import NotebookTab from "../components/investigation/NotebookTab";
import type { Note } from "../types/note.types";
import AccusationTab from "../components/investigation/AccusationTab";
import type { AccusationResponse } from "../types/accusation.types";
import { useNodesState, useEdgesState, addEdge } from "@xyflow/react";
import type { Viewport, Edge, Connection } from "@xyflow/react";
import type { BoardNode } from "../components/investigation/DetectiveBoardCard";

import { Fingerprint, LayoutDashboard, Users, MapPin, NotebookPen, Gavel, LogOut, Network } from "lucide-react";

type InvestigationTab = "overview" | "suspects" | "locations" | "evidence" | "board" | "notebook" | "accusation";

const menuItems = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard
  },
  {
    id: "suspects",
    label: "Suspects",
    icon: Users
  },
  {
    id: "locations",
    label: "Locations",
    icon: MapPin
  },
  {
    id: "evidence",
    label: "Evidence",
    icon: Fingerprint
  },
  {
    id: "board",
    label: "Evidence Board",
    icon: Network
  },
  {
    id: "notebook",
    label: "Notebook",
    icon: NotebookPen
  },
  {
    id: "accusation",
    label: "Final Accusation",
    icon: Gavel
  }
] as const;

function Investigation() {
  const { gameId } = useParams();
  const [activeTab, setActiveTab] = useState<InvestigationTab>("overview");
  const [game, setGame] = useState<GameResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [hint, setHint] = useState("");
  const [boardNodes, setBoardNodes, onBoardNodesChange] = useNodesState<BoardNode>([]);
  const [boardEdges, setBoardEdges, onBoardEdgesChange] = useEdgesState<Edge>([]);
  const [boardViewport, setBoardViewport] = useState<Viewport>({
    x: 20,
    y: 20,
    zoom: 0.8
  });

  const handleLocationExplored = useCallback((locationIds: string[]) => {
    setGame((previousGame) => {
      if (!previousGame) return previousGame;

      return {
        ...previousGame,
        visitedLocationIds: locationIds
      };
    });
  }, []);

  const handleEvidenceCollected = useCallback((evidenceIds: string[]) => {
    setGame((previousGame) => {
      if (!previousGame) return previousGame;

      return {
        ...previousGame,
        discoveredEvidenceIds: evidenceIds
      };
    });
  }, []);

  const handleNotesUpdated = useCallback((notes: Note[]) => {
    setGame((previousGame) => {
      if (!previousGame) return previousGame;

      return {
        ...previousGame,
        notes
      };
    });
  }, []);

  const handleHintReceived = useCallback((hint: string, hintsRemaining: number) => {
    setHint(hint);

    setGame((previousGame) => {
      if (!previousGame) return previousGame;

      return {
        ...previousGame,
        hintsRemaining
      };
    });
  }, []);

  const handleAccusationSubmitted = useCallback((result: AccusationResponse) => {
    setGame((previousGame) => {
      if (!previousGame || previousGame.gameId !== result.gameId) return previousGame;

      return {
        ...previousGame,
        status: result.status,
        score: result.score
      };
    });
  }, []);

  const handleBoardConnect = useCallback(
    (connection: Connection) => {
      // Prevent connections from a card to itself
      if (connection.source === connection.target) {
        return;
      }

      setBoardEdges((previousEdges) => {
        // Prevent duplicate connections in either direction
        const alreadyConnected = previousEdges.some(
          (edge) =>
            (edge.source === connection.source && edge.target === connection.target) ||
            (edge.source === connection.target && edge.target === connection.source)
        );

        if (alreadyConnected) {
          return previousEdges;
        }

        return addEdge(
          {
            ...connection,
            type: "straight",
            style: {
              stroke: "#dc2626",
              strokeWidth: 2
            }
          },
          previousEdges
        );
      });
    },
    [setBoardEdges]
  );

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
        setBoardNodes([
          {
            id: "victim",
            type: "detective",
            position: { x: 30, y: 30 },
            data: {
              kind: "victim",
              title: data.case.victim.name,
              subtitle: data.case.victim.occupation
            },
            deletable: false
          }
        ]);

        setBoardEdges([]);

        setBoardViewport({
          x: 20,
          y: 20,
          zoom: 0.8
        });
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to load investigation");
      } finally {
        setLoading(false);
      }
    }

    loadGame();
  }, [gameId, setBoardNodes, setBoardEdges]);

  useEffect(() => {
    const nodeIds = new Set(boardNodes.map((node) => node.id));

    setBoardEdges((previousEdges) => {
      const validEdges = previousEdges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));

      return validEdges.length === previousEdges.length ? previousEdges : validEdges;
    });
  }, [boardNodes, setBoardEdges]);

  if (loading) {
    return <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">LOADING INVESTIGATION...</div>;
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-zinc-950 text-red-500 flex flex-col items-center justify-center">
        <p>{error || "Game not found"}</p>

        <Link to="/" className="mt-6 text-white">
          Return to Main Menu
        </Link>
      </div>
    );
  }

  if (game.status !== "in_progress") {
    return <Navigate to={`/game/${game.gameId}/results`} replace />;
  }

  const selectedSuspect = game.case.suspects.find((suspect) => suspect.id === selectedSuspectId);

  function handleSuspectQuestioned(suspectId: string) {
    setGame((previousGame) => {
      if (!previousGame) return previousGame;

      if (previousGame.interrogatedSuspectIds.includes(suspectId)) {
        return previousGame;
      }

      return {
        ...previousGame,

        interrogatedSuspectIds: [...previousGame.interrogatedSuspectIds, suspectId]
      };
    });
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 min-h-screen shrink-0 bg-zinc-900/50 border-r border-zinc-800 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <Fingerprint size={28} className="text-red-600" />

            <h1 className="text-2xl font-black">
              CASE<span className="text-red-600">ZERO</span>
            </h1>
          </div>

          <p className="text-xs text-zinc-500 mt-3 tracking-widest">INVESTIGATION UNIT</p>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSelectedSuspectId(null);
                  setSelectedLocationId(null);
                }}
                className={`
                  flex items-center gap-3 px-4 py-4
                  text-sm rounded transition-colors
                  cursor-pointer text-left
                  ${activeTab === item.id ? "bg-red-950/50 text-red-500 border-l-2 border-red-600" : "text-zinc-400 hover:bg-zinc-800"}
                `}>
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Exit */}
        <div className="mt-auto p-4 border-t border-zinc-800">
          <Link to="/" className="flex items-center gap-3 p-4 text-zinc-400 hover:text-red-500">
            <LogOut size={20} />
            Main Menu
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <header className="border-b border-zinc-800 px-8 py-5 flex justify-between items-center">
          <div>
            <p className="text-xs text-red-500 tracking-widest">CONFIDENTIAL INVESTIGATION</p>

            <p className="text-xs text-zinc-500 mt-2">Game ID: {gameId}</p>
          </div>

          <span className="text-xs tracking-widest text-yellow-500">IN PROGRESS</span>
        </header>

        <section className="p-8">
          <h2 className="text-4xl font-black uppercase">{menuItems.find((item) => item.id === activeTab)?.label}</h2>

          <div className="w-16 h-0.5 bg-red-600 my-6" />

          {activeTab === "overview" && <OverviewTab game={game} hint={hint} onHintReceived={handleHintReceived} />}

          {activeTab === "suspects" &&
            (selectedSuspect ? (
              <InterrogationRoom
                key={`${game.gameId}-${selectedSuspect.id}`}
                gameId={game.gameId}
                suspect={selectedSuspect}
                onBack={() => setSelectedSuspectId(null)}
                onQuestioned={handleSuspectQuestioned}
              />
            ) : (
              <SuspectsTab game={game} onInterrogate={setSelectedSuspectId} />
            ))}

          {activeTab === "locations" &&
            (selectedLocationId ? (
              <LocationRoom
                key={`${game.gameId}-${selectedLocationId}`}
                gameId={game.gameId}
                locationId={selectedLocationId}
                onBack={() => setSelectedLocationId(null)}
                onExplored={handleLocationExplored}
                onEvidenceCollected={handleEvidenceCollected}
              />
            ) : (
              <LocationsTab game={game} onExplore={setSelectedLocationId} />
            ))}

          {activeTab === "evidence" && <EvidenceTab game={game} />}
          {activeTab === "board" && (
            <EvidenceBoardTab
              key={game.gameId}
              game={game}
              nodes={boardNodes}
              setNodes={setBoardNodes}
              onNodesChange={onBoardNodesChange}
              edges={boardEdges}
              setEdges={setBoardEdges}
              onEdgesChange={onBoardEdgesChange}
              onConnect={handleBoardConnect}
              viewport={boardViewport}
              onViewportChange={setBoardViewport}
            />
          )}
          {activeTab === "notebook" && <NotebookTab game={game} onNotesUpdated={handleNotesUpdated} />}
          {activeTab === "accusation" && <AccusationTab game={game} onAccusationSubmitted={handleAccusationSubmitted} />}
        </section>
      </div>
    </main>
  );
}

export default Investigation;
