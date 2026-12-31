"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

export default function LandingMenu() {
  const [open,setOpen]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!ref.current?.contains(e.target))setOpen(false);};
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key);};
  },[open]);
  return <div className="landing-menu" ref={ref}>
    <button type="button" aria-label={open?"Close product menu":"Open product menu"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>
      {open?<X size={19}/>:<Menu size={19}/>}
    </button>
    {open&&<nav className="landing-menu-pop" aria-label="Mobile product navigation">
      {[["Features","#features"],["Intelligence","#intelligence"],["About","#about"]].map(([name,href])=>
        <a key={href} href={href} onClick={()=>setOpen(false)}>{name}</a>)}
    </nav>}
  </div>;
}
