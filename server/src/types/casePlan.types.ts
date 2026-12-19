export interface CasePlan {
  title: string;
  setting: string;
  victimName: string;
  culpritId: string;
  motive: string;
  hiddenTruth: string;
  incidentWindow: string;
  timeline: string[];

  suspects: {
    id: string;
    name: string;
    role: string;
    claimedAlibi: string;
    privateTruth: string;
    actualWhereabouts: string;
    alibiVerification: string;
  }[];

  requiredClues: {
    id: string;
    observedFact: string;
    deduction: string;
  }[];
}
