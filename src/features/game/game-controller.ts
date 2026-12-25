import { Chess } from "chess.js";
import { chooseBeginnerMove } from "@/engines/bot/beginner-bot";

export function createGame() {
  return new Chess();
}

export function playBotTurn(game: Chess) {
  if (game.isGameOver() || game.turn() !== "b") return null;
  const move = chooseBeginnerMove(game);
  return move ? game.move({ from: move.from, to: move.to, promotion: "q" }) : null;
}
