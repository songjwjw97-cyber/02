export type ItemType = 'WEAPON' | 'HAT' | 'TOP' | 'BOTTOM' | 'SHOES' | 'CAPE';

export interface ItemState {
  id: string;
  type: ItemType;
  name: string;
  level: number; // Starforce count (0-25)
  baseStat: number;
  currentStat: number;
}

export enum ForgeStatus {
  IDLE = 'IDLE',
  ENHANCING = 'ENHANCING',
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
  DROP = 'DROP',
}

export interface EnhancementResult {
  status: ForgeStatus;
  newLevel: number;
  message: string;
}

export interface StarforceConfig {
  successRate: number; // 0-1
  keepOnFail: boolean; // if false, drops level on fail
}