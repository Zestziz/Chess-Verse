"use client";

import { useEffect, useRef, useState } from "react";

type Snowball = { id: number; x: number; y: number; settled: boolean };

/** A quiet, draggable winter scene that gathers snow along the board's top edge. */
export function Snowbank() {
  const [snowLevel, setSnowLevel] = useState(0);
  const [snowballs, setSnowballs] = useState<Snowball[]>([{ id: 0, x: 77, y: 18, settled: false }]);
  const [snowmanBuilt, setSnowmanBuilt] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const drag = useRef<{ id: number; pointerId: number; dx: number; dy: number } | null>(null);
  const settledCount = snowballs.filter((ball) => ball.settled).length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSnowLevel((level) => Math.min(5, level + 1));
      setSnowballs((balls) => {
        if (balls.filter((ball) => !ball.settled).length >= 2) return balls;
        const id = nextId.current++;
        return [...balls, { id, x: 65 + Math.random() * 25, y: 12, settled: false }];
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>, ball: Snowball) => {
    if (ball.settled || !surface.current) return;
    const rect = surface.current.getBoundingClientRect();
    drag.current = { id: ball.id, pointerId: event.pointerId, dx: event.clientX - rect.left - (rect.width * ball.x) / 100, dy: event.clientY - rect.top - ball.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const active = drag.current;
    const rect = surface.current?.getBoundingClientRect();
    if (!active || active.pointerId !== event.pointerId || !rect) return;
    const x = Math.max(4, Math.min(96, ((event.clientX - rect.left - active.dx) / rect.width) * 100));
    const y = Math.max(-8, Math.min(42, event.clientY - rect.top - active.dy));
    setSnowballs((balls) => balls.map((ball) => ball.id === active.id ? { ...ball, x, y } : ball));
  };

  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const active = drag.current;
    const rect = surface.current?.getBoundingClientRect();
    if (!active || active.pointerId !== event.pointerId || !rect) return;
    drag.current = null;
    const localY = event.clientY - rect.top;
    if (localY <= 72) {
      if (settledCount >= 2) setSnowmanBuilt(true);
      setSnowballs((balls) => balls.map((ball) => ball.id === active.id ? { ...ball, y: 37, settled: true } : ball));
    } else {
      setSnowballs((balls) => balls.map((ball) => ball.id === active.id ? { ...ball, y: 12 } : ball));
    }
  };

  return <div ref={surface} className="snowbank" data-snow-level={snowLevel} aria-label="Snow gathers along the chessboard. Drag a snowball onto the snowbank to build a snowman.">
    <div className="snowbank__drift" aria-hidden="true" />
    {settledCount > 0 && <div className={`snowman ${snowmanBuilt ? "snowman--built" : ""}`} aria-label={snowmanBuilt ? "Snowman built" : "Snowman taking shape"} role="img">
      <i className="snowman__base" />
      {settledCount >= 2 && <><i className="snowman__middle" /><i className="snowman__arm snowman__arm--left" /><i className="snowman__arm snowman__arm--right" /></>}
      {settledCount >= 3 && <i className="snowman__head"><b /><b /><em /></i>}
    </div>}
    {snowballs.filter((ball) => !ball.settled).map((ball) => <button key={ball.id} type="button" className="snowbank__snowball" aria-label="Drag snowball to the snowbank" style={{ left: `${ball.x}%`, top: `${ball.y}px` }} onPointerDown={(event) => startDrag(event, ball)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} />)}
  </div>;
}
