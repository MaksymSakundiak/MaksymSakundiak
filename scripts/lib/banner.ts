import { image, square } from "./svg.ts";
import type { Theme } from "./theme.ts";
import { STOPS, TOUR } from "./tour.ts";
import { CAP_HEIGHT, measure, piece } from "./type.ts";
import type { Pen } from "./type.ts";

export type Words = { first: string; last: string; about: string[] };

const NAME = { weight: 800, width: 90, tracking: -0.022 };
const SECONDS = 9;
const HOP = 0.22;

/** When the knight lands on each square: slow off the mark, quick in the middle, slow to finish. */
const landing = STOPS.map((_, i) => SECONDS * (0.5 - Math.sin(Math.asin(1 - (2 * i) / 63) / 3)));

type Grid = { x: number; y: number; pitch: number; cell: number };

/** An empty contribution graph that a knight turns into a chessboard, one square per move. */
function board(pen: Pen, theme: Theme, { x, y, pitch, cell }: Grid, fade: number[]): string {
  const left = (col: number) => x + col * pitch;
  const top = (row: number) => y + row * pitch;
  const numeral = { size: Math.round(cell * 0.39 * 10) / 10, weight: 600 };
  let empties = "";
  let visited = "";

  fade.forEach((opacity, i) => {
    for (let row = 0; row < 8; row++) {
      empties += square(left(i - fade.length), top(row), cell, theme.empty, ` opacity="${opacity}"`);
    }
  });

  STOPS.forEach(({ row, col }, i) => {
    const isLight = (row + col) % 2 === 0;
    const number = String(TOUR[row][col]);
    const ink = isLight ? theme.board.onLight : theme.board.onDark;
    empties += square(left(col), top(row), cell, theme.empty);
    visited += `<g class="s" style="animation-delay:${landing[i].toFixed(2)}s">`;
    visited += square(left(col), top(row), cell, isLight ? theme.board.light : theme.board.dark);
    if (i < 63) {
      const numberX = left(col) + (cell - measure(number, numeral)) / 2;
      visited += pen.text(number, numberX, top(row) + (cell + numeral.size * CAP_HEIGHT) / 2, ink, numeral);
    }
    visited += "</g>";
  });

  const last = STOPS[63];
  const knight = piece("n", left(last.col) + cell / 2, top(last.row) + cell / 2, cell * 1.14);
  const edge = theme.name === "light" ? "#1f2328" : "#0d1117";
  return (
    empties +
    visited +
    `<path class="k" d="${knight}" fill="#fff" stroke="${edge}" stroke-width="${(cell * 0.075).toFixed(1)}" paint-order="stroke" stroke-linejoin="round"/>`
  );
}

/** Everything is drawn where it ends up, so the banner still works where animation is off. */
function motion(pitch: number): string {
  const last = STOPS[63];
  const percent = (seconds: number) => `${((seconds / SECONDS) * 100).toFixed(2)}%`;
  const frames = STOPS.map(({ row, col }, i) => {
    const next = landing[i + 1] ?? SECONDS;
    const leaves = Math.max(landing[i], next - HOP);
    const times = [...new Set([percent(landing[i]), percent(leaves)])];
    return `${times.join()}{transform:translate(${(col - last.col) * pitch}px,${(row - last.row) * pitch}px)}`;
  });
  return (
    ".s{animation:s .28s cubic-bezier(.2,1.5,.4,1) backwards;transform-box:fill-box;transform-origin:center}" +
    "@keyframes s{from{opacity:0;transform:scale(.3)}}" +
    `.k{animation:k ${SECONDS}s ease-in-out backwards}` +
    `@keyframes k{${frames.join("")}}` +
    "@media (prefers-reduced-motion:reduce){.s,.k{animation:none}}"
  );
}

/** The text sits on the board's ranks: two for each name, one for each line below. */
export function wideBanner(theme: Theme, { first, last, about }: Words): string {
  const grid = { x: 846 - 284, y: 4, pitch: 36, cell: 32 };
  const name = { ...NAME, size: 68 / CAP_HEIGHT };
  const small = { size: 19, weight: 450 };
  const rank = (row: number) => grid.y + row * grid.pitch;
  return image(846, 312, (pen) =>
    board(pen, theme, grid, [0.4, 0.7, 1]) +
    pen.text(first, -2.4, rank(2) - 4, theme.ink, name) +
    pen.text(last, -2.4, rank(5) - 4, theme.ink, name) +
    pen.lines(about, 0, rank(6) + (grid.cell + small.size * CAP_HEIGHT) / 2, grid.pitch, theme.muted, small),
  motion(grid.pitch));
}

export function phoneBanner(theme: Theme, { first, last, about }: Words): string {
  const grid = { x: 356 - 236, y: 214, pitch: 30, cell: 26 };
  const name = { ...NAME, size: 76 };
  return image(356, 470, (pen) =>
    board(pen, theme, grid, [0.3, 0.55, 0.8, 1]) +
    pen.text(first, -1.9, 58, theme.ink, name) +
    pen.text(last, -1.9, 137, theme.ink, name) +
    pen.lines(about, 0, 171, 23, theme.muted, { size: 15.6, weight: 450 }),
  motion(grid.pitch));
}
