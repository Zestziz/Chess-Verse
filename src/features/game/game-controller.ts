import { Chess, type Square } from "chess.js";
import { chooseBeginnerMove } from "@/engines/bot/beginner-bot";

export function createGame() {
  return new Chess();
}

function cloneGameWithHistory(game: Chess) {
  const copy = createGame();
  for (const move of game.history({ verbose: true })) {
    copy.move({ from: move.from, to: move.to, promotion: move.promotion });
  }
  return copy;
}

export function playPlayerMove(game: Chess, from: Square, to: Square, promotion = "q") {
  if (game.isGameOver() || game.turn() !== "w") return null;

  // FEN preserves the board but discards the move stack. Keep that stack so
  // multi-turn history and undo/redo remain intact after every player move.
  const nextGame = cloneGameWithHistory(game);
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
