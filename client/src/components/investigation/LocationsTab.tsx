import type { GameResponse } from "../../types/game.types";
import LocationCard from "./LocationCard";

interface LocationsTabProps {
  game: GameResponse;
  onExplore: (locationId: string) => void;
}

function LocationsTab({
  game,
  onExplore
}: LocationsTabProps) {

  const locations = game.case.locations;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>

        <p className="text-zinc-400">
          Explore the available locations and uncover
          hidden evidence.
        </p>

        <div className="flex justify-between mt-6">

          <p className="text-red-500 text-xs tracking-widest">
            {locations.length} INVESTIGATION LOCATIONS
          </p>

          <p className="text-zinc-400 text-sm">
            {game.visitedLocationIds.length}
            /{locations.length} Explored
          </p>

        </div>

      </div>

      {/* Location cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2
        2xl:grid-cols-3 gap-6">

        {locations.map((location) => (

          <LocationCard
            key={location.id}
            location={location}
            explored={
              game.visitedLocationIds.includes(location.id)
            }
            onExplore={() => onExplore(location.id)}
          />

        ))}

      </div>

    </div>
  );
}

export default LocationsTab;