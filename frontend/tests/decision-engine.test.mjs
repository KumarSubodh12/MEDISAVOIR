import test from "node:test";
import assert from "node:assert/strict";
import { batchMovements, demandProfile, expiryBuckets, expiryBucketsCsv, simulate } from "../app/decision-engine.ts";

const data = {
  today:"2026-12-25",
  medicines:[{id:1,name:"Example",reorder_level:5,quantity:12}],
  batches:[
    {id:1,medicine_id:1,medicine:"Example",batch_number:"A",quantity:5,expiry:"2026-12-25",unit_cost:10,supplier:null},
    {id:2,medicine_id:1,medicine:"Example",batch_number:"B",quantity:7,expiry:"2027-02-01",unit_cost:20,supplier:null}
  ],
  movements:[{id:1,medicine:"Example",batch_number:"A",kind:"out",quantity:28,occurred:"2026-12-24"}],
  suppliers:[],orders:[]
};
test("FEFO uses the earliest batch before it expires",()=>{
  const r=simulate(data,1,{days:2,daily:2});
  assert.equal(r.issued,4); assert.equal(r.expired,3); assert.equal(r.wasteValue,30); assert.equal(r.remaining,5);
});
test("incoming stock cannot be used before its arrival",()=>{
  const r=simulate(data,1,{days:4,daily:10,inbound:20,arrival:2});
  assert.equal(r.firstShortage,1); assert.equal(r.unmet,8); assert.equal(r.issued,32);
});
test("history and expiry windows are calculated from the supplied date",()=>{
  assert.equal(demandProfile(data,"Example").daily,1);
  assert.equal(demandProfile(data,"Unknown").variation,null);
  assert.equal(expiryBuckets(data).find(b=>b.label==="0–7 days").value,50);
});

test("expiry buckets separate day 90 from day 91",()=>{
  const boundary = {...data, batches:[
    {...data.batches[0], expiry:"2027-03-25"},
    {...data.batches[1], expiry:"2027-03-26"}
  ]};
  const buckets = expiryBuckets(boundary);
  assert.equal(buckets.find(b=>b.label==="61–90 days").units,5);
  assert.equal(buckets.find(b=>b.label==="91+ days").units,7);
});

test("demand uses the complete analysis history when supplied",()=>{
  const complete = {...data, movements:[], analysis_movements:data.movements};
  assert.equal(demandProfile(complete,"Example").daily,1);
});

test("demand separates medicines with the same display name by ID",()=>{
  const duplicateNames = {...data, analysis_movements:[
    {...data.movements[0], medicine_id:1, quantity:28},
    {...data.movements[0], medicine_id:2, quantity:56}
  ]};
  assert.equal(demandProfile(duplicateNames,"Example",1).daily,1);
  assert.equal(demandProfile(duplicateNames,"Example",2).daily,2);
});

test("expiry CSV exports bucket totals",()=>{
  const csv = expiryBucketsCsv(data).split("\n");
  assert.equal(csv[0],"Window,Batches,Units,Value (INR)");
  assert.ok(csv.includes("0–7 days,1,5,50.00"));
  assert.ok(csv.includes("31–60 days,1,7,140.00"));
});

test("batch explorer separates identical names and batch numbers by medicine ID",()=>{
  const movements = [
    {...data.movements[0], medicine_id:1},
    {...data.movements[0], medicine_id:2},
    {...data.movements[0], batch_number:"B", medicine_id:1}
  ];
  assert.deepEqual(batchMovements({...data, movements}, data.batches[0]), [movements[0]]);
});

test("batch explorer includes analysis history once, newest first",()=>{
  const recent = {...data.movements[0], medicine_id:1};
  const older = {...recent, id:2, occurred:"2026-12-10"};
  const result = batchMovements({...data, movements:[recent], analysis_movements:[older,recent]}, data.batches[0]);
  assert.deepEqual(result.map(m=>m.id), [1,2]);
});
