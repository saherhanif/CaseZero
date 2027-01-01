import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { ReactFlow, Background, Controls, MiniMap } from "@xyflow/react";
import type { OnNodesChange, OnEdgesChange, OnConnect, Viewport, Edge } from "@xyflow/react";
import { Pin, PinOff, Users, Fingerprint, MapPin, NotebookPen, LoaderCircle, Trash2 } from "lucide-react";

import DetectiveBoardCard from "./DetectiveBoardCard";
import type { BoardNode, BoardCardData } from "./DetectiveBoardCard";

import type { GameResponse } from "../../types/game.types";
import type { Evidence } from "../../types/evidence.types";

import { getCollectedEvidence } from "../../services/evidence.service";

import "@xyflow/react/style.css";

interface EvidenceBoardTabProps {
  game: GameResponse;
  nodes: BoardNode[];
  setNodes: Dispatch<SetStateAction<BoardNode[]>>;
  onNodesChange: OnNodesChange<BoardNode>;
  viewport: Viewport;
  onViewportChange: (viewport: Viewport) => void;
  edges: Edge[];
  setEdges: Dispatch<SetStateAction<Edge[]>>;
  onEdgesChange: OnEdgesChange<Edge>;
  onConnect: OnConnect;
}

interface BoardItem {
  id: string;
  data: BoardCardData;
}

const nodeTypes = {
  detective: DetectiveBoardCard
};

const nodeColors = {
  victim: "#dc2626",
  suspect: "#eab308",
  evidence: "#22c55e",
  location: "#3b82f6",
  note: "#a855f7"
};

const connectionPresets = [
  { label: "Contradicts", color: "#dc2626" },
  { label: "Supports", color: "#22c55e" },
  { label: "Alibi", color: "#3b82f6" },
  { label: "Motive", color: "#eab308" },
  { label: "Related", color: "#a855f7" }
];

