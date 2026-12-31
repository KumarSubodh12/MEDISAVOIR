"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Activity, ChevronDown, CirclePause, CirclePlay } from "lucide-react";
import type { OrganScene } from "./organ-particles";
import "./workspace-anatomy.css";

const Scene = dynamic(() => import("./cinematic-scene"), { ssr: false, loading: () => null });
const organs: OrganScene[] = ["heart", "lungs", "brain"];
const titles = { heart: "Heart", lungs: "Lungs", brain: "Brain" };

export default function WorkspaceAnatomy({reducedMotion=false}:{reducedMotion?:boolean}) {
  const [organ, setOrgan] = useState<OrganScene>("heart");
  const [playing, setPlaying] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(media.matches); if (media.matches) setPlaying(false); };
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!expanded || !playing || reduced || reducedMotion) return;
    const timer = window.setTimeout(() => setOrgan(o => organs[(organs.indexOf(o)+1)%organs.length]), 8000);
    return () => window.clearTimeout(timer);
  }, [organ, playing, expanded, reduced, reducedMotion]);
  const motionOff=reduced||reducedMotion;
  const choose = (o: OrganScene) => { setOrgan(o); setPlaying(false); };
  return <section className="wa-panel" aria-label="Anatomy visualizer">
    <div className="wa-header">
      <div><span className="wa-kicker"><Activity size={14}/> VISUAL LAB</span><h2>Anatomy visualizer</h2></div>
      <button className="wa-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
        {expanded ? "Collapse" : "Expand"} <ChevronDown size={16} style={{transform:expanded ? "rotate(180deg)" : undefined}}/>
      </button>
    </div>
    {expanded && <div className="wa-content">
      <div className="wa-details">
        <p>Explore anatomical studies in a rotating particle view.</p>
        <div className="wa-options">{organs.map(o => <button type="button" key={o} aria-pressed={organ === o} onClick={() => choose(o)}>{titles[o]}</button>)}</div>
        {!motionOff && <button type="button" className="wa-play" onClick={() => setPlaying(v => !v)}>{playing ? <CirclePause size={16}/> : <CirclePlay size={16}/>} {playing ? "Pause" : "Play sequence"}</button>}
      </div>
      <div className="wa-stage">
        {motionOff ? <div className="wa-static">{titles[organ]} study</div> : <Scene scene={organ} playing={playing}/>}
      </div>
    </div>}
  </section>;
}
