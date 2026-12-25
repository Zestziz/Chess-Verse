import { Chess, type Square } from "chess.js";
import { chooseBeginnerMove } from "@/engines/bot/beginner-bot";

export function createGame() {
  return new Chess();
}

export function playPlayerMove(game: Chess, from: Square, to: Square, promotion = "q") {
  if (game.isGameOver() || game.turn() !== "w") return null;

  const nextGame = new Chess(game.fen());
  try {
    const move = nextGame.move({ from, to, promotion });
    return { game: nextGame, move };
  } catch {
    return null;
  }
}

export function playBotTurn(game: Chess) {
  if (game.isGameOver() || game.turn() !== "b") return null;
  const move = chooseBeginnerMove(game);
  return move ? game.move({ from: move.from, to: move.to, promotion: "q" }) : null;
}
