"use client";

import { useEffect, useState } from "react";
import { Snowflake } from "lucide-react";

export function Snowbank() {
  const [snowballs, setSnowballs] = useState(0);
  const [snowmanBuilt, setSnowmanBuilt] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSnowballs((count) => Math.min(6, count + 1));
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const buildSnowman = () => {
    if (snowmanBuilt || snowballs < 3) return;
    setSnowballs((count) => count - 3);
    setSnowmanBuilt(true);
  };

  return <div className="snowbank" aria-label="Snow gathering above the chessboard">
    <button type="button" className="snowbank__button" onClick={buildSnowman} disabled={snowballs < 3 || snowmanBuilt} aria-label={snowmanBuilt ? "A snowman is built" : snowballs >= 3 ? "Build a snowman from the gathered snow" : `${snowballs} of 3 snowballs gathered`}>
      <span className="snowbank__art" aria-hidden="true">
        {snowmanBuilt ? <span className="snowman"><i className="snowman__base" /><i className="snowman__middle" /><i className="snowman__head"><b /><b /><em /></i></span> : <span className="snowbank__pile">{Array.from({ length: snowballs }, (_, index) => <i key={index} />)}</span>}
      </span>
      <span className="snowbank__label"><Snowflake size={13} />{snowmanBuilt ? "Snow buddy built" : snowballs >= 3 ? "Build a snowman" : `Snow gathering · ${snowballs}/3`}</span>
    </button>
  </div>;
}
