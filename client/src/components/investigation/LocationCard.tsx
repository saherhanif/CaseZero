import { motion } from "motion/react";

import {
  MapPin,
  Search,
  CheckCircle,
  BriefcaseBusiness,
  BookOpen,
  BedDouble,
  Trees,
  CookingPot,
  Utensils,
  Camera
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { Location } from "../../types/game.types";

interface LocationCardProps {
  location: Location;
  explored: boolean;
  onExplore: () => void;
}

const locationIcons: Record<string, LucideIcon> = {
  "Private Study": BriefcaseBusiness,
  "Library": BookOpen,
  "Master Bedroom": BedDouble,
  "Garden": Trees,
  "Kitchen": CookingPot,
  "Dining Room": Utensils,
  "Security Room": Camera
};

function LocationCard({
  location,
  explored,
  onExplore
}: LocationCardProps) {

  const Icon = locationIcons[location.name] || MapPin;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="bg-zinc-900/50 border border-zinc-800
        rounded-lg p-6 flex flex-col"
    >

      {/* Header */}
      <div className="flex justify-between items-center mb-5">

        <p className="text-xs text-zinc-500 tracking-widest">
          LOCATION #{location.id.replace("l", "").padStart(2, "0")}
        </p>

        <span
          className={`flex items-center gap-2 text-xs
            tracking-wider ${
              explored
                ? "text-green-500"
                : "text-yellow-500"
            }`}
        >
          {explored && <CheckCircle size={14} />}

          {explored ? "EXPLORED" : "UNEXPLORED"}

        </span>

      </div>

      {/* Location image placeholder */}
      <div className="h-40 bg-zinc-800 rounded-lg
        flex items-center justify-center">

        <Icon
          size={65}
          strokeWidth={1.5}
          className="text-zinc-500"
        />

      </div>

      {/* Location information */}
      <h3 className="text-xl font-bold mt-6">
        {location.name}
      </h3>

      <p className="text-sm text-zinc-400
        leading-relaxed mt-3 mb-6">

        {location.description}

      </p>

      {/* Explore button */}
      <button
        onClick={onExplore}
        className="mt-auto flex items-center justify-center
          gap-3 border border-red-900 bg-red-950/20
          hover:bg-red-950/60 hover:border-red-600
          text-red-500 py-3 w-full rounded
          transition-colors cursor-pointer
          text-sm tracking-widest"
      >

        <Search size={18} />

        {explored
          ? "REVISIT LOCATION"
          : "EXPLORE LOCATION"}

      </button>

    </motion.article>
  );
}

export default LocationCard;