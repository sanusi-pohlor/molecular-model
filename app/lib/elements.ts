export interface Element {
  color: string;
  radius: number;
}

export const elements: Record<string, Element> = {
  H: { color: 'white', radius: 0.35 },
  C: { color: 'grey', radius: 0.7 },
  O: { color: 'red', radius: 0.6 },
  N: { color: 'blue', radius: 0.65 },
};
