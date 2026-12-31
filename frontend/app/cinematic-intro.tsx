"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, ArrowDown, ArrowRight, CirclePause, CirclePlay, Crosshair } from "lucide-react";
import "./cinematic-intro.css";
import type { OrganScene } from "./organ-particles";

type Scene = OrganScene | "capsule";
const studies: { id: Scene; label: string; title: string; number: string }[] = [
  { id: "heart", label: "Heart", title: "Listen to your heart.", number: "01" },
  { id: "lungs", label: "Lungs", title: "Room to breathe.", number: "02" },
  { id: "brain", label: "Brain", title: "A clearer mind.", number: "03" },
  { id: "capsule", label: "Capsule", title: "Inside the capsule.", number: "04" }
];

const MotionScene = dynamic(() => import("./cinematic-scene"), { ssr: false,
  loading: () => <div className="ci-loading" aria-hidden="true" /> });

export default function CinematicIntro() {
  const [scene, setScene] = useState<Scene>("heart");
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(media.matches); if (media.matches) setPlaying(false); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing || reduced) return;
    const timer = window.setTimeout(() => setScene(s => studies[(studies.findIndex(item => item.id === s) + 1) % studies.length].id), 10000);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, scene]);

  const current = studies.find(item => item.id === scene)!;
  return <section className={"ci-hero ci-" + scene} aria-labelledby="ci-heading" data-playing={playing && !reduced ? "true" : "false"}>
    <div className="ci-grain" aria-hidden="true" />
    <div className="ci-orbit ci-orbit-one" aria-hidden="true" />
    <div className="ci-orbit ci-orbit-two" aria-hidden="true" />
    <div className="ci-inner">
      <div className="ci-copy">
        <div className="ci-kicker"><span /> MÉDISAVOIR / PHARMACY INTELLIGENCE</div>
        <h1 id="ci-heading">The science of<br/><em>clearer decisions.</em></h1>
        <p>Explore an interactive view of anatomy and the pharmacy intelligence tools behind every inventory decision.</p>
        <div className="ci-actions">
          <Link href="/workspace" className="ci-primary">Open workspace <ArrowRight size={17}/></Link>
          <a href="#atlas-heading" className="ci-secondary">Explore anatomy <ArrowDown size={16}/></a>
        </div>
      </div>
      <div className="ci-stage">
        <div className="ci-stage-grid" aria-hidden="true" />
        <div className="ci-shadow" aria-hidden="true" />
        {reduced ? <div className={"ci-still ci-still-" + scene} role="img" aria-label={scene === "capsule" ? "Medicine capsule" : "Anatomical " + scene} /> :
          <MotionScene scene={scene} playing={playing}/>}
        <div className="ci-stage-tag"><Crosshair size={14}/> MÉDISAVOIR <span> / VISUAL LAB</span></div>
        <div className="ci-stage-title" key={scene}><small>{current.number} / {current.label} study</small><strong>{current.title}</strong></div>
        <div className="ci-stage-caption"><Activity size={16}/><span>{current.label} visualization</span></div>
      </div>
    </div>
    <div className="ci-controls">
      <div className="ci-tabs" aria-label="Visual scene">
        {studies.map(item => <button key={item.id} type="button" aria-pressed={scene === item.id}
          onClick={() => {setScene(item.id); setPlaying(false);}}>{item.number} {item.label}</button>)}
      </div>
      {!reduced && <button className="ci-play" type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? "Pause scene animation" : "Play scene animation"}>
        {playing ? <CirclePause size={18}/> : <CirclePlay size={18}/>} {playing ? "Pause" : "Play"}
      </button>}
    </div>
  </section>;
}
