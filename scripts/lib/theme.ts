/** GitHub's own light and dark colours, so the images sit naturally on the page. */
export type Theme = {
  name: "light" | "dark";
  ink: string;
  muted: string;
  link: string;
  line: string;
  /** The contribution graph: an empty day, then four levels of green. */
  empty: string;
  green: [string, string, string, string];
  wrong: string;
  /** Chessboard squares, and the ink that sits on each. */
  board: { light: string; dark: string; onLight: string; onDark: string };
  /** The puzzle board needs lighter squares, so black pieces stand out. */
  puzzle: [light: string, dark: string];
  lastMove: [light: string, dark: string];
  button: string;
};

export const themes: Theme[] = [
  {
    name: "light",
    ink: "#1f2328",
    muted: "#59636e",
    link: "#0969da",
    line: "#d1d9e0",
    empty: "#eff2f5",
    green: ["#aceebb", "#4ac26b", "#2da44e", "#116329"],
    wrong: "#d1242f",
    board: { light: "#aceebb", dark: "#116329", onLight: "#116329", onDark: "#aceebb" },
    puzzle: ["#aceebb", "#4ac26b"],
    lastMove: ["#e3e98b", "#c3cc4a"],
    button: "#1f883d",
  },
  {
    name: "dark",
    ink: "#f0f6fc",
    muted: "#9198a1",
    link: "#4493f8",
    line: "#3d444d",
    empty: "#151b23",
    green: ["#033a16", "#196c2e", "#2ea043", "#56d364"],
    wrong: "#f85149",
    board: { light: "#2ea043", dark: "#033a16", onLight: "#ffffff", onDark: "#56d364" },
    puzzle: ["#96dba8", "#2ea043"],
    lastMove: ["#d3d977", "#a3ab35"],
    button: "#238636",
  },
];
