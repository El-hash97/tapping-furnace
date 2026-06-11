import{createContext,useContext,useReducer,useRef,useEffect}from"react";
import{FURNACE_DEFS,getStages,durSec,totalSec,DEFAULT_DUR_MF,DEFAULT_DUR_LF}from"../data/constants";
const StoreCtx=createContext(null),DispatchCtx=createContext(null);
function mkF(d){return{id:d.id,type:d.type,enabled:d.on,status:"idle",stageIdx:0,stageElapsed:0,cycleStart:null,lot:0,tapCooldown:0}}
function init(){
  const f={};FURNACE_DEFS.forEach(d=>{f[d.id]=mkF(d)});
  return{furnaces:f,queue:[],tappingLane:null,speed:1,sessionSec:0,log:[],tapTable:[],tapSeq:0,
    durMF:{...DEFAULT_DUR_MF},durLF:{...DEFAULT_DUR_LF},
    defaultPriority:["MF1","MF2","MF3","LF4","LF5"],activeView:"dashboard",settingsOpen:false};
}
function enq(queue,id,dp){
  if(queue.includes(id))return queue;const n=[...queue],r=dp.indexOf(id);
  let p=n.length;for(let i=0;i<n.length;i++){if(r<dp.indexOf(n[i])){p=i;break}}
  n.splice(p,0,id);return n;
}
function aLog(s,e){s.log=[e,...s.log.slice(0,299)]}
function aPlan(s,f){
  const st=getStages(f.type);
  const tapLabel=st[f.stageIdx].label;
  const lot=f.lot;
  // prefer scheduled entry pre-assigned to this furnace, fallback to unassigned
  let claimIdx=-1,claimSeq=Infinity;
  for(let i=0;i<s.tapTable.length;i++){
    const e=s.tapTable[i];
    if(e.status==="scheduled"&&e.furnaceId===f.id&&e.seq<claimSeq){claimIdx=i;claimSeq=e.seq;}
  }
  if(claimIdx<0){
    claimSeq=Infinity;
    for(let i=0;i<s.tapTable.length;i++){
      const e=s.tapTable[i];
      if(e.status==="scheduled"&&!e.furnaceId&&e.seq<claimSeq){claimIdx=i;claimSeq=e.seq;}
    }
  }
  if(claimIdx>=0){
    s.tapTable=[...s.tapTable];
    s.tapTable[claimIdx]={...s.tapTable[claimIdx],furnaceId:f.id,tapLabel,lot,status:"plan",planTime:s.sessionSec};
  }else{
    s.tapTable=[...s.tapTable,{seq:++s.tapSeq,furnaceId:f.id,tapLabel,lot,status:"plan",planTime:s.sessionSec,actualTime:null,productType:null}];
  }
}
function mTap(s,fid,to,at){
  s.tapTable=[...s.tapTable];
  for(let i=s.tapTable.length-1;i>=0;i--){
    const e=s.tapTable[i];if(e.furnaceId!==fid)continue;
    if(to==="tapping"&&e.status==="plan"){s.tapTable[i]={...e,status:"tapping"};return}
    if(to==="done"&&e.status==="tapping"){s.tapTable[i]={...e,status:"done",actualTime:at};return}
  }
}
function reducer(state,action){
  const s={...state};
  const fc=id=>{s.furnaces={...s.furnaces,[id]:{...s.furnaces[id]}};return s.furnaces[id]};
  switch(action.type){
  case"START_FURNACE":{
    const f=fc(action.id);if(!f.enabled)return state;
    if(f.status==="idle"){f.lot=1;f.cycleStart=s.sessionSec;f.status="running"}
    else if(f.status==="paused"){
      const c=getStages(f.type)[f.stageIdx];
      if(c.tap){if(f.tapCooldown>0){f.status="cooling"}
        else if(!s.tappingLane){f.status="tapping";s.tappingLane=f.id;mTap(s,f.id,"tapping");
          aLog(s,{type:"tap_start",id:f.id,label:c.label,lot:f.lot,t:s.sessionSec})}
        else{f.status="ready";s.queue=enq(s.queue,f.id,s.defaultPriority)}}
      else f.status="running"}
    return s}
  case"PAUSE_FURNACE":{
    const f=fc(action.id);
    if(f.status==="running"||f.status==="ready"||f.status==="tapping"||f.status==="cooling"){
      if(f.status==="tapping")s.tappingLane=null;
      if(f.status==="ready")s.queue=s.queue.filter(x=>x!==action.id);
      f.status="paused"}return s}
  case"RESET_FURNACE":{
    const f=fc(action.id);
    if(f.status==="tapping")s.tappingLane=null;
    if(f.status==="ready")s.queue=s.queue.filter(x=>x!==action.id);
    Object.assign(f,{status:"idle",stageIdx:0,stageElapsed:0,cycleStart:null,lot:0,tapCooldown:0});return s}
  case"DONE_FURNACE":{
    const f=fc(action.id);if(f.status!=="tapping")return state;
    const st=getStages(f.type),c=st[f.stageIdx];
    mTap(s,f.id,"done",s.sessionSec);
    aLog(s,{type:"tap_done",id:f.id,label:c.label,lot:f.lot,t:s.sessionSec,
      elapsed:f.stageElapsed,std:durSec(c.key,f.type,s.durMF,s.durLF)});
    s.tappingLane=null;const nx=f.stageIdx+1;
    for(const k in s.furnaces){if(k===action.id)continue;
      const cf=s.furnaces[k];if(cf.tapCooldown<=0)continue;
      const cd=cf.tapCooldown-1;s.furnaces[k]={...cf,tapCooldown:cd};
      if(cd===0&&cf.status==="cooling"){s.furnaces[k]={...s.furnaces[k],status:"ready"};
        s.queue=enq(s.queue,k,s.defaultPriority);aPlan(s,s.furnaces[k]);}}
    if(nx<st.length&&st[nx].tap){f.stageIdx=nx;f.stageElapsed=0;f.status="ready";
      s.queue=enq(s.queue,f.id,s.defaultPriority);aPlan(s,f)}
    else{const ce=s.sessionSec-f.cycleStart;
      aLog(s,{type:"cycle",id:f.id,lot:f.lot,actual:ce,std:totalSec(f.type,s.durMF,s.durLF),t:s.sessionSec});
      f.lot++;f.stageIdx=0;f.stageElapsed=0;f.cycleStart=s.sessionSec;f.status="running";f.tapCooldown=5}
    return s}
  case"TOGGLE_LF":{
    const f=fc(action.id);if(f.type!=="LF")return state;
    if(f.enabled){if(f.status==="tapping")s.tappingLane=null;
      if(f.status==="ready")s.queue=s.queue.filter(x=>x!==action.id);
      Object.assign(f,{status:"idle",stageIdx:0,stageElapsed:0,cycleStart:null,lot:0,tapCooldown:0})}
    f.enabled=!f.enabled;return s}
  case"START_ALL":
    FURNACE_DEFS.forEach(d=>{const f=s.furnaces[d.id];
      if(f.enabled&&f.status==="idle")s.furnaces={...s.furnaces,[d.id]:{...f,lot:1,cycleStart:s.sessionSec,status:"running"}}});
    return s;
  case"PAUSE_ALL":
    FURNACE_DEFS.forEach(d=>{const f=s.furnaces[d.id];
      if(f.status==="running"||f.status==="ready"||f.status==="tapping"||f.status==="cooling"){
        if(f.status==="tapping")s.tappingLane=null;
        s.furnaces={...s.furnaces,[d.id]:{...f,status:"paused"}}}});
    s.queue=[];return s;
  case"RESET_ALL":return init();
  case"SET_SPEED":return{...s,speed:action.speed};
  case"SET_VIEW":return{...s,activeView:action.view};
  case"TOGGLE_SETTINGS":return{...s,settingsOpen:!s.settingsOpen};
  case"CLEAR_LOG":return{...s,log:[]};
  case"SAVE_SETTINGS":return{...s,durMF:{...action.durMF},durLF:{...action.durLF},defaultPriority:[...action.priority]};
  case"MOVE_QUEUE_UP":{if(action.idx<=0)return state;const q=[...s.queue];
    [q[action.idx],q[action.idx-1]]=[q[action.idx-1],q[action.idx]];return{...s,queue:q}}
  case"MOVE_QUEUE_DOWN":{if(action.idx>=s.queue.length-1)return state;const q=[...s.queue];
    [q[action.idx],q[action.idx+1]]=[q[action.idx+1],q[action.idx]];return{...s,queue:q}}
  case"REORDER_QUEUE":return{...s,queue:action.queue}
  case"GENERATE_PLAN":{
    const existing=s.tapTable.filter(e=>e.status!=="scheduled");
    const maxSeq=existing.reduce((m,e)=>Math.max(m,e.seq),0);
    const entries=[];let seq=maxSeq;
    const{TR=0,KAI=0,CRANK=0}=action.plan;
    const enabledFids=s.defaultPriority.filter(fid=>s.furnaces[fid]?.enabled);
    // distribusi total taps (TR+CRANK+KAI) merata ke semua furnace
    // slot MF3 diisi CRANK>KAI>TR; sisa TR dibagi ke furnace lain agar MF3 tidak numpuk
    const totalTaps=TR+CRANK+KAI;
    const alloc={};enabledFids.forEach(fid=>{alloc[fid]=0;});
    for(let i=0;i<totalTaps;i++)alloc[enabledFids[i%enabledFids.length]]++;
    const mf3On=enabledFids.includes("MF3");
    const mf3Tr=mf3On?Math.max(0,(alloc["MF3"]||0)-CRANK-KAI):0;
    const freeTr=TR-mf3Tr;
    const otherFids=enabledFids.filter(fid=>fid!=="MF3");
    const otherAlloc={};otherFids.forEach(fid=>{otherAlloc[fid]=0;});
    if(otherFids.length>0&&freeTr>0){
      for(let i=0;i<freeTr;i++)otherAlloc[otherFids[i%otherFids.length]]++;}
    const queues=enabledFids.map(fid=>({
      fid,idx:0,
      lots:fid==="MF3"
        ?[...Array(CRANK).fill("CRANK"),...Array(KAI).fill("KAI"),...Array(mf3Tr).fill("TR")]
        :Array(otherAlloc[fid]||0).fill("TR"),
    })).filter(q=>q.lots.length>0);
    // round-robin: 1 tapping per tap-stage, urutan furnace konsisten
    let any=true;
    while(any){
      any=false;
      for(const q of queues){
        if(q.idx>=q.lots.length)continue;
        any=true;
        const fDef=FURNACE_DEFS.find(d=>d.id===q.fid);
        const tapStages=fDef?getStages(fDef.type).filter(st=>st.tap):[{label:null}];
        for(let t=0;t<tapStages.length;t++){
          if(q.idx>=q.lots.length)break;
          const productType=q.lots[q.idx++];
          entries.push({seq:++seq,furnaceId:q.fid,tapLabel:tapStages[t].label,lot:null,status:"scheduled",planTime:null,actualTime:null,productType});
        }
      }
    }
    s.tapTable=[...existing,...entries];s.tapSeq=seq;return s}
  case"CLEAR_PLAN":{
    const kept=s.tapTable.filter(e=>e.status!=="scheduled");
    return{...s,tapTable:kept,tapSeq:kept.reduce((m,e)=>Math.max(m,e.seq),0)}}
  case"REORDER_SCHEDULED":{
    const nonSched=s.tapTable.filter(e=>e.status!=="scheduled");
    const seqs=s.tapTable.filter(e=>e.status==="scheduled").map(e=>e.seq).sort((a,b)=>a-b);
    const reordered=action.newOrder.map((entry,i)=>({...entry,seq:seqs[i]}));
    return{...s,tapTable:[...nonSched,...reordered]}}
  case"SET_SCHEDULED_FURNACE":{
    const idx=s.tapTable.findIndex(e=>e.seq===action.seq&&e.status==="scheduled");
    if(idx<0)return state;
    const t=[...s.tapTable];t[idx]={...t[idx],furnaceId:action.furnaceId};
    return{...s,tapTable:t}}
  case"TICK":{
    const dt=action.dt;let any=false;
    for(const k in s.furnaces){const ff=s.furnaces[k];
      if(ff.status==="running"||ff.status==="tapping"||ff.status==="ready"||ff.status==="cooling"){any=true;break}}
    if(!any)return state;
    s.sessionSec+=dt;s.furnaces={...s.furnaces};s.tapTable=[...s.tapTable];s.log=[...s.log];
    for(const k in s.furnaces){let f=s.furnaces[k];if(!f.enabled)continue;
      if(f.status==="running"){f={...f};s.furnaces[k]=f;const st=getStages(f.type);f.stageElapsed+=dt;
        const sd=durSec(st[f.stageIdx].key,f.type,s.durMF,s.durLF);
        if(f.stageElapsed>=sd){const nx=f.stageIdx+1;
          if(nx>=st.length){f.stageIdx=0;f.stageElapsed=0}
          else if(st[nx].tap){f.stageIdx=nx;f.stageElapsed=0;
            if(f.tapCooldown>0){f.status="cooling"}else{f.status="ready";s.queue=enq([...s.queue],f.id,s.defaultPriority);aPlan(s,f)}}
          else{f.stageIdx=nx;f.stageElapsed=f.stageElapsed-sd}}}
      else if(f.status==="tapping"){f={...f};s.furnaces[k]=f;f.stageElapsed+=dt}}
    if(!s.tappingLane){for(let i=0;i<s.queue.length;i++){
      const qf=s.furnaces[s.queue[i]];
      if(qf&&qf.status==="ready"&&qf.enabled){const id=s.queue[i];
        s.queue=s.queue.filter((_,j)=>j!==i);
        const ff={...s.furnaces[id],status:"tapping"};s.furnaces={...s.furnaces,[id]:ff};
        s.tappingLane=id;mTap(s,id,"tapping");
        aLog(s,{type:"tap_start",id,label:getStages(ff.type)[ff.stageIdx].label,lot:ff.lot,t:s.sessionSec});
        break}}}
    return s}
  default:return state}
}
export function StoreProvider({children}){
  const[state,dispatch]=useReducer(reducer,null,init);
  const sRef=useRef(state);sRef.current=state;const ltRef=useRef(null);
  useEffect(()=>{let r;function lp(now){
    if(ltRef.current===null)ltRef.current=now;
    const rd=Math.min((now-ltRef.current)/1000,0.12);ltRef.current=now;
    const dt=rd*sRef.current.speed;if(dt>0)dispatch({type:"TICK",dt});
    r=requestAnimationFrame(lp)}
    r=requestAnimationFrame(lp);return()=>cancelAnimationFrame(r)},[]);
  return<StoreCtx.Provider value={state}><DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider></StoreCtx.Provider>
}
export function useStore(){return useContext(StoreCtx)}
export function useDispatch(){return useContext(DispatchCtx)}
