
export interface Scene {
  id: string;
  name: string;
  description: string;
}

export interface Dimension {
  id: string;
  name: string;
  ratio: string;
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export interface GenerationResult {
  imageUrl: string;
  recreationPrompt: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
