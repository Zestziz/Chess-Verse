"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, type Move, type PieceSymbol, type Square } from "chess.js";
import { Bot, CircleHelp, Flag, Redo2, RotateCcw, Snowflake, Sparkles, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createGame, playBotTurn, playPlayerMove } from "@/features/game/game-controller";
import { getGameStatus } from "@/features/game/game-status";

const files = "abcdefgh";
const pieceNames: Record<PieceSymbol, string> = { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" };
const pieceImages: Record<string, string> = {
  wp: "/assets/pieces/white-pieces/white-pawn.png", wn: "/assets/pieces/white-pieces/white-knight.png", wb: "/assets/pieces/white-pieces/white-bishop.png", wr: "/assets/pieces/white-pieces/white-rook.png", wq: "/assets/pieces/white-pieces/white-queen.png", wk: "/assets/pieces/white-pieces/white-king.png",
  bp: "/assets/pieces/black-pieces/black-pawn.png", bn: "/assets/pieces/black-pieces/black-knight.png", bb: "/assets/pieces/black-pieces/black-bishop.png", br: "/assets/pieces/black-pieces/black-rook.png", bq: "/assets/pieces/black-pieces/black-queen.png", bk: "/assets/pieces/black-pieces/black-king.png",
};

function cloneGameWithHistory(game: Chess) {
  const copy = createGame();
  for (const move of game.history({ verbose: true })) {
    copy.move({ from: move.from, to: move.to, promotion: move.promotion });
  }
  return copy;
}

export function Game() {
  const [game, setGame] = useState<Chess>(() => createGame());
  const botTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<[Square, Square] | null>(null);
  const [resigned, setResigned] = useState(false);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [redoMoves, setRedoMoves] = useState<Move[]>([]);
  const [botThinking, setBotThinking] = useState(false);
  const status = getGameStatus(game, resigned, botThinking);
  const reset = useCallback(() => {
    if (botTimer.current) clearTimeout(botTimer.current);
    botTimer.current = null;
    setBotThinking(false);
    setGame(createGame());
    setSelected(null); setLastMove(null); setResigned(false); setPromotion(null);
    setRedoMoves([]);
  }, []);

  useEffect(() => () => { if (botTimer.current) clearTimeout(botTimer.current); }, []);

  useEffect(() => {
    if (!showHowToPlay) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowHowToPlay(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showHowToPlay]);

  const scheduleBotTurn = useCallback((position: Chess) => {
    if (position.isGameOver() || position.turn() !== "b") return;
    if (botTimer.current) clearTimeout(botTimer.current);
    setBotThinking(true);
    botTimer.current = setTimeout(() => {
      botTimer.current = null;
      try {
        const botGame = cloneGameWithHistory(position);
        const botMove = playBotTurn(botGame);
        if (botMove) {
          setGame(botGame);
          setLastMove([botMove.from, botMove.to]);
        }
      } finally {
        setBotThinking(false);
      }
    }, 650);
  }, []);

  const makeMove = useCallback((from: Square, to: Square, promoteTo = "q") => {
    const result = playPlayerMove(game, from, to, promoteTo);
    if (!result) return false;

    const { game: nextGame, move } = result;
    setGame(nextGame);
    setLastMove([move.from, move.to]); setSelected(null); setPromotion(null);
    setRedoMoves([]);
    scheduleBotTurn(nextGame);
    return true;
  }, [game, scheduleBotTurn]);

  const undoTurn = () => {
    const moves = game.history({ verbose: true });
    if (moves.length === 0) return;
    if (botTimer.current) clearTimeout(botTimer.current);
    botTimer.current = null;
    setBotThinking(false);
    const plies = game.turn() === "b" ? 1 : Math.min(2, moves.length);
    const removed = moves.slice(-plies);
    const remainingMoves = moves.slice(0, -plies);
    // A FEN stores the board position, but not the move stack required by undo().
    // Rebuild the previous game by replaying the moves that should remain.
    const previous = createGame();
    for (const move of remainingMoves) {
      previous.move({ from: move.from, to: move.to, promotion: move.promotion });
    }
    const remaining = previous.history({ verbose: true });
    const last = remaining.at(-1);
    setGame(previous);
    setRedoMoves((future) => [...removed, ...future]);
    setLastMove(last ? [last.from, last.to] : null);
    setSelected(null); setPromotion(null); setResigned(false);
  };

  const redoTurn = () => {
    if (redoMoves.length === 0) return;
    if (botTimer.current) clearTimeout(botTimer.current);
    const future = [...redoMoves];
    const position = cloneGameWithHistory(game);
    const applied: Move[] = [];
    const first = future.shift();
    if (!first) return;
    position.move({ from: first.from, to: first.to, promotion: first.promotion });
    applied.push(first);
    if (position.turn() === "b" && future[0]?.color === "b") {
      const botReply = future.shift();
      if (botReply) {
        position.move({ from: botReply.from, to: botReply.to, promotion: botReply.promotion });
        applied.push(botReply);
      }
    }
    const last = applied.at(-1);
    setGame(position);
    setRedoMoves(future);
    setLastMove(last ? [last.from, last.to] : null);
    setSelected(null); setPromotion(null); setResigned(false);
    scheduleBotTurn(position);
  };

  const chooseSquare = (square: Square) => {
    if (resigned || game.isGameOver() || game.turn() !== "w") return;
    const piece = game.get(square);
    if (selected) {
      const moves = game.moves({ square: selected, verbose: true });
      const candidate = moves.find((move) => move.to === square);
      if (candidate?.promotion) { setPromotion({ from: selected, to: square }); return; }
      if (candidate && makeMove(selected, square)) return;
    }
    if (piece?.color === "w") setSelected(square);
    else setSelected(null);
  };

  const onDrop = (event: React.DragEvent<HTMLButtonElement>, target: Square) => {
    event.preventDefault();
    const from = event.dataTransfer.getData("text/square") as Square;
    if (!from || game.turn() !== "w" || resigned) return;
    if (game.moves({ square: from, verbose: true }).some((move) => move.to === target)) {
      const promoting = game.moves({ square: from, verbose: true }).some((move) => move.to === target && move.promotion);
      if (promoting) setPromotion({ from, to: target }); else makeMove(from, target);
    }
  };

  const rows = game.board();
  const legalTargets = selected ? new Set(game.moves({ square: selected, verbose: true }).map((move) => move.to)) : new Set<Square>();
  const history = game.history();
  const checkedKing = game.isCheck()
    ? rows.flatMap((row, rowIndex) => row.map((piece, colIndex) => piece?.type === "k" && piece.color === game.turn() ? `${files[colIndex]}${8 - rowIndex}` as Square : null)).find((square) => square !== null) ?? null
    : null;

  return <main className="winter-scene min-h-screen px-4 py-5 sm:px-8 sm:py-8">
    <div className="winter-snow" aria-hidden="true" />
    <div className="winter-content mx-auto max-w-6xl">
      <header className="mb-7 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3"><Image src="/assets/branding/chessverse-christmas-edition.png" alt="ChessVerse Christmas Edition" width={370} height={100} priority className="h-12 w-auto object-contain sm:h-16" /><span className="hidden rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100 sm:inline-flex"><Sparkles size={14} />&nbsp; Winter match</span></div>
        <Button variant="ghost" aria-label="How to play" title="Click to open the chess guide" onClick={() => setShowHowToPlay(true)}><CircleHelp size={20} /><span className="hidden sm:inline">How to play</span></Button>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,680px)_320px] lg:justify-center">
        <section className="min-w-0">
          <div className="winter-card mb-3 flex items-center justify-between rounded-2xl border border-white/10 p-3 sm:p-4">
            <div className="flex items-center gap-3"><Image src="/assets/avatars/snowman.png" alt="Snowman chess bot" width={48} height={48} className="h-11 w-11 rounded-full border border-white/10 object-cover" /><div><p className="font-semibold">Snowman</p><p className="text-xs text-white/50">Beginner bot</p></div></div>
            <div className="text-right"><p className="text-xs uppercase tracking-[.18em] text-white/40">ChessVerse</p><p className="text-sm font-semibold text-amber-200">{status.message}</p>{history.length > 0 && <p className="mt-1 text-xs text-white/55">Last move · {history.length % 2 === 0 ? "Snowman" : "You"}: {history[history.length - 1]}</p>}</div>
          </div>
          <div className="winter-board-wrap">
          {game.isCheckmate() ? <div className="board-alert board-alert--mate" role="status">CHECKMATE</div> : game.isCheck() && <div className="board-alert" role="status">CHECK · {game.turn() === "w" ? "Your king" : "Snowman king"}</div>}
          <div className="winter-board">
            <div className="winter-board__squares">
              {rows.flatMap((row, rowIndex) => row.map((piece, colIndex) => {
                const square = `${files[colIndex]}${8 - rowIndex}` as Square;
                const isSelected = selected === square;
                const isLast = lastMove?.includes(square);
                const canMove = legalTargets.has(square);
                const isCheckedKing = checkedKing === square;
                return <button key={square} type="button" aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}${isCheckedKing ? ", in check" : ""}`} onClick={() => chooseSquare(square)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => onDrop(event, square)} className={`board-square ${isLast ? "board-square--last" : ""} ${isSelected ? "board-square--selected" : ""} ${isCheckedKing ? "board-square--in-check" : ""}`}>
                  {piece && <Image key={`${square}-${piece.color}${piece.type}`} draggable={piece.color === "w" && !game.isGameOver() && !resigned} onDragStart={(event) => { event.dataTransfer.setData("text/square", square); setSelected(square); }} src={pieceImages[`${piece.color}${piece.type}`]} alt={`${piece.color === "w" ? "White" : "Black"} ${piece.type}`} width={96} height={96} className="board-piece relative z-[1] h-[92%] w-[92%] select-none object-contain drop-shadow-md" />}
                  {canMove && <span className={`board-move-target ${piece ? "board-move-target--capture" : ""}`} />}
                </button>;
              }))}
            </div>
          </div>
          </div>
          <div className="winter-card mt-3 flex items-center justify-between rounded-2xl border border-white/10 p-3 sm:p-4">
            <div className="flex items-center gap-3"><Image src="/assets/avatars/santa.png" alt="You" width={48} height={48} className="h-11 w-11 rounded-full border border-white/10 object-cover" /><div><p className="font-semibold">You</p><p className="text-xs text-white/50">Playing as White</p></div></div>
            <span className="flex items-center gap-1.5 text-xs text-white/50"><Snowflake size={14} />{game.isCheck() ? "Check!" : `${Math.ceil(history.length / 2)} moves`}</span>
          </div>
        </section>

        <aside className="winter-card rounded-2xl border border-white/10 p-5 shadow-xl shadow-black/10">
          <div className="mb-5 flex items-center justify-between"><div><p className="text-xs uppercase tracking-[.2em] text-emerald-200/60">Single player</p><h1 className="mt-1 text-xl font-semibold">Christmas Chess</h1></div><Bot className="text-emerald-200/70" /></div>
          <div className="mb-5"><div className="flex gap-2"><Button onClick={reset} className="flex-1"><Sparkles size={16} />New game</Button><Button variant="outline" onClick={reset} title="Restart match" aria-label="Restart match"><RotateCcw size={16} /></Button></div><div className="mt-2 grid grid-cols-2 gap-2"><Button variant="outline" onClick={undoTurn} disabled={history.length === 0} title="Undo last turn"><Undo2 size={15} />Undo</Button><Button variant="outline" onClick={redoTurn} disabled={redoMoves.length === 0} title="Redo turn"><Redo2 size={15} />Redo</Button></div></div>
          <Button variant="outline" disabled={status.outcome !== "playing"} onClick={() => { if (botTimer.current) clearTimeout(botTimer.current); setResigned(true); setSelected(null); }} className="mb-5 w-full"><Flag size={15} />Resign</Button>
          <div className="border-t border-white/10 pt-4"><h2 className="mb-3 text-sm font-semibold">Move history</h2><div className="max-h-64 min-h-16 overflow-y-auto rounded-xl bg-black/15 p-3">
            {history.length === 0 ? <p className="text-sm text-white/40">Your first move starts the match.</p> : <><div className="mb-2 grid grid-cols-[32px_92px_1fr] gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/40"><span>#</span><span>Player</span><span>Move</span></div><ol className="space-y-1 text-sm">{history.map((san, index) => <li key={`${index}-${san}`} className={`grid grid-cols-[32px_92px_1fr] gap-2 rounded-md px-1.5 py-1 ${index === history.length - 1 ? "move-history-latest" : "text-white/70"}`}><span className="text-white/35">{Math.floor(index / 2) + 1}{index % 2 === 0 ? "." : "…"}</span><span>{index % 2 === 0 ? "You · White" : "Snowman · Black"}</span><span className="font-semibold">{san}</span></li>)}</ol></>}
          </div></div>
          <div className="mt-5 rounded-xl border border-emerald-200/10 bg-emerald-300/5 p-3 text-xs leading-relaxed text-white/55">Click a piece to see its legal moves, then choose a highlighted square. You can also drag and drop. Castling, en passant, and promotion follow standard chess rules.</div>
        </aside>
      </div>
    </div>
    {showHowToPlay && <div className="fixed inset-0 z-40 grid place-items-center bg-black/65 p-4" role="presentation" onClick={() => setShowHowToPlay(false)}><section className="winter-card w-full max-w-md rounded-2xl border border-white/10 p-5 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="how-to-play-title" onClick={(event) => event.stopPropagation()}><div className="mb-4 flex items-center justify-between"><h2 id="how-to-play-title" className="text-lg font-semibold">How to play</h2><Button variant="ghost" aria-label="Close guide" onClick={() => setShowHowToPlay(false)}><X size={18} /></Button></div><ol className="space-y-3 text-sm leading-relaxed text-white/75"><li><strong className="text-white">1. Choose a piece.</strong> Click one of your white pieces. The highlighted dots show its legal destinations.</li><li><strong className="text-white">2. Make your move.</strong> Click a highlighted square, or drag the piece there. A ring marks a square where you can capture an opponent piece.</li><li><strong className="text-white">3. Finish the game.</strong> The Snowman bot moves after you. Checkmate wins the game.</li><li><strong className="text-white">Special moves.</strong> Castling and en passant follow chess rules. When a pawn reaches the far side, choose its promotion piece.</li></ol><Button className="mt-5 w-full" onClick={() => setShowHowToPlay(false)}>Got it</Button></section></div>}
    {promotion && <div className="fixed inset-0 z-20 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Choose promotion piece"><div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1b2a20] p-5"><h2 className="mb-4 text-lg font-semibold">Promote your pawn</h2><div className="grid grid-cols-4 gap-2">{(["q", "r", "b", "n"] as PieceSymbol[]).map((type) => <button key={type} onClick={() => makeMove(promotion.from, promotion.to, type)} className="grid place-items-center rounded-xl bg-white/5 p-2 hover:bg-white/10"><Image src={pieceImages[`w${type}`]} alt={pieceNames[type]} width={64} height={64} className="h-14 w-14 object-contain" /><span className="text-xs">{pieceNames[type]}</span></button>)}</div><Button variant="ghost" onClick={() => setPromotion(null)} className="mt-3 w-full">Cancel</Button></div></div>}
    {status.outcome !== "playing" && <div className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-4"><div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1b2a20] p-6 text-center"><Snowflake className="mx-auto mb-3 text-amber-200" size={30} /><h2 className="text-xl font-bold">{status.message}</h2><p className="mt-2 text-sm text-white/50">Ready for another cozy match?</p><Button onClick={reset} className="mt-5 w-full"><Sparkles size={16} />Play again</Button></div></div>}
  </main>;
}
