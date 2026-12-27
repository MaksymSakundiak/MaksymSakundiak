import { image, square } from "./svg.ts";
import type { Theme } from "./theme.ts";
import { measure, wrap } from "./type.ts";
import type { Pen } from "./type.ts";

export type Layout = "wide" | "phone";

const TITLE = { size: 22, weight: 650 };
const STATEMENT = { size: 18, weight: 450 };
const BODY = { size: 14.5, weight: 420 };
const CLAIM = { size: 14.5, weight: 620 };

/** Pictures drawn on a contribution graph 18 weeks wide. Digits are levels of green. */
const PICTURES = {
  /** What a week 1 problem in CS50 asks you to print. */
  steps: [
    ".......2..2.......",
    "......22..22......",
    ".....333..333.....",
    "....3333..3333....",
    "...33333..33333...",
    "..444444..444444..",
    ".4444444..4444444.",
    "44444444..44444444",
  ],
  /** A knight with a check mark. */
  verified: [
    "....34............",
    "..333344........44",
    ".31333344......44.",
    "333333344.....44..",
    "333..3344.44.44...",
    "....33344..444....",
    "...333344...4.....",
    "..4444444.........",
  ],
  /** A clean house. */
  house: [
    "......3...........",
    ".....333......2...",
    "....33333....222..",
    "...3333333....2...",
    "..333333333.......",
    "...4444444.....2..",
    "...44..444...2....",
    "...44..444........",
  ],
  /** A hammer and a nail. */
  hammer: [
    "....4444444.......",
    "..444444444.......",
    ".44...44444..222..",
    ".4.....33.....2...",
    ".......33.....2...",
    ".......33.....2...",
    ".......33.........",
    ".......33.........",
  ],
};

type Picture = keyof typeof PICTURES;

/** Draws a picture, with `pad` empty weeks on each side. */
function drawPicture(theme: Theme, picture: Picture, x: number, y: number, pitch: number, cell: number, pad = 0): string {
  const rows = PICTURES[picture];
  if (rows.length !== 8 || rows.some((row) => row.length !== 18)) throw new Error(`${picture} is not 18 by 8`);
  const edge = ".".repeat(pad);
  return rows.map((row, r) => [...(edge + row + edge)].map((level, c) =>
    square(x + c * pitch, y + r * pitch, cell, level === "." ? theme.empty : theme.green[Number(level) - 1])).join("")).join("");
}

type Result = { count: number; claim: string; of: string; good: boolean };

export type Visual =
  /** Out of a hundred, one block of squares for each result. */
  | { kind: "results"; results: [Result, Result] }
  /** One square per unit. */
  | { kind: "count"; count: number; claim: string; of: string }
  | { kind: "picture"; picture: Picture };

/** `plain` is for a card that does not link anywhere. */
export type Feature = { name: string; plain?: boolean; role?: string; what: string; details: string[]; visual: Visual };

/** Squares filled the way a contribution graph fills: down, then across. */
function filled(count: number, columns: number, rows: number, x: number, y: number, pitch: number, cell: number, on: string, off: string): string {
  return Array.from({ length: columns * rows }, (_, i) =>
    square(x + Math.floor(i / rows) * pitch, y + (i % rows) * pitch, cell, i < count ? on : off)).join("");
}

function visualHeight({ kind }: Visual, wide: boolean): number {
  if (kind === "results") return wide ? 205 : 202;
  if (kind === "count") return 145;
  return 157;
}

function drawVisual(pen: Pen, theme: Theme, visual: Visual, x: number, y: number, wide: boolean): string {
  const caption = (claim: string, of: string, at: number, top: number) =>
    pen.text(claim, at, top + 25, theme.ink, CLAIM) + pen.text(of, at, top + 45, theme.muted, BODY);

  if (visual.kind === "results") {
    const [pitch, cell] = wide ? [16, 13] : [15.7, 12.7];
    const size = pitch * 9 + cell;
    return visual.results.map(({ count, claim, of, good }, i) => {
      const left = i === 0 ? x : x + 356 - size;
      return filled(count, 10, 10, left, y, pitch, cell, good ? theme.green[2] : theme.wrong, theme.empty) +
        caption(claim, of, left, y + size);
    }).join("");
  }
  const [pitch, cell] = [20, 16];
  if (visual.kind === "picture") return drawPicture(theme, visual.picture, x, y, pitch, cell);
  return filled(visual.count, 18, 5, x, y, pitch, cell, theme.green[2], theme.empty) +
    caption(visual.claim, visual.of, x, y + 4 * pitch + cell);
}

/** A job or main project: the story on one side, a picture of it on the other. */
export function featureCard(theme: Theme, { name, plain, role, what, details, visual }: Feature, layout: Layout): string {
  const wide = layout === "wide";
  const width = wide ? 846 : 356;
  const column = wide ? 430 : width;
  const statement = wrap(what, column, STATEMENT);
  const points = details.map((d) => wrap(d, column, BODY));

  const roleY = 46;
  const statementY = role ? 80 : 57;
  const pointsY = statementY + statement.length * 26 + 5;
  const textEnd = pointsY + points.reduce((h, p) => h + p.length * 22 + 8, 0) - 30;
  const visualY = wide ? 4 : textEnd + 28;

  return image(width, Math.ceil(Math.max(textEnd, visualY + visualHeight(visual, wide)) + 14), (pen) => {
    let body = pen.text(name, 0, 20, plain ? theme.ink : theme.link, TITLE);
    if (role) body += pen.text(role, 0, roleY, theme.muted, BODY);
    body += pen.lines(statement, 0, statementY, 26, theme.ink, STATEMENT);
    let y = pointsY;
    for (const point of points) {
      body += pen.lines(point, 0, y, 22, theme.muted, BODY);
      y += point.length * 22 + 8;
    }
    return body + drawVisual(pen, theme, visual, wide ? 490 : 0, visualY, wide);
  });
}

export type Project = { name: string; what: string; picture: Picture };

/** A smaller project: a picture, a name and a sentence. `gap` is the space to the next card. */
export function projectCard(theme: Theme, { name, what, picture }: Project, layout: Layout, gap = 0): string {
  const [width, pitch, cell, pad] = layout === "wide" ? [407, 15.7, 12.2, 4] : [356, 16.2, 12.8, 2];
  const lines = wrap(what, width - 11, BODY);
  return image(width + gap, 222, (pen) =>
    drawPicture(theme, picture, 0, 0, pitch, cell, pad) +
    pen.text(name, 0, 155, theme.link, { size: 17, weight: 650 }) +
    pen.lines(lines, 0, 180, 21, theme.muted, BODY));
}

/** A link that looks like one of GitHub's own buttons. */
export function button(theme: Theme, label: string, primary: boolean): string {
  const style = { size: 15, weight: 600 };
  const width = Math.round(measure(label, style) + 36);
  const [fill, edge, ink] = primary ? [theme.button, theme.button, "#ffffff"] : ["none", theme.line, theme.ink];
  return image(width, 38, (pen) =>
    `<rect x=".5" y=".5" width="${width - 1}" height="37" rx="6" fill="${fill}" stroke="${edge}"/>` +
    pen.text(label, 18, 24.4, ink, style));
}
