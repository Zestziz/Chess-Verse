import type { Chess, Move } from "chess.js";

/** Keeps the bot intentionally simple: prefer captures, with a random legal fallback. */
export function chooseBeginnerMove(game: Chess): Move | null {
  const moves = game.moves({ verbose: true });
  if (!moves.length) return null;
  const captures = moves.filter((move) => move.isCapture());
  const pool = captures.length && Math.random() < 0.65 ? captures : moves;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}
