import type { AccusationRequest, AccusationResponse, AccusationResult } from "../types/accusation.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function submitAccusation(gameId: string, accusation: AccusationRequest): Promise<AccusationResponse> {
  const response = await fetch(`${API_URL}/api/accusations/${gameId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(accusation)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to submit final accusation");
  }

  return data;
}

export async function getAccusationResult(gameId: string): Promise<AccusationResult> {
  const response = await fetch(`${API_URL}/api/accusations/${gameId}/result`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to retrieve investigation results");
  }

  return data;
}
