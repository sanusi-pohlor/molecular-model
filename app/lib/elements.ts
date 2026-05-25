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

// Fallback logic for unmapped elements
export function getElementProps(symbol: string): Element {
  if (elements[symbol]) {
    return elements[symbol];
  }
  
  // Generate a pseudo-random color based on the symbol string
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = `#${(hash & 0x00FFFFFF).toString(16).toUpperCase().padStart(6, '0')}`;
  
  return {
    color,
    radius: 0.6, // Default radius
  };
}
