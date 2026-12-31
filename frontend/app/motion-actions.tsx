"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, LoaderCircle } from "lucide-react";

export function ProgressButton({busy, children, busyLabel="Saving", disabled=false}: {
  busy:boolean; children:ReactNode; busyLabel?:string; disabled?:boolean;
}) {
  return <button type="submit" className={"button primary submit progress-button"+(busy?" is-busy":"")} disabled={busy||disabled} aria-busy={busy}>
    {busy?<><LoaderCircle className="progress-spinner" size={16}/>{busyLabel}…</>:<><Check size={16}/>{children}</>}
    {busy&&<span className="button-progress" aria-hidden="true"/>}
  </button>;
}

export function HoldConfirm({busy, disabled=false, children}: {busy:boolean;disabled?:boolean;children:ReactNode}) {
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const [holding,setHolding] = useState(false);
  const [alternate,setAlternate] = useState(false);
  const completed = useRef(false);
  const authorized = useRef(false);
  const cancel = () => {
    if(timer.current)clearTimeout(timer.current);
    timer.current=null; setHolding(false);
  };
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  useEffect(()=>{
    const form=button.current?.form;
    const guard=(e:Event)=>{if(!authorized.current){e.preventDefault();e.stopImmediatePropagation();}};
    form?.addEventListener("submit",guard,true);
    return()=>form?.removeEventListener("submit",guard,true);
  },[]);
  const submit = () => {
    completed.current=true; cancel(); authorized.current=true;
    try { button.current?.form?.requestSubmit(); } finally { authorized.current=false; }
  };
  const start = () => {
    if(busy||disabled||timer.current)return;
    if(!button.current?.form?.reportValidity())return;
    completed.current=false; setAlternate(false); setHolding(true);
    timer.current=setTimeout(submit,950);
  };
  return <div className="hold-wrap">
    <button ref={button} type="button" className={"button primary submit hold-confirm"+(holding?" is-holding":"")}
      disabled={busy||disabled} aria-label={busy?"Working":alternate?"Confirm now":"Hold to confirm"}
      onPointerDown={e=>{if(e.button!==0)return; e.currentTarget.setPointerCapture(e.pointerId); start();}}
      onPointerMove={e=>{if(!holding)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancel();}}
      onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
      onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)start();}}}
      onKeyUp={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();cancel();}}}
      onClick={e=>{if(e.detail===0&&!completed.current&&!busy&&!disabled){if(alternate)submit();else setAlternate(true);} completed.current=false;}}>
      <span className="hold-fill" aria-hidden="true"/><span className="hold-label">{busy?"Working…":alternate?"Confirm now":holding?"Keep holding…":<>Hold to confirm · {children}</>}</span>
    </button>
    <small role="status">{alternate?"Activate Confirm now to proceed.":"Hold with pointer or Space / Enter for 1 second."}</small>
  </div>;
}

export function WorkspaceSkeleton() {
  return <div className="workspace-skeleton" role="status" aria-label="Loading workspace">
    <div className="skeleton-line"/><div className="skeleton-grid">{[0,1,2,3].map(i=><div className="skeleton-tile" key={i}><i/><i/><i/></div>)}</div>
    <div className="skeleton-chart"><i/><i/><i/><i/><i/><i/><i/></div><span className="sr-only">Loading workspace…</span>
  </div>;
}
