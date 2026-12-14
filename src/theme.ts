import { Platform } from "react-native";


export const PALETTE = {
  sky: "#4c8bf5",
  skyHaze: "#8ec2ff",
  sun: "#fff1a8",
  cloud: "#f2f7ff",
  mountain: "#2f6f52",
  hill: "#3f9461",
  grass: "#61c453",
  grassDark: "#3f9435",
  dirt: "#b56b3c",
  dirtDark: "#7d4624",
  brick: "#d2703f",
  brickDark: "#8a4523",
  brickLight: "#ef9964",
  plank: "#c68a4a",
  plankDark: "#8a5c2c",
  pipe: "#42c452",
  pipeDark: "#268f32",
  pipeLight: "#8ce896",
  spike: "#e2e8f0",
  spikeDark: "#94a3b8",
  gold: "#ffd34d",
  skin: "#f6c9a0",
  hair: "#4b2e1a",
  shirt: "#ef4d3d",
  shirtDark: "#c22f25",
  pants: "#2f5fd0",
  pantsDark: "#1e3f96",
  shoe: "#3a2a1c",
  panel: "#0d1424",
  panelBorder: "#2a3a5c",
  text: "#f8fafc",
  textMuted: "#94a3b8",
} as const;

/**
 * Colours of the handheld shell around the screen. Kept apart from the game
 * palette so the plastic body can stay neutral while the world is colourful.
 */
export const SHELL = {
  
  backdrop: "#05080f",
  
  body: "#101a2e",
  bodyEdge: "#26324d",
  
  screenFrame: "#03060d",
  screenEdge: "#1c2740",
  caption: "#6b7a99",
  
  pad: "#1b2740",
  padTop: "#2c3d5e",
  padEdge: "#070c17",
  padPressed: "rgba(148, 197, 255, 0.22)",
  
  faceEdge: "#080d18",
  faceShadow: "#04070e",
  
  ledOn: "#5df28c",
  ledError: "#ff6b5e",
  ledClear: "#ffd34d",
  brand: "#dbe4f7",
  brandMuted: "#7d8bab",
} as const;


export const RETRO_FONT = Platform.select({
  ios: "Courier New",
  android: "monospace",
  default: "monospace",
});
