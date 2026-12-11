import type {
  ExploreLocationResponse
} from "../types/location.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function exploreLocation(
  gameId: string,
  locationId: string
): Promise<ExploreLocationResponse> {

  const response = await fetch(
    `${API_URL}/api/locations/${gameId}/${locationId}/explore`,
    {
      method: "POST"
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to explore location"
    );
  }

  return data;
}