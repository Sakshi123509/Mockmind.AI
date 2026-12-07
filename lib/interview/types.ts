export type Mode = "RESUME" | "ROLE" | "DSA" | "HR";
export type Level = "EASY" | "MEDIUM" | "HARD";

export type Chunk = {
  label: string;
  id: string;
  text: string;
  topic?: string;
};

export type Rubric = {
  technical: number;
  approach: number;
  clarity: number;
  relevance: number;
};
