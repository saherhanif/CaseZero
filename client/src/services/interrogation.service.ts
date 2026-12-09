import type {
  InterrogationResponse,
  AskQuestionResponse
} from "../types/interrogation.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function getInterrogation(
  gameId: string,
  suspectId: string
): Promise<InterrogationResponse> {

  const response = await fetch(
    `${API_URL}/api/interrogations/${gameId}/${suspectId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve conversation"
    );
  }

  return data;
}

export async function askQuestion(
  gameId: string,
  suspectId: string,
  question: string
): Promise<AskQuestionResponse> {

  const response = await fetch(
    `${API_URL}/api/interrogations/${gameId}/${suspectId}`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({ question })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to interrogate suspect"
    );
  }

  return data;
}