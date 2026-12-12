import { useEffect, useState } from "react";
import {ArrowLeft, MapPin, Search, Fingerprint, CheckCircle, LoaderCircle} from "lucide-react";
import { exploreLocation } from "../../services/location.service";
import type {ExploreLocationResponse} from "../../types/location.types";
import { collectEvidence } from "../../services/evidence.service";

interface LocationRoomProps {
  gameId: string;
  locationId: string;
  onBack: () => void;
  onExplored: (locationIds: string[]) => void;
  onEvidenceCollected: (evidenceIds: string[]) => void;
}

function LocationRoom({
  gameId,
  locationId,
  onBack,
  onExplored,
  onEvidenceCollected
}: LocationRoomProps) {

  const [locationData, setLocationData] = useState<ExploreLocationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [collectingId, setCollectingId] = useState<string | null>(null);

  // Retrieve location information
  useEffect(() => {
    let active = true;

    async function loadLocation() {
      try {
        setLoading(true);
        setError("");

        const data = await exploreLocation(
          gameId,
          locationId
        );

        if (!active) return;

        setLocationData(data);

        onExplored(data.visitedLocationIds);

      } catch (error) {
        if (!active) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to explore location"
        );

      } finally {
        if (active) setLoading(false);
      }
    }

    loadLocation();

    return () => {
      active = false;
    };

  }, [gameId, locationId, onExplored]);

  async function handleCollectEvidence(evidenceId: string) {

      if (collectingId) return;

      try {
        setCollectingId(evidenceId);
        setError("");

        const data = await collectEvidence(
          gameId,
          evidenceId
        );

        // Update the current location's evidence status
        setLocationData((previousData) => {

          if (!previousData) return previousData;

          return {
            ...previousData,

            evidence: previousData.evidence.map((item) => ({
              ...item,

              collected:
                data.discoveredEvidenceIds.includes(item.id)
            }))
          };
        });

        // Update the parent's investigation progress
        onEvidenceCollected(data.discoveredEvidenceIds);

      } catch (error) {

        setError(
          error instanceof Error
            ? error.message
            : "Failed to collect evidence"
        );

      } finally {
        setCollectingId(null);
      }
    }

  return (
    <div className="space-y-6">

      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-zinc-400
          hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft size={18} />
        Back to Locations
      </button>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center
          justify-center py-24">

          <LoaderCircle
            size={40}
            className="animate-spin text-red-500"
          />

          <p className="text-zinc-400 mt-4">
            Exploring location...
          </p>

        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-red-500">
          {error}
        </p>
      )}

      {!loading && locationData && (

        <div className="space-y-8">

          {/* Location information */}
          <section className="bg-zinc-900/50 border
            border-zinc-800 rounded-lg p-6">

            <div className="flex items-center gap-3
              text-red-500">

              <MapPin size={24} />

              <p className="text-xs tracking-widest">
                INVESTIGATION LOCATION
              </p>

            </div>

            <h2 className="text-3xl font-black
              uppercase mt-4">

              {locationData.location.name}

            </h2>

            <p className="text-zinc-400 mt-3">
              {locationData.location.description}
            </p>

            {/* Location artwork placeholder */}
            <div className="h-64 bg-zinc-800 rounded-lg
              mt-6 flex items-center justify-center">

              <Search
                size={80}
                strokeWidth={1}
                className="text-zinc-600"
              />

            </div>

          </section>

          {/* Evidence section */}
          <section>

            <div className="flex justify-between
              items-center mb-6">

              <div className="flex items-center gap-3
                text-red-500">

                <Fingerprint size={24} />

                <h3 className="text-sm tracking-widest">
                  AVAILABLE EVIDENCE
                </h3>

              </div>

              <span className="text-sm text-zinc-400">
                {locationData.evidence.filter(
                  item => item.collected
                ).length}
                /{locationData.evidence.length} Collected
              </span>

            </div>

            {/* Empty location */}
            {locationData.evidence.length === 0 && (
              <p className="text-zinc-500">
                No evidence was found in this location.
              </p>
            )}

            {/* Evidence cards */}
            <div className="grid grid-cols-1
              lg:grid-cols-2 xl:grid-cols-3 gap-6">

              {locationData.evidence.map((item) => (

                <article
                  key={item.id}
                  className="bg-zinc-900/50 border
                    border-zinc-800 rounded-lg p-6"
                >

                  <div className="flex justify-between
                    items-center">

                    <Fingerprint
                      size={28}
                      className="text-red-500"
                    />

                    <span className={`text-xs ${
                      item.collected
                        ? "text-green-500"
                        : "text-yellow-500"
                    }`}>

                      {item.collected
                        ? "COLLECTED"
                        : "NOT COLLECTED"}

                    </span>

                  </div>

                  <h4 className="text-xl font-bold mt-5">
                    {item.name}
                  </h4>

                  <button
                      disabled={item.collected || collectingId !== null}

                      onClick={() => handleCollectEvidence(item.id)}

                      className={`mt-6 w-full flex
                        items-center justify-center gap-2
                        border py-3 rounded
                        cursor-pointer transition-colors
                        disabled:cursor-not-allowed
                        ${
                          item.collected
                            ? "border-green-900 bg-green-950/20 text-green-500"
                            : "border-red-900 bg-red-950/20 hover:bg-red-950/60 text-red-500"
                        }
                      `}
                    >

                      {collectingId === item.id ? (
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                      ) : item.collected ? (
                        <CheckCircle size={18} />
                      ) : (
                        <Search size={18} />
                      )}

                      {collectingId === item.id
                        ? "COLLECTING..."
                        : item.collected
                          ? "COLLECTED"
                          : "COLLECT EVIDENCE"}

                    </button>

                </article>

              ))}

            </div>

          </section>

        </div>

      )}

    </div>
  );
}

export default LocationRoom;