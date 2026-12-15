import type { HintResponse } from "../types/hint.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function requestHint(gameId: string): Promise<HintResponse> {
  const response = await fetch(`${API_URL}/api/hints/${gameId}`, {
    method: "POST"
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to generate hint");
  }

  return data;
}
