import type { Location } from "./game.types";

export interface LocationEvidence {
  id: string;
  name: string;
  collected: boolean;
}

export interface ExploreLocationResponse {
  location: Location;
  evidence: LocationEvidence[];
  visitedLocationIds: string[];
}
