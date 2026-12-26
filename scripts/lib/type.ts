import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

/**
 * Text is drawn as outlines, because images on GitHub can't load web fonts.
 * Mona Sans is GitHub's own open-source typeface.
 */
const open = (path: string): any =>
  fontkit.openSync(fileURLToPath(new URL(`../../node_modules/${path}`, import.meta.url)));

const mona = open("@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2");
const symbols = open("@fontsource/noto-sans-symbols-2/files/noto-sans-symbols-2-symbols-400-normal.woff2");

export type Style = { size: number; weight?: number; width?: number; tracking?: number };

export const CAP_HEIGHT: number = mona.capHeight / mona.unitsPerEm;

const cuts = new Map<string, any>();

function cut({ weight = 400, width = 100 }: Style) {
  const key = `${weight}/${width}`;
  if (!cuts.has(key)) cuts.set(key, mona.getVariation({ wght: weight, wdth: width }));
  return cuts.get(key);
}

function layout(content: string, style: Style) {
  const font = cut(style);
  const scale = style.size / font.unitsPerEm;
  const { glyphs, positions } = font.layout(content, { liga: false });
  let x = 0;
  const placed = glyphs.map((glyph: any, i: number) => {
    const at = x + positions[i].xOffset * scale;
    x += positions[i].xAdvance * scale + (style.tracking ?? 0) * style.size;
    return { glyph, at };
  });
  return { placed, scale, width: x - (style.tracking ?? 0) * style.size };
}

export const measure = (content: string, style: Style): number => layout(content, style).width;

/** Breaks text into lines no wider than `max`. */
export function wrap(content: string, max: number, style: Style): string[] {
  const lines = [""];
  for (const word of content.split(" ")) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (measure(longer, style) > max) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

/** Writes text, storing each letter once per image so the files stay small. */
export class Pen {
  #letters = new Map<string, string>();

  text(content: string, x: number, y: number, fill: string, style: Style): string {
    const { placed, scale } = layout(content, style);
    const uses = placed
      .filter(({ glyph }: any) => glyph.path.commands.length > 0)
      .map(({ glyph, at }: any) => {
        const key = `${style.size}/${style.weight}/${style.width}/${glyph.id}`;
        if (!this.#letters.has(key)) {
          const id = `g${this.#letters.size}`;
          this.#letters.set(key, `<path id="${id}" d="${pathData(glyph.path, 0, 0, scale)}"/>`);
        }
        const id = [...this.#letters.keys()].indexOf(key);
        return `<use href="#g${id}" x="${round(x + at)}" y="${round(y)}"/>`;
      });
    return `<g fill="${fill}">${uses.join("")}</g>`;
  }

  /** Several lines, with the first baseline at y. */
  lines(content: string[], x: number, y: number, leading: number, fill: string, style: Style): string {
    return content.map((l, i) => this.text(l, x, y + i * leading, fill, style)).join("");
  }

  get defs(): string {
    return this.#letters.size ? `<defs>${[...this.#letters.values()].join("")}</defs>` : "";
  }
}

const PIECES: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

/** The outline of a chess piece, centred on (cx, cy). */
export function piece(letter: string, cx: number, cy: number, size: number): string {
  const glyph = symbols.glyphForCodePoint(PIECES[letter.toLowerCase()].codePointAt(0));
  const scale = size / symbols.unitsPerEm;
  const { minX, maxX, minY, maxY } = glyph.bbox;
  return pathData(glyph.path, cx - ((minX + maxX) / 2) * scale, cy + ((minY + maxY) / 2) * scale, scale);
}

const round = (n: number) => Math.round(n * 100) / 100;
const OPS: Record<string, string> = { moveTo: "m", lineTo: "l", quadraticCurveTo: "q", bezierCurveTo: "c" };

/** Font outlines point up and SVG points down, so y is flipped here. */
function pathData(path: any, x0: number, y0: number, scale: number): string {
  let d = "";
  let [x, y, startX, startY] = [0, 0, 0, 0];
  for (const { command, args } of path.commands) {
    if (command === "closePath") {
      d += "z";
      [x, y] = [startX, startY];
      continue;
    }
    const points = args.map((n: number, i: number) => round(i % 2 ? y0 - n * scale : x0 + n * scale));
    d += OPS[command] + points
      .map((n: number, i: number) => String(round(n - (i % 2 ? y : x))).replace(/^(-?)0\./, "$1."))
      .join(" ")
      .replaceAll(" -", "-");
    [x, y] = points.slice(-2);
    if (command === "moveTo") [startX, startY] = [x, y];
  }
  return d;
}
