export interface HintContext {
  caseTitle: string;
  caseDescription: string;
  difficulty: string;

  suspects: {
    name: string;
    description: string;
    questioned: boolean;
  }[];

  locations: {
    name: string;
    description: string;
    explored: boolean;
  }[];

  collectedEvidence: {
    name: string;
    description: string;
  }[];

  conversations: {
    suspectName: string;
    messages: {
      role: string;
      content: string;
    }[];
  }[];

  notes: string[];
}
