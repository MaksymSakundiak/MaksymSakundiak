import { Pen } from "./type.ts";

const round = (n: number) => Math.round(n * 100) / 100;

export function image(width: number, height: number, draw: (pen: Pen) => string, css = ""): string {
  const pen = new Pen();
  const body = draw(pen);
  const style = css && `<style>${css}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${style}${pen.defs}${body}</svg>\n`;
}

/** The one shape everything is built from: a day on the contribution graph. */
export function square(x: number, y: number, size: number, fill: string, extra = ""): string {
  return `<rect x="${round(x)}" y="${round(y)}" width="${size}" height="${size}" rx="${round(size * 0.18)}" fill="${fill}"${extra}/>`;
}
