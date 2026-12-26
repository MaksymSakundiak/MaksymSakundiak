/**
 * Puts today's Lichess puzzle on my profile. GitHub Actions runs this once a day.
 * Pass a saved API response to try it offline: node scripts/puzzle.ts puzzle.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import type { Square } from "chess.js";
import { image, square } from "./lib/svg.ts";
import { themes } from "./lib/theme.ts";
import type { Theme } from "./lib/theme.ts";
import { measure, piece } from "./lib/type.ts";

type Puzzle = { id: string; fen: string; solution: string[]; themes: string[]; lastMove?: string };

const root = new URL("../", import.meta.url);

async function today(): Promise<Puzzle> {
  const saved = process.argv[2];
  if (saved) return JSON.parse(readFileSync(saved, "utf8")).puzzle;
  const response = await fetch("https://lichess.org/api/puzzle/daily", {
    headers: { "User-Agent": "github.com/MaksymSakundiak" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Lichess answered ${response.status}`);
  return (await response.json()).puzzle;
}

/** Plays the solution out, so an illegal move stops the update instead of reaching the page. */
function writeOut({ fen, solution }: Puzzle): string {
  const game = new Chess(fen);
  let move = 1;
  return solution.map((uci, i) => {
    const white = game.turn() === "w";
    const { san } = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    if (white) return `${move}. ${san}`;
    return i === 0 ? `${move++}... ${san}` : (move++, san);
  }).join(" ");
}

/** The board, seen from the side that has to find the move, with the last move marked. */
function draw(theme: Theme, game: Chess, lastMove = ""): string {
  const [pitch, cell, margin] = [35.5, 32, 15];
  const flip = game.turn() === "b";
  const label = { size: 10.5, weight: 500 };
  return image(296, 310, (pen) => {
    let squares = "";
    let pieces = "";
    for (let i = 0; i < 64; i++) {
      const [row, col] = [Math.floor(i / 8), i % 8];
      const [x, y] = [margin + col * pitch, row * pitch];
      const file = "abcdefgh"[flip ? 7 - col : col];
      const rank = String(flip ? row + 1 : 8 - row);
      const moved = [lastMove.slice(0, 2), lastMove.slice(2, 4)].includes(file + rank);
      squares += square(x, y, cell, (moved ? theme.lastMove : theme.puzzle)[(row + col) % 2]);
      if (col === 0) squares += pen.text(rank, 0, y + cell / 2 + 3.8, theme.muted, label);
      if (row === 7) squares += pen.text(file, x + (cell - measure(file, label)) / 2, 294, theme.muted, label);
      const man = game.get(`${file}${rank}` as Square);
      if (!man) continue;
      const [fill, edge, width] = man.color === "w" ? ["#ffffff", "#1f2328", 2.4] : ["#1f2328", "#ffffff", 1.4];
      pieces += `<path d="${piece(man.type, x + cell / 2, y + cell / 2, 34)}" fill="${fill}" stroke="${edge}" stroke-width="${width}"/>`;
    }
    return `${squares}<g paint-order="stroke" stroke-linejoin="round">${pieces}</g>`;
  });
}

const COUNT = ["", "one", "two", "three", "four", "five"];

function task(game: Chess, { themes }: Puzzle): string {
  const side = game.turn() === "w" ? "White" : "Black";
  const mate = Number(themes.find((t) => /^mateIn\d$/.test(t))?.at(-1));
  return COUNT[mate] ? `${side} to play and mate in ${COUNT[mate]}.` : `${side} to play. Find the best move.`;
}

const puzzle = await today();
if (!/^\w+$/.test(puzzle.id)) throw new Error("Unexpected puzzle id");
const game = new Chess(puzzle.fen);
const solution = writeOut(puzzle);
const question = task(game, puzzle);

for (const theme of themes) {
  writeFileSync(new URL(`assets/puzzle-${theme.name}.svg`, root), draw(theme, game, puzzle.lastMove));
}

const [start, end] = ["<!-- puzzle -->", "<!-- /puzzle -->"];
const readme = readFileSync(new URL("README.md", root), "utf8");
const [before, rest] = readme.split(start);
const after = rest?.split(end)[1];
if (after === undefined) throw new Error("README.md is missing the puzzle markers");
const block = `
**${question}**

<details>
<summary>Show the solution</summary>
<br>

\`${solution}\`
</details>
`;
const updated = (before + start + block + end + after)
  .replace(/lichess\.org\/training\/\w+/g, `lichess.org/training/${puzzle.id}`);
writeFileSync(new URL("README.md", root), updated);
console.log(`${puzzle.id}: ${question} ${solution}`);
