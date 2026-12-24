export type Difficulty = "easy" | "medium" | "hard";

export interface Victim {
  name: string;
  age: number;
  occupation: string;
  description: string;
}

export interface Suspect {
  id: string;
  name: string;
  age: number;
  occupation: string;
  relationship: string;
  description: string;
  personality: string;
  alibi: string;
  secret: string;
  knowledge: string[];
}

export interface Evidence {
  id: string;
  name: string;
  description: string;
  locationId: string;
  significance: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
}

export interface Solution {
  culpritId: string;
  motive: string;
  explanation: string;
  requiredEvidenceIds: string[];
}

export interface Case {
  title: string;
  description: string;
  difficulty: Difficulty;
  victim: Victim;
  suspects: Suspect[];
  evidence: Evidence[];
  locations: Location[];
  solution: Solution;
}

export type CaseApprovalStatus = "pending" | "approved" | "rejected";

export type CaseSource = "handcrafted" | "planned" | "direct";

export interface CaseLibraryMetadata {
  source: CaseSource;
  fingerprint?: string;
  approvalStatus: CaseApprovalStatus;
  generationModel?: string;
  qualityScore?: number;
  approvedAt?: Date;
  timesPlayed: number;
  isAvailable: boolean;
}

export interface StoredCase extends Case {
  library?: CaseLibraryMetadata;
}

export interface ApprovedCaseOptions {
  source: CaseSource;
  generationModel?: string;
  qualityScore?: number;
  approvedAt?: Date;
}
