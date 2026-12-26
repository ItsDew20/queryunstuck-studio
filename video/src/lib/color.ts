// Colour interpolation between two brand tokens (for animated tone changes). Derives in-between
// shades only; never introduces a new colour of its own.
const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export const mixColor = (a: string, b: string, t: number): string => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const pa = parse(a);
  const pb = parse(b);
  return `#${pa
    .map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0"))
    .join("")}`;
};
