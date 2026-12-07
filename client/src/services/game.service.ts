import type {
  Difficulty,
  StartGameResponse,
  GameResponse
} from "../types/game.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function startGame(
  difficulty: Difficulty
): Promise<StartGameResponse> {

  const response = await fetch(`${API_URL}/api/games/start`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({ difficulty })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to start game");
  }

  return data;
}

export async function getGame(
  gameId: string
): Promise<GameResponse> {

  const response = await fetch(
    `${API_URL}/api/games/${gameId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve game"
    );
  }

  return data;
}