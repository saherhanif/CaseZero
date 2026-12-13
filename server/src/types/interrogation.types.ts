import type { Types } from "mongoose";

export type MessageRole = "detective" | "suspect";

export interface Message {
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface Interrogation {
  gameId: Types.ObjectId;
  suspectId: string;
  messages: Message[];
  stressLevel: number;
  trustLevel: number;
}

export interface SuspectResponse {
  answer: string;
  stressChange: number;
  trustChange: number;
}
