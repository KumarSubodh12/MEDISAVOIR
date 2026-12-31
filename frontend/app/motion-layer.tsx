"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

const magnetSelector = "button:not(:disabled), .nav-cta, .cinema-primary, .cinema-secondary, .ci-primary, .ci-secondary, .section-link";
const tileSelector = ".kpi-card, .panel, .feature-card, .wa-panel, .ci-stage";

export default function MotionLayer({ children }: { children: ReactNode }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)");
    let magnet: HTMLElement | null = null;
    let tile: HTMLElement | null = null;
    let lastX = 0, lastY = 0, frame = 0;
    let pending: PointerEvent | null = null;
    const reset = () => {
      if (magnet) { magnet.style.removeProperty("--mx"); magnet.style.removeProperty("--my"); magnet.classList.remove("motion-magnet"); }
      if (tile) { tile.style.removeProperty("--rx"); tile.style.removeProperty("--ry"); tile.classList.remove("motion-tilt"); }
      magnet = null; tile = null;
    };
    const draw = () => {
      frame = 0;
      if (!pending || media.matches) return;
      const e = pending;
      const target = e.target instanceof Element ? e.target : null;
      const nextMagnet = target?.closest<HTMLElement>(magnetSelector) ?? null;
      const nextTile = target?.closest<HTMLElement>(tileSelector) ?? null;
      if (nextMagnet !== magnet || nextTile !== tile) { reset(); magnet = nextMagnet; tile = nextTile; }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.classList.add("motion-magnet");
        magnet.style.setProperty("--mx", Math.max(-4,Math.min(4,(e.clientX-r.left-r.width/2)*.065))+"px");
        magnet.style.setProperty("--my", Math.max(-3,Math.min(3,(e.clientY-r.top-r.height/2)*.09))+"px");
        magnet.style.setProperty("--px", (e.clientX-r.left)+"px");
        magnet.style.setProperty("--py", (e.clientY-r.top)+"px");
      }
      if (tile) {
        const r = tile.getBoundingClientRect();
        const velocity = Math.min(1, Math.hypot(e.clientX-lastX,e.clientY-lastY)/32);
        const strength = 1.6 + velocity * 1.1;
        tile.classList.add("motion-tilt");
        tile.style.setProperty("--rx", (-(e.clientY-r.top-r.height/2)/Math.max(1,r.height/2)*strength)+"deg");
        tile.style.setProperty("--ry", ((e.clientX-r.left-r.width/2)/Math.max(1,r.width/2)*strength)+"deg");
      }
      lastX = e.clientX; lastY = e.clientY;
    };
    const move = (e: PointerEvent) => { if (media.matches || document.documentElement.dataset.motion === "reduced") { reset(); return; } if (e.pointerType === "touch") return; pending = e; if (!frame) frame = requestAnimationFrame(draw); };
    const leave = (e: PointerEvent) => { if (!e.relatedTarget) reset(); };
    const origin = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--origin-x", (e.clientX-window.innerWidth/2)+"px");
      document.documentElement.style.setProperty("--origin-y", (e.clientY-window.innerHeight/2)+"px");
    };
    const preference = () => { if (media.matches) reset(); };
    document.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("pointerout",leave);
    document.addEventListener("pointerdown",origin,{passive:true});
    media.addEventListener("change",preference);
    window.addEventListener("blur",reset);
    return () => {
      cancelAnimationFrame(frame); reset();
      document.removeEventListener("pointermove",move); document.removeEventListener("pointerout",leave);
      document.removeEventListener("pointerdown",origin); media.removeEventListener("change",preference); window.removeEventListener("blur",reset);
    };
  }, []);
  return <>{children}</>;
}
