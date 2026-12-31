"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, ArrowDown, ArrowRight, CirclePause, CirclePlay, Crosshair } from "lucide-react";
import "./cinematic-intro.css";

const MotionScene = dynamic(() => import("./cinematic-scene"), { ssr: false,
  loading: () => <div className="ci-loading" aria-hidden="true" /> });

export default function CinematicIntro() {
  const [scene, setScene] = useState<"heart" | "capsule">("heart");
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
    const timer = window.setTimeout(() => setScene(s => s === "heart" ? "capsule" : "heart"), 10000);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, scene]);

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
        {reduced ? <div className={"ci-still ci-still-" + scene} role="img" aria-label={scene === "heart" ? "Anatomical heart" : "Medicine capsule"} /> :
          <MotionScene scene={scene} playing={playing}/>}
        <div className="ci-stage-tag"><Crosshair size={14}/> {scene === "heart" ? "ANATOMICAL STUDY" : "CAPSULE STUDY"}</div>
        <div className="ci-stage-caption"><Activity size={16}/><span>{scene === "heart" ? "01 / Heart visualization" : "02 / Medicine capsule"}</span></div>
      </div>
    </div>
    <div className="ci-controls">
      <div className="ci-tabs" aria-label="Visual scene">
        <button type="button" aria-pressed={scene === "heart"} onClick={() => {setScene("heart"); setPlaying(false);}}>01 Heart</button>
        <button type="button" aria-pressed={scene === "capsule"} onClick={() => {setScene("capsule"); setPlaying(false);}}>02 Capsule</button>
      </div>
      {!reduced && <button className="ci-play" type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? "Pause scene animation" : "Play scene animation"}>
        {playing ? <CirclePause size={18}/> : <CirclePlay size={18}/>} {playing ? "Pause" : "Play"}
      </button>}
    </div>
  </section>;
}
