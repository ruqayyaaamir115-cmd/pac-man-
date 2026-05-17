export const TILE_SIZE = 20;

export const MAP = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W............WW............W",
  "W.WWWW.WWWWW.WW.WWWWW.WWWW.W",
  "W*WWWW.WWWWW.WW.WWWWW.WWWW*W",
  "W.WWWW.WWWWW.WW.WWWWW.WWWW.W",
  "W..........................W",
  "W.WWWW.WW.WWWWWWWW.WW.WWWW.W",
  "W.WWWW.WW.WWWWWWWW.WW.WWWW.W",
  "W......WW....WW....WW......W",
  "WWWWWW.WWWWW WW WWWWW.WWWWWW",
  "     W.WWWWW WW WWWWW.W     ",
  "     W.WW          WW.W     ",
  "     W.WW WWW--WWW WW.W     ",
  "WWWWWW.WW W      W WW.WWWWWW",
  "...... .. W      W .. ......",
  "WWWWWW.WW W      W WW.WWWWWW",
  "     W.WW WWWWWWWW WW.W     ",
  "     W.WW          WW.W     ",
  "     W.WW WWWWWWWW WW.W     ",
  "WWWWWW.WW WWWWWWWW WW.WWWWWW",
  "W............WW............W",
  "W.WWWW.WWWWW.WW.WWWWW.WWWW.W",
  "W.WWWW.WWWWW.WW.WWWWW.WWWW.W",
  "W*..WW................WW..*W",
  "WWW.WW.WW.WWWWWWWW.WW.WW.WWW",
  "WWW.WW.WW.WWWWWWWW.WW.WW.WWW",
  "W......WW....WW....WW......W",
  "W.WWWWWWWWWW.WW.WWWWWWWWWW.W",
  "W.WWWWWWWWWW.WW.WWWWWWWWWW.W",
  "W..........................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

export const COLORS = {
  WALL: "#2563EB", // Geometric Blue
  PELLETS: "#FFF",
  PACMAN: "#FACC15", // Geometric Yellow
  GHOSTS: ["#EF4444", "#F97316", "#06B6D4", "#EC4899"],
  BACKGROUND: "#000", 
  POWER_PELLET: "#FFF"
};

export enum Direction {
  NONE = 0,
  UP = 1,
  DOWN = 2,
  LEFT = 3,
  RIGHT = 4
}

export type Point = {
  x: number;
  y: number;
};
