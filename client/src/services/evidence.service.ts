import type {
  CollectEvidenceResponse,
  EvidenceInventoryResponse
} from "../types/evidence.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function collectEvidence(
  gameId: string,
  evidenceId: string
): Promise<CollectEvidenceResponse> {

  const response = await fetch(
    `${API_URL}/api/evidence/${gameId}/${evidenceId}/collect`,
    {
      method: "POST"
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to collect evidence"
    );
  }

  return data;
}

export async function getCollectedEvidence(
  gameId: string
): Promise<EvidenceInventoryResponse> {

  const response = await fetch(
    `${API_URL}/api/evidence/${gameId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve evidence"
    );
  }

  return data;
}