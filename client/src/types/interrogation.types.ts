export type MessageRole = "detective" | "suspect";

export interface Message {
  role: MessageRole;
  content: string;
  timestamp: string;
}

export interface InterrogationResponse {
  suspectId: string;
  messages: Message[];
  stressLevel: number;
  trustLevel: number;
}

export interface AskQuestionResponse
  extends InterrogationResponse {
  answer: string;
}