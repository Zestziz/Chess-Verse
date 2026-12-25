import type { Chess } from "chess.js";
import type { GameOutcome } from "./game-types";

export function getGameStatus(game: Chess, resigned = false, botThinking = false): { outcome: GameOutcome; message: string } {
  if (resigned) return { outcome: "resigned", message: "You resigned. The bot wins." };
  if (game.isCheckmate()) return { outcome: "checkmate", message: `${game.turn() === "w" ? "Bot" : "You"} win by checkmate.` };
  if (game.isStalemate()) return { outcome: "draw", message: "Draw by stalemate." };
  if (game.isDraw()) return { outcome: "draw", message: "The game is a draw." };
  if (game.isCheck()) return { outcome: "playing", message: `${game.turn() === "w" ? "Your" : "Bot's"} king is in check.` };
  if (game.turn() === "w") return { outcome: "playing", message: "Your move" };
  return { outcome: "playing", message: botThinking ? "Bot is thinking…" : "Snowman to move" };
}
