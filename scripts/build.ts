/**
 * Draws every image on my profile except the daily puzzle.
 * Change the words below, then run: npm run build
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { phoneBanner, wideBanner } from "./lib/banner.ts";
import type { Words } from "./lib/banner.ts";
import { pathCard, skillsCard } from "./lib/boards.ts";
import type { Skill, Year } from "./lib/boards.ts";
import { button, featureCard, projectCard } from "./lib/projects.ts";
import type { Feature, Project } from "./lib/projects.ts";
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

const FEATURES: Record<string, Feature> = {
  chessnode: {
    name: "ChessNode",
    plain: true,
    role: "Software development contributor, June 2024 to now",
    what: "I help build and maintain an online chess platform with more than 89,000 players.",
    details: [
      "Built the digital wallet and rewards calculator in TypeScript, and connected the game to MetaMask and Trust Wallet.",
      "Tracked down and fixed bugs in premoves, pawn promotion and the game clock.",
    ],
    visual: { kind: "count", count: 89, claim: "89,000+ players", of: "One square for every 1,000" },
  },
  "dazzling-clean": {
    name: "Dazzling Clean",
    role: "Web developer, 2025 to now",
    what: "I designed, built and maintain the website of a cleaning company in Mississauga.",
    details: [
      "Customers choose a service and a date, and the booking goes straight to the business.",
      "I work directly with the owner, from gathering requirements to deployment and support.",
    ],
    visual: { kind: "picture", picture: "house" },
  },
  quickhands: {
    name: "QuickHands",
    role: "Web developer",
    what: "I designed and built the website of a handyman business connected to Dazzling Clean.",
    details: [
      "Built with Next.js and TypeScript, with 23 service pages across five categories.",
      "Visitors compare services and starting prices, then ask for a free quote.",
    ],
    visual: { kind: "picture", picture: "hammer" },
  },
  "anti-cheat": {
    name: "chess-anti-cheat",
    what: "Spots engine use on Lichess from how long a player thinks and how good each move is.",
    details: [
      "A TensorFlow model, tested on 505 players it had never seen. Average AUC of 0.88 across three splits.",
      "I also found and fixed a data leak: flagged players’ games are analysed more often, which gave the answer away.",
    ],
    visual: {
      kind: "results",
      results: [
        { count: 67, claim: "Catches 67 of 100", of: "cheaters", good: true },
        { count: 9, claim: "Wrongly flags 9 of 100", of: "honest players", good: false },
      ],
    },
  },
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
};

const SKILLS: Skill[] = [
  { piece: "r", name: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java", "Racket", "C (learning now)"] },
  { piece: "n", name: "Web", items: ["React", "Next.js", "Node.js", "FastAPI", "REST APIs"] },
  { piece: "q", name: "Machine learning", items: ["TensorFlow", "PyTorch", "Model evaluation"] },
  { piece: "b", name: "Data and cloud", items: ["PostgreSQL, MySQL", "MongoDB", "AWS, Google Cloud", "Docker", "Git, GitHub"] },
];

/** The last year is where the pawn promotes, and the one before it is now. */
const YEARS: Year[] = [
  { year: "2021", events: "Helped run a chess tournament as assistant arbiter" },
  { year: "2022", events: "Won the Ternopil Oblast under-18 chess title" },
  { year: "2023", events: "First of three years on the honour roll" },
  { year: "2024", events: "Joined ChessNode. Volunteered at the FIDE Candidates" },
  { year: "2025", events: "Launched Dazzling Clean. Reached a 2107 rating" },
  { year: "2026", events: "Started at Waterloo with a President’s Scholarship" },
  { year: "2027", events: "Summer internship, maybe with you?" },
];

checkTour();
const assets = new URL("../assets/", import.meta.url);
mkdirSync(assets, { recursive: true });

for (const theme of themes) {
  const save = (name: string, svg: string) => writeFileSync(new URL(`${name}-${theme.name}.svg`, assets), svg);
  save("banner", wideBanner(theme, BANNER));
  save("banner-phone", phoneBanner(theme, BANNER));
  for (const [name, feature] of Object.entries(FEATURES)) {
    save(name, featureCard(theme, feature, "wide"));
    save(`${name}-phone`, featureCard(theme, feature, "phone"));
  }
  Object.entries(PROJECTS).forEach(([name, project], i, all) => {
    save(name, projectCard(theme, project, "wide", i < all.length - 1 ? 31 : 0));
    save(`${name}-phone`, projectCard(theme, project, "phone"));
  });
  save("skills", skillsCard(theme, SKILLS, "wide"));
  save("skills-phone", skillsCard(theme, SKILLS, "phone"));
  save("path", pathCard(theme, YEARS, "wide"));
  save("path-phone", pathCard(theme, YEARS, "phone"));
  save("email", button(theme, "Email me", true));
  save("linkedin", button(theme, "LinkedIn", false));
}
console.log("Drew the profile images.");
