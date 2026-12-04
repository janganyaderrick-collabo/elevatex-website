// Minimal types for opentype.js (the package ships without them). Only what the hero uses:
// parsing a font file and reading the outlines of a word, one path per letter.
declare module "opentype.js" {
  export type PathCommand = { type: string; x: number; y: number; x1: number; y1: number; x2: number; y2: number };
  export type Path = { commands: PathCommand[] };
  export type Font = { getPaths(text: string, x: number, y: number, fontSize: number): Path[] };
  export function parse(buffer: ArrayBuffer): Font;
}
