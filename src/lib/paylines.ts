/** Five fixed paylines as row indices on reels 0-4. */
export const PAYLINES: readonly (readonly [number, number, number, number, number])[] = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
];

/** SVG overlay coordinates in a 500x300 viewBox matching the 5x3 grid. */
export const PAYLINE_POINTS: readonly string[] = [
  "50,150 150,150 250,150 350,150 450,150",
  "50,50 150,50 250,50 350,50 450,50",
  "50,250 150,250 250,250 350,250 450,250",
  "50,50 150,150 250,250 350,150 450,50",
  "50,250 150,150 250,50 350,150 450,250",
];

export const PAYLINE_COLORS = ["#22d3ee", "#e879f9", "#fbbf24", "#34d399", "#a78bfa"];
