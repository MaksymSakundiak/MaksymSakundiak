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
    button: "#238636",
  },
];

/** The classic beige and brown board, the same in both themes. */
export const BOARD = {
  light: "#f0d9b5",
  dark: "#b58863",
  onLight: "#7a4f2b",
  onDark: "#2e1a0b",
  /** The squares of the last move. */
  moved: { light: "#ced26b", dark: "#aaa23a" },
};
