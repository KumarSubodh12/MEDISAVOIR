"use client";

import { useState } from "react";
import { ArrowRight, Check, Package, Truck } from "lucide-react";

type Order = { id:number; medicine:string; supplier:string; quantity:number; received_quantity:number; status:string; created:string };
const stages = ["All", "Pending", "Partially received", "Received"] as const;

export default function OrderJourney({orders,onReceive}:{orders:Order[];onReceive:(id:number)=>void}) {
  const [stage,setStage]=useState<(typeof stages)[number]>("All");
  const visible=stage==="All"?orders:orders.filter(o=>o.status===stage);
  return <section className="order-journey" aria-labelledby="order-journey-title">
    <div className="subheading"><div><span className="order-kicker"><Truck size={14}/> PROCUREMENT</span><h3 id="order-journey-title">Purchase orders</h3></div></div>
    <div className="order-stages" aria-label="Filter purchase orders">
      <i className="order-glider" aria-hidden="true" style={{transform:"translateX(calc("+stages.indexOf(stage)+" * (100% + 9px)))"}}/>
      {stages.map((s,i)=><button key={s} type="button" className={stage===s?"selected":""} aria-pressed={stage===s} onClick={()=>setStage(s)}>
        <span className="order-stage-icon">{i===3?<Check size={17}/>:i===2?<Truck size={17}/>:<Package size={17}/>}</span>
        <span>{s}</span><strong>{s==="All"?orders.length:orders.filter(o=>o.status===s).length}</strong>
      </button>)}
    </div>
    <div className="order-list">
      {visible.length?visible.map(o=>{
        const percent=Math.min(100,Math.max(0,o.quantity?o.received_quantity/o.quantity*100:0));
        return <article className="order-row" key={o.id}>
          <div className="order-name"><strong>{o.medicine}</strong><span>{o.supplier} · Order #{o.id} · {new Date(o.created+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</span></div>
          <div className="order-meter"><div><span>{o.status}</span><b>{o.received_quantity} / {o.quantity} units</b></div>
            <div className="order-track" role="progressbar" aria-label={"Order "+o.id+" received"} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}><i style={{width:percent+"%"}}/></div>
          </div>
          {["Pending","Partially received"].includes(o.status)&&<button className="button secondary order-receive" onClick={()=>onReceive(o.id)}>Receive <ArrowRight size={15}/></button>}
        </article>;
      }):<p className="empty">No purchase orders in this stage.</p>}
    </div>
  </section>;
}
