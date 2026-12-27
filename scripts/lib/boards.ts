import type { Layout } from "./projects.ts";
import { image, man, square } from "./svg.ts";
import { BOARD } from "./theme.ts";
import type { Theme } from "./theme.ts";
import { wrap } from "./type.ts";

const HEADING = { size: 16, weight: 650 };
const BODY = { size: 14.5, weight: 420 };

const tile = (i: number) => (i % 2 ? BOARD.dark : BOARD.light);

export type Skill = { piece: string; name: string; items: string[] };

/** A row of squares, with a chess piece standing for each kind of skill. */
export function skillsCard(theme: Theme, skills: Skill[], layout: Layout): string {
  const columns = layout === "wide" ? 4 : 2;
  const [width, pitch] = layout === "wide" ? [846, 218] : [356, 186];
  const rowHeight = 92 + Math.max(...skills.map((s) => s.items.length)) * 23;
  const rows = Math.ceil(skills.length / columns);
  return image(width, rows * rowHeight + (rows - 1) * 18, (pen) => skills.map(({ piece, name, items }, i) => {
    const x = (i % columns) * pitch;
    const row = Math.floor(i / columns);
    const y = row * (rowHeight + 18);
    return square(x, y, 52, tile(i + (columns === 2 ? row : 0))) +
      man(piece, "w", x + 26, y + 26, 56) +
      pen.text(name, x, y + 80, theme.ink, HEADING) +
      pen.lines(items, x, y + 105, 23, theme.muted, BODY);
  }).join(""));
}

export type Year = { year: string; events: string };

/** A pawn walks one square a year, leaving a trail, and promotes on the last one. */
export function pathCard(theme: Theme, years: Year[], layout: Layout): string {
  const wide = layout === "wide";
  const now = years.length - 2;
  const [pitch, cell] = wide ? [121.4, 117.4] : [76, 72];
  const texts = years.map(({ events }) => wrap(events, wide ? cell - 4 : 262, BODY));
  const height = wide ? cell + 24 + Math.max(...texts.map((t) => t.length)) * 20 : years.length * pitch - 4;
  return image(wide ? 846 : 356, Math.ceil(height), (pen) => years.map(({ year }, i) => {
    const [x, y] = wide ? [i * pitch, 0] : [0, i * pitch];
    const strength = i < now ? 0.1 + 0.32 * (i / (now - 1)) : i === now ? 1 : 0.6;
    const walker = man(i > now ? "q" : "p", "w", x + cell / 2, y + cell * 0.54, cell * 0.82);
    const start = square(x, y, cell, tile(i + 1)) + `<g opacity="${strength.toFixed(2)}">${walker}</g>`;
    if (wide) {
      return start +
        pen.text(year, x + 9, 22, i % 2 ? BOARD.onLight : BOARD.onDark, { size: 14.5, weight: 700 }) +
        pen.lines(texts[i], x, cell + 23, 20, theme.muted, BODY);
    }
    return start + pen.text(year, 88, y + 19, theme.ink, HEADING) + pen.lines(texts[i], 88, y + 40, 20, theme.muted, BODY);
  }).join(""));
}
