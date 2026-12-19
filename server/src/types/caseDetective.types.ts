export interface DetectiveResult {
  suspectId: string | null;
  reasoning: string;
  evidenceIds: string[];
}
