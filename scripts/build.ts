/**
 * Draws every image on my profile except the daily puzzle.
 * Change the words below, then run: npm run build
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { phoneBanner, wideBanner } from "./lib/banner.ts";
import type { Words } from "./lib/banner.ts";
import { button, leadCard, smallCard } from "./lib/projects.ts";
import type { Lead, Project } from "./lib/projects.ts";
import { themes } from "./lib/theme.ts";
import { checkTour } from "./lib/tour.ts";

const BANNER: Words = {
  first: "Maksym",
  last: "Sakundiak",
  about: [
    "Computer science at the University of Waterloo.",
    "I build web apps and machine learning models.",
  ],
};

const LEAD: Lead = {
  name: "chess-anti-cheat",
  what: "Spots engine use on Lichess from how long a player thinks and how good each move is.",
  details: [
    "A TensorFlow model, tested on 505 players it had never seen. Average AUC of 0.88 across three splits.",
    "I also found and fixed a data leak: flagged players’ games are analysed more often, which gave the answer away.",
  ],
  results: [
    { count: 67, claim: "Catches 67 of 100", of: "cheaters", good: true },
    { count: 9, claim: "Wrongly flags 9 of 100", of: "honest players", good: false },
  ],
};

const PROJECTS: Record<string, Project> = {
  cs50: {
    name: "CS50 Notes",
    what: "My C notes as an interactive TypeScript site, with examples you can edit and run.",
    picture: "steps",
  },
  verification: {
    name: "Chess-Verification",
    what: "A React app that proves a Lichess account is yours, with OAuth 2.0 and PKCE. Built for ChessNode.",
    picture: "verified",
  },
  "dazzling-clean": {
    name: "Dazzling Clean",
    what: "The live website and booking form for a cleaning company in Mississauga.",
    picture: "house",
  },
};

checkTour();
const assets = new URL("../assets/", import.meta.url);
mkdirSync(assets, { recursive: true });

for (const theme of themes) {
  const save = (name: string, svg: string) => writeFileSync(new URL(`${name}-${theme.name}.svg`, assets), svg);
  save("banner", wideBanner(theme, BANNER));
  save("banner-phone", phoneBanner(theme, BANNER));
  save("anti-cheat", leadCard(theme, LEAD, "wide"));
  save("anti-cheat-phone", leadCard(theme, LEAD, "phone"));
  Object.entries(PROJECTS).forEach(([name, project], i, all) => {
    save(name, smallCard(theme, project, i < all.length - 1 ? 22 : 0));
  });
  save("email", button(theme, "Email me", true));
  save("linkedin", button(theme, "LinkedIn", false));
}
console.log("Drew the profile images.");
