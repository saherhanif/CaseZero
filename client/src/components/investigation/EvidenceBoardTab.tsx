import { ReactFlow, Background, Controls, MiniMap } from "@xyflow/react";
import DetectiveBoardCard from "./DetectiveBoardCard";
import type { BoardNode } from "./DetectiveBoardCard";

import { Pin, PinOff, Users } from "lucide-react";

import type { GameResponse, Suspect } from "../../types/game.types";

import "@xyflow/react/style.css";
import type { Dispatch, SetStateAction } from "react";
import type { OnNodesChange, Viewport } from "@xyflow/react";

interface EvidenceBoardTabProps {
  game: GameResponse;
  nodes: BoardNode[];
  setNodes: Dispatch<SetStateAction<BoardNode[]>>;
  onNodesChange: OnNodesChange<BoardNode>;
  viewport: Viewport;
  onViewportChange: (viewport: Viewport) => void;
}

const nodeTypes = {
  detective: DetectiveBoardCard
};

function EvidenceBoardTab({ game, nodes, setNodes, onNodesChange, viewport, onViewportChange }: EvidenceBoardTabProps) {
  function toggleSuspect(suspect: Suspect) {
    const nodeId = `suspect-${suspect.id}`;

    setNodes((previousNodes) => {
      const alreadyPinned = previousNodes.some((node) => node.id === nodeId);

      if (alreadyPinned) {
        return previousNodes.filter((node) => node.id !== nodeId);
      }

      const index = game.case.suspects.findIndex((item) => item.id === suspect.id);

      return [
        ...previousNodes,
        {
          id: nodeId,
          type: "detective",
          position: {
            x: 290 + (index % 2) * 250,
            y: 30 + Math.floor(index / 2) * 140
          },
          data: {
            kind: "suspect",
            title: suspect.name,
            subtitle: suspect.occupation
          }
        }
      ];
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-400">Organize your investigation by pinning suspects to the board.</p>

        <span className="text-xs text-zinc-500">{nodes.length} pinned cards</span>
      </div>

      <div className="flex flex-col lg:flex-row border border-zinc-800 rounded-xl overflow-hidden">
        {/* Available suspects */}
        <aside className="lg:w-64 shrink-0 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-800 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Users size={18} className="text-red-500" />
            <h3 className="text-sm font-bold uppercase">Suspects</h3>
          </div>

          <div className="space-y-3">
            {game.case.suspects.map((suspect) => {
              const isPinned = nodes.some((node) => node.id === `suspect-${suspect.id}`);

              return (
                <button
                  key={suspect.id}
                  onClick={() => toggleSuspect(suspect)}
                  aria-pressed={isPinned}
                  className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                    isPinned ? "bg-red-950/30 border-red-900" : "bg-zinc-950 border-zinc-800 hover:border-zinc-600"
                  }`}>
                  <div>
                    <p className="text-sm font-semibold">{suspect.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">{suspect.occupation}</p>
                  </div>

                  {isPinned ? <PinOff size={16} className="shrink-0 text-red-500" /> : <Pin size={16} className="shrink-0 text-zinc-500" />}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Interactive board */}
        <div className="flex-1 min-w-0 h-[600px] bg-zinc-950">
          <ReactFlow
            nodeTypes={nodeTypes}
            nodes={nodes}
            edges={[]}
            onNodesChange={onNodesChange}
            nodesConnectable={false}
            className="dark"
            defaultViewport={viewport}
            onMoveEnd={(_, updatedViewport) => onViewportChange(updatedViewport)}
            minZoom={0.2}
            maxZoom={2}>
            <Background color="#3f3f46" gap={24} size={1} />

            <Controls />

            <MiniMap nodeColor={(node) => (node.id === "victim" ? "#dc2626" : "#71717a")} />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

export default EvidenceBoardTab;
