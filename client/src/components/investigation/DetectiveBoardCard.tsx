import type { Node, NodeProps } from "@xyflow/react";
import { Users, Fingerprint, MapPin, NotebookPen, UserRound } from "lucide-react";
import { Handle, Position } from "@xyflow/react";

export type BoardCardKind = "victim" | "suspect" | "evidence" | "location" | "note";

export type BoardCardData = {
  kind: BoardCardKind;
  title: string;
  subtitle?: string;
  description?: string;
};

export type BoardNode = Node<BoardCardData, "detective">;

const cardConfig = {
  victim: {
    label: "Victim",
    icon: UserRound,
    accent: "text-red-500",
    border: "border-red-800"
  },
  suspect: {
    label: "Suspect",
    icon: Users,
    accent: "text-yellow-500",
    border: "border-yellow-800"
  },
  evidence: {
    label: "Evidence",
    icon: Fingerprint,
    accent: "text-green-500",
    border: "border-green-800"
  },
  location: {
    label: "Location",
    icon: MapPin,
    accent: "text-blue-500",
    border: "border-blue-800"
  },
  note: {
    label: "Detective Note",
    icon: NotebookPen,
    accent: "text-purple-500",
    border: "border-purple-800"
  }
};

function DetectiveBoardCard({ data, selected }: NodeProps<BoardNode>) {
  const config = cardConfig[data.kind];
  const Icon = config.icon;

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: 10,
          height: 10,
          background: "#dc2626",
          border: "2px solid #ffffff"
        }}
      />

      <div
        className={`w-56 bg-zinc-900 border-2 ${config.border} rounded-lg shadow-xl overflow-hidden transition-shadow ${
          selected ? "ring-2 ring-white/50" : ""
        }`}>
        <div className="flex items-center gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800">
          <Icon size={16} className={config.accent} />

          <span className={`text-xs font-bold uppercase tracking-widest ${config.accent}`}>{config.label}</span>
        </div>

        <div className="p-4">
          <h3 className="text-sm font-bold text-white">{data.title}</h3>

          {data.subtitle && <p className="text-xs text-zinc-400 mt-2">{data.subtitle}</p>}

          {data.description && (
            <p className="text-xs text-zinc-400 mt-3 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap break-words nodrag nowheel">
              {data.description}
            </p>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 10,
          height: 10,
          background: "#dc2626",
          border: "2px solid #ffffff"
        }}
      />
    </>
  );
}

export default DetectiveBoardCard;
