// Design tokens — identical to the website so the video is unmistakably the same project.
import { loadFont as loadNewsreader } from "@remotion/google-fonts/Newsreader";
import { loadFont as loadPlexMono } from "@remotion/google-fonts/IBMPlexMono";

export const color = {
  paper: "#FBFBF8",
  ink: "#1C2025",
  slate: "#5C6670",
  closed: "#27496D",
  open: "#3E7C59",
  risk: "#A6432D",
  line: "#E3E2DC",
  card: "#FFFFFF",
};

const newsreader = loadNewsreader("normal", { weights: ["600", "700"] });
const plex = loadPlexMono("normal", { weights: ["400", "600"] });

export const font = {
  display: newsreader.fontFamily, // Newsreader — headlines
  mono: plex.fontFamily, // IBM Plex Mono — every figure
};

// Project URLs
export const REPO_URL = "github.com/dpereirapaz/open-vs-closed-llm-tco";
export const SITE_URL = "dpereirapaz.github.io/open-vs-closed-llm-tco";

export type Orientation = "landscape" | "portrait";
