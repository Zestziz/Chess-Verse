"use client";

import { useEffect, useRef, useState } from "react";

type Snowball = { id: number; x: number; y: number; size: number; rotation: number; settled: boolean };

/** Snow slowly gathers on the board and can be crumbled or rolled into a snowman. */
export function Snowbank() {
  const [snowLevel, setSnowLevel] = useState(1);
  const [snowballs, setSnowballs] = useState<Snowball[]>([{ id: 0, x: 78, y: 10, size: 18, rotation: 0, settled: false }]);
  const [crumble, setCrumble] = useState(0);
  const surface = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const drag = useRef<{ id: number; pointerId: number; dx: number; dy: number; lastX: number; rolled: number } | null>(null);
  const settled = snowballs.filter((ball) => ball.settled);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSnowLevel((level) => Math.min(8, level + 1));
      setSnowballs((balls) => {
        if (balls.some((ball) => !ball.settled)) return balls;
        const id = nextId.current++;
        return [...balls, { id, x: 78, y: 10, size: 18, rotation: 0, settled: false }];
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const breakSnow = () => {
    setSnowLevel((level) => Math.max(0, level - 2));
    setCrumble((key) => key + 1);
  };

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>, ball: Snowball) => {
    if (ball.settled || !surface.current) return;
    const rect = surface.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    drag.current = { id: ball.id, pointerId: event.pointerId, dx: x - (rect.width * ball.x) / 100, dy: event.clientY - rect.top - ball.y, lastX: x, rolled: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const active = drag.current;
    const rect = surface.current?.getBoundingClientRect();
    if (!active || active.pointerId !== event.pointerId || !rect) return;
    const x = event.clientX - rect.left;
    active.rolled += Math.abs(x - active.lastX);
    active.lastX = x;
    const left = Math.max(4, Math.min(96, ((x - active.dx) / rect.width) * 100));
    const top = Math.max(-8, Math.min(52, event.clientY - rect.top - active.dy));
    const size = Math.min(48, 18 + active.rolled * 0.13);
    setSnowballs((balls) => balls.map((ball) => ball.id === active.id ? { ...ball, x: left, y: top, size, rotation: active.rolled * 2 } : ball));
  };

  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const active = drag.current;
    const rect = surface.current?.getBoundingClientRect();
    if (!active || active.pointerId !== event.pointerId || !rect) return;
    drag.current = null;
    const localY = event.clientY - rect.top;
    const isOnSnow = localY <= 92 && active.rolled > 12;
    setSnowballs((balls) => balls.map((ball) => {
      if (ball.id !== active.id) return ball;
      if (!isOnSnow) return { ...ball, x: 78, y: 10, size: 18, rotation: 0 };
      const order = settled.length;
      const sizes = [46, 33, 23];
      return { ...ball, x: 17, y: 48 - order * 15, size: sizes[Math.min(order, 2)], rotation: active.rolled * 2, settled: true };
    }));
  };

  return <div ref={surface} className="snowbank" data-snow-level={snowLevel} aria-label="Snow gradually gathers on the board. Click the snow to break it, or drag a snowball to roll and stack it into a snowman.">
    <button type="button" className="snowbank__drift" aria-label="Break some accumulated snow" onClick={breakSnow} />
    {crumble > 0 && <span key={crumble} className="snowbank__crumbs" aria-hidden="true"><i /><i /><i /><i /><i /></span>}
    {settled.map((ball, index) => <span key={ball.id} className="snowstack__ball" style={{ left: "17%", bottom: `${[0, 38, 66][index] ?? 66}px`, width: `${ball.size}px`, height: `${ball.size}px` }} aria-hidden="true" />)}
    {settled.length >= 2 && <span className="snowstack__arm snowstack__arm--left" aria-hidden="true" />}
    {settled.length >= 2 && <span className="snowstack__arm snowstack__arm--right" aria-hidden="true" />}
    {settled.length >= 3 && <span className="snowstack__face" aria-label="Snowman completed" role="img"><i /><i /><b /></span>}
    {snowballs.filter((ball) => !ball.settled).map((ball) => <button key={ball.id} type="button" className="snowbank__snowball" aria-label="Drag to roll a snowball, then stack it" style={{ left: `${ball.x}%`, top: `${ball.y}px`, width: `${ball.size}px`, height: `${ball.size}px`, transform: `rotate(${ball.rotation}deg)` }} onPointerDown={(event) => startDrag(event, ball)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} />)}
  </div>;
}
