import { image, square } from "./svg.ts";
import type { Theme } from "./theme.ts";
import { measure, wrap } from "./type.ts";

const STATEMENT = { size: 18, weight: 450 };
const BODY = { size: 14.5, weight: 420 };

export type Lead = {
  name: string;
  what: string;
  details: string[];
  results: { count: number; claim: string; of: string; good: boolean }[];
};

/** A hundred squares, filled the way a contribution graph fills: down, then across. */
function hundred(count: number, x: number, y: number, pitch: number, cell: number, on: string, off: string): string {
  return Array.from({ length: 100 }, (_, i) =>
    square(x + Math.floor(i / 10) * pitch, y + (i % 10) * pitch, cell, i < count ? on : off)).join("");
}

/** The main project: what it does, and how well it does it. */
export function leadCard(theme: Theme, lead: Lead, layout: "wide" | "phone"): string {
  const wide = layout === "wide";
  const width = wide ? 846 : 356;
  const [pitch, cell] = wide ? [16, 13] : [15.7, 12.7];
  const chart = pitch * 9 + cell;
  const column = wide ? 414 : width;

  const what = wrap(lead.what, column, STATEMENT);
  const details = lead.details.map((d) => wrap(d, column, BODY));
  const detailsY = 59 + what.length * 26 + 7;
  const textEnd = detailsY + details.reduce((h, d) => h + d.length * 22 + 8, 0) - 30;
  const chartY = wide ? 4 : textEnd + 30;

  return image(width, Math.ceil(Math.max(textEnd, chartY + chart + 45) + 8), (pen) => {
    let body = pen.text(lead.name, 0, 20, theme.link, { size: 22, weight: 650 });
    body += pen.lines(what, 0, 59, 26, theme.ink, STATEMENT);
    let y = detailsY;
    for (const detail of details) {
      body += pen.lines(detail, 0, y, 22, theme.muted, BODY);
      y += detail.length * 22 + 8;
    }
    lead.results.forEach(({ count, claim, of, good }, i) => {
      const x = i === 1 ? width - chart : wide ? width - chart * 2 - 42 : 0;
      body += hundred(count, x, chartY, pitch, cell, good ? theme.green[2] : theme.wrong, theme.empty);
      body += pen.text(claim, x, chartY + chart + 25, theme.ink, { size: 14.5, weight: 620 });
      body += pen.text(of, x, chartY + chart + 45, theme.muted, BODY);
    });
    return body;
  });
}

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
};

export type Project = { name: string; what: string; picture: keyof typeof PICTURES };

/** A smaller project: a picture, a name and a sentence. `gap` is the space to the next card. */
export function smallCard(theme: Theme, { name, what, picture }: Project, gap: number): string {
  const rows = PICTURES[picture];
  if (rows.length !== 8 || rows.some((row) => row.length !== 18)) throw new Error(`${picture} is not 18 by 8`);
  const lines = wrap(what, 262, BODY);
  return image(267 + gap, 240, (pen) =>
    rows.map((row, r) => [...row].map((level, c) =>
      square(c * 15, r * 15, 11.5, level === "." ? theme.empty : theme.green[Number(level) - 1])).join("")).join("") +
    pen.text(name, 0, 147, theme.link, { size: 17, weight: 650 }) +
    pen.lines(lines, 0, 171, 21, theme.muted, BODY));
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