function EvidenceBoardTab({
  game,
  nodes,
  setNodes,
  onNodesChange,
  edges,
  setEdges,
  onEdgesChange,
  onConnect,
  viewport,
  onViewportChange
}: EvidenceBoardTabProps) {
  const [collectedEvidence, setCollectedEvidence] = useState<Evidence[]>([]);
  const [loadingEvidence, setLoadingEvidence] = useState(true);
  const [evidenceError, setEvidenceError] = useState("");
  const selectedEdges = edges.filter((edge) => edge.selected);

  const selectedEdge = selectedEdges.length === 1 ? selectedEdges[0] : undefined;

  const selectedLabel = typeof selectedEdge?.label === "string" ? selectedEdge.label : "";

  const selectedColor = typeof selectedEdge?.style?.stroke === "string" ? selectedEdge.style.stroke : "#dc2626";

  function updateConnection(label: string, color: string) {
    if (!selectedEdge) return;

    setEdges((previousEdges) =>
      previousEdges.map((edge) =>
        edge.id === selectedEdge.id
          ? {
              ...edge,
              label,
              style: {
                ...edge.style,
                stroke: color,
                strokeWidth: 2
              }
            }
          : edge
      )
    );
  }

  function deleteSelectedConnection() {
    if (!selectedEdge) return;

    setEdges((previousEdges) => previousEdges.filter((edge) => edge.id !== selectedEdge.id));
  }

  const displayEdges = edges.map((edge): Edge => ({
    ...edge,
    style: {
      ...edge.style,
      strokeWidth: edge.selected ? 4 : 2
    },
    labelStyle: {
      fill: "#ffffff",
      fontSize: 11,
      fontWeight: 600
    },
    labelBgStyle: {
      fill: "#18181b",
      fillOpacity: 0.95
    },
    labelBgPadding: [8, 5],
    labelBgBorderRadius: 4,
    interactionWidth: 20
  }));

  // Load collected evidence
  useEffect(() => {
    let active = true;

    async function loadEvidence() {
      try {
        setLoadingEvidence(true);
        setEvidenceError("");

        const inventory = await getCollectedEvidence(game.gameId);

        if (!active) return;

        setCollectedEvidence(inventory.evidence);
      } catch (error) {
        if (!active) return;

        setEvidenceError(error instanceof Error ? error.message : "Failed to load evidence");
      } finally {
        if (active) setLoadingEvidence(false);
      }
    }

    loadEvidence();

    return () => {
      active = false;
    };
  }, [game.gameId, game.discoveredEvidenceIds]);

  // Synchronize pinned notes when notebook entries are edited or deleted
  useEffect(() => {
    setNodes((previousNodes) => {
      let changed = false;

      const updatedNodes = previousNodes.flatMap((node) => {
        if (node.data.kind !== "note") {
          return [node];
        }

        const note = game.notes.find((item) => `note-${item.id}` === node.id);

        if (!note) {
          changed = true;

          return [];
        }

        if (node.data.description !== note.content) {
          changed = true;

          return [
            {
              ...node,
              data: {
                ...node.data,
                description: note.content
              }
            }
          ];
        }

        return [node];
      });

      return changed ? updatedNodes : previousNodes;
    });
  }, [game.notes, setNodes]);

  // Prepare suspect cards
  const suspectItems: BoardItem[] = game.case.suspects.map((suspect) => ({
    id: `suspect-${suspect.id}`,
    data: {
      kind: "suspect",
      title: suspect.name,
      subtitle: suspect.occupation
    }
  }));

  // Prepare collected evidence cards
  const evidenceItems: BoardItem[] = collectedEvidence
    .filter((evidence) => game.discoveredEvidenceIds.includes(evidence.id))
    .map((evidence) => ({
      id: `evidence-${evidence.id}`,
      data: {
        kind: "evidence",
        title: evidence.name,
        subtitle: game.case.locations.find((location) => location.id === evidence.locationId)?.name,
        description: evidence.description
      }
    }));

  // Prepare explored location cards
  const locationItems: BoardItem[] = game.case.locations
    .filter((location) => game.visitedLocationIds.includes(location.id))
    .map((location) => ({
      id: `location-${location.id}`,
      data: {
        kind: "location",
        title: location.name,
        description: location.description
      }
    }));

  // Prepare detective note cards
  const noteItems: BoardItem[] = game.notes.map((note) => ({
    id: `note-${note.id}`,
    data: {
      kind: "note",
      title: "Detective Note",
      description: note.content
    }
  }));

  const sections = [
    {
      id: "suspects",
      title: "Suspects",
      icon: Users,
      color: "text-yellow-500",
      items: suspectItems,
      emptyMessage: "No suspects available."
    },
    {
      id: "evidence",
      title: "Collected Evidence",
      icon: Fingerprint,
      color: "text-green-500",
      items: evidenceItems,
      emptyMessage: "No evidence collected yet."
    },
    {
      id: "locations",
      title: "Explored Locations",
      icon: MapPin,
      color: "text-blue-500",
      items: locationItems,
      emptyMessage: "No locations explored yet."
    },
    {
      id: "notes",
      title: "Detective Notes",
      icon: NotebookPen,
      color: "text-purple-500",
      items: noteItems,
      emptyMessage: "No detective notes yet."
    }
  ];

  function toggleCard(item: BoardItem) {
    setNodes((previousNodes) => {
      const alreadyPinned = previousNodes.some((node) => node.id === item.id);

      if (alreadyPinned) {
        return previousNodes.filter((node) => node.id !== item.id);
      }

      // Find an available starting position
      let slot = 0;

      function getPosition(index: number) {
        return {
          x: 290 + (index % 2) * 260,
          y: 30 + Math.floor(index / 2) * 240
        };
      }

      let position = getPosition(slot);

      while (previousNodes.some((node) => Math.abs(node.position.x - position.x) < 240 && Math.abs(node.position.y - position.y) < 220)) {
        slot++;
        position = getPosition(slot);
      }

      return [
        ...previousNodes,
        {
          id: item.id,
          type: "detective",
          position,
          data: item.data
        }
      ];
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-400">Pin suspects, evidence, locations and notes to organize your investigation.</p>

        <span className="text-xs text-zinc-500">{nodes.length} pinned cards</span>
      </div>
      {selectedEdge && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider">Edit Connection</h3>

              <p className="text-xs text-zinc-400 mt-2">
                {nodes.find((node) => node.id === selectedEdge.source)?.data.title}
                {" — "}
                {nodes.find((node) => node.id === selectedEdge.target)?.data.title}
              </p>
            </div>

            <button
              onClick={deleteSelectedConnection}
              className="flex items-center gap-2 px-3 py-2 bg-red-950/50 border border-red-900 rounded text-xs text-red-400 hover:bg-red-900 cursor-pointer">
              <Trash2 size={15} />
              Delete Connection
            </button>
          </div>

          {/* Relationship presets */}
          <div className="flex flex-wrap gap-2">
            {connectionPresets.map((preset) => (
              <button
                key={preset.label}
                onClick={() => updateConnection(preset.label, preset.color)}
                style={{
                  borderColor: preset.color,
                  color: preset.color
                }}
                className="px-3 py-1.5 border rounded-full text-xs font-medium hover:bg-zinc-800 cursor-pointer">
                {preset.label}
              </button>
            ))}
          </div>

          {/* Custom label and color */}
          <div className="flex items-end gap-4">
            <div className="flex-1 min-w-0">
              <label htmlFor="connection-label" className="block text-xs text-zinc-400 mb-2">
                Connection Label
              </label>

              <input
                id="connection-label"
                type="text"
                value={selectedLabel}
                maxLength={60}
                onChange={(event) => updateConnection(event.target.value, selectedColor)}
                placeholder="Describe your theory..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label htmlFor="connection-color" className="block text-xs text-zinc-400 mb-2">
                Color
              </label>

              <input
                id="connection-color"
                type="color"
                value={selectedColor}
                onChange={(event) => updateConnection(selectedLabel, event.target.value)}
                className="w-12 h-9 bg-zinc-950 border border-zinc-700 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col lg:flex-row border border-zinc-800 rounded-xl overflow-hidden">
        {/* Available cards */}
        <aside className="lg:w-64 shrink-0 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-800 max-h-[600px] overflow-y-auto">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <details key={section.id} open className="border-b border-zinc-800 p-4">
                <summary className="flex items-center gap-2 cursor-pointer list-none">
                  <Icon size={17} className={section.color} />

                  <h3 className="text-xs font-bold uppercase">{section.title}</h3>

                  <span className="ml-auto text-xs text-zinc-500">{section.items.length}</span>
                </summary>

                <div className="space-y-2 mt-4">
                  {section.id === "evidence" && loadingEvidence ? (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <LoaderCircle size={16} className="animate-spin text-red-500" />
                      Loading evidence...
                    </div>
                  ) : section.id === "evidence" && evidenceError ? (
                    <p className="text-xs text-red-500">{evidenceError}</p>
                  ) : section.items.length === 0 ? (
                    <p className="text-xs text-zinc-500">{section.emptyMessage}</p>
                  ) : (
                    section.items.map((item) => {
                      const isPinned = nodes.some((node) => node.id === item.id);

                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleCard(item)}
                          aria-pressed={isPinned}
                          className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                            isPinned ? "bg-red-950/30 border-red-900" : "bg-zinc-950 border-zinc-800 hover:border-zinc-600"
                          }`}>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold break-words">{item.data.kind === "note" ? item.data.description : item.data.title}</p>

                            {item.data.subtitle && <p className="text-xs text-zinc-500 mt-1">{item.data.subtitle}</p>}
                          </div>

                          {isPinned ? <PinOff size={16} className="shrink-0 text-red-500" /> : <Pin size={16} className="shrink-0 text-zinc-500" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </details>
            );
          })}
        </aside>

        {/* Interactive board */}
        <div className="flex-1 min-w-0 h-[600px] bg-zinc-950">
          <ReactFlow
            nodeTypes={nodeTypes}
            nodes={nodes}
            edges={displayEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodesConnectable={true}
            deleteKeyCode={["Backspace", "Delete"]}
            connectionLineStyle={{
              stroke: "#dc2626",
              strokeWidth: 2
            }}
            className="dark"
            defaultViewport={viewport}
            onMoveEnd={(_, updatedViewport) => onViewportChange(updatedViewport)}
            minZoom={0.2}
            maxZoom={2}>
            <Background color="#3f3f46" gap={24} size={1} />

            <Controls />

            <MiniMap<BoardNode> nodeColor={(node) => nodeColors[node.data.kind]} />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

export default EvidenceBoardTab;
