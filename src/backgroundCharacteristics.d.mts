export type BackgroundCharacteristics = {
  personality: string;
  ideals: string;
  bonds: string;
  flaws: string;
};

export function getBackgroundCharacteristics(
  background: string,
  alignment: string,
  random?: () => number
): BackgroundCharacteristics | null;

export const BACKGROUND_TABLE: Record<string, string>;
export const ALIGNMENT_TAGS: Record<string, string[]>;
export const TABLES: Record<string, {
  personality: string[];
  ideals: [string, string][];
  bonds: string[];
  flaws: string[];
}>;
