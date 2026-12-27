import { Pen, piece } from "./type.ts";

const round = (n: number) => Math.round(n * 100) / 100;

export function image(width: number, height: number, draw: (pen: Pen) => string, css = ""): string {
  const pen = new Pen();
  const body = draw(pen);
  const style = css && `<style>${css}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${style}${pen.defs}${body}</svg>\n`;
}

/** The one shape everything is built from: a day on the contribution graph. */
export function square(x: number, y: number, size: number, fill: string, extra = ""): string {
  return `<rect x="${round(x)}" y="${round(y)}" width="${size}" height="${size}" rx="${round(Math.min(size * 0.18, 8))}" fill="${fill}"${extra}/>`;
}

/** A chess piece with an outline, so it stands out on light and dark squares. */
export function man(type: string, color: "w" | "b", cx: number, cy: number, size: number): string {
  const [fill, edge, weight] = color === "w" ? ["#ffffff", "#1f2328", 0.07] : ["#1f2328", "#ffffff", 0.041];
  return `<path d="${piece(type, cx, cy, size)}" fill="${fill}" stroke="${edge}" stroke-width="${round(size * weight)}" paint-order="stroke" stroke-linejoin="round"/>`;
}
