export interface Evidence {
  id: string;
  name: string;
  description: string;
  locationId: string;
}

export interface CollectEvidenceResponse {
  message: string;
  evidence: Evidence;
  discoveredEvidenceIds: string[];
}

export interface EvidenceInventoryResponse {
  evidence: Evidence[];
  totalEvidence: number;
  collectedCount: number;
}
