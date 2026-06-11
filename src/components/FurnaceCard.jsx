import{useStore,useDispatch}from"../store/useStore";
import{getStages,durSec,totalSec,fmtMSS,STATUS_LABELS}from"../data/constants";
function gP(f,mf,lf){if(f.status==="idle")return 0;const st=getStages(f.type);let d=0;
  for(let i=0;i<f.stageIdx;i++)d+=durSec(st[i].key,f.type,mf,lf);
  const c=durSec(st[f.stageIdx].key,f.type,mf,lf);return Math.min(1,(d+Math.min(f.stageElapsed,c))/totalSec(f.type,mf,lf))}
function fC(f,mf,lf){if(f.status==="idle"||f.status==="paused")return"fc-gray";
  const st=getStages(f.type);if(f.status==="tapping"&&f.stageElapsed>durSec(st[f.stageIdx].key,f.type,mf,lf))return"fc-overtime";
  if(f.status==="tapping")return"fc-tapping";if(f.status==="ready")return"fc-green";
  const p=gP(f,mf,lf);return p<0.34?"fc-orange":p<0.67?"fc-yellow":"fc-lime"}
function dC(f,i){if(i<f.stageIdx)return"bg-green-500";
  if(i>f.stageIdx)return getStages(f.type)[i].tap?"bg-teal-900 border border-teal-700":"bg-gray-800 border border-gray-700";
  return f.status==="ready"?"bg-green-400":f.status==="tapping"?"bg-emerald-500":f.status==="cooling"?"bg-amber-400":"bg-orange-500"}
const bM={idle:"border-gray-700",running:"border-orange-500 shadow-[0_0_14px_rgba(249,115,22,0.25)]",
  paused:"border-gray-600",ready:"border-green-500 animate-ready",
  tapping:"border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.45)]",
  cooling:"border-amber-500 shadow-[0_0_14px_rgba(245,158,11,0.25)]"};
const sM={idle:"bg-gray-700 text-gray-400",running:"bg-red-900/50 text-orange-400",
  paused:"bg-gray-700 text-gray-400",ready:"bg-green-900/50 text-green-400",tapping:"bg-emerald-900/50 text-emerald-400",
  cooling:"bg-amber-900/50 text-amber-400"};

export default function FurnaceCard({def}){
  const{furnaces,sessionSec,durMF,durLF}=useStore();const dispatch=useDispatch();
  const f=furnaces[def.id],st=getStages(def.type),idle=f.status==="idle";
  const pct=Math.round(gP(f,durMF,durLF)*100);
  const sd=durSec(st[Math.min(f.stageIdx,st.length-1)].key,def.type,durMF,durLF);
  const sOT=!idle&&f.stageElapsed>sd;
  const cEl=!idle&&f.cycleStart!==null?sessionSec-f.cycleStart:0;
  const cT=totalSec(def.type,durMF,durLF),cOT=cEl>cT;
  let cm=0;const segs=st.slice(0,-1).map((s,i)=>{cm+=durSec(s.key,def.type,durMF,durLF);
    return<div key={i} className="absolute left-0 right-0 h-px bg-white/25" style={{bottom:(cm/cT*100).toFixed(2)+"%"}}/>});

  return(
    <div className={`bg-surface border-2 rounded-2xl p-4 w-[240px] flex flex-col gap-2 transition-all duration-300 ${bM[f.status]||"border-gray-700"}${f.enabled?"":" opacity-40"}`}>
      <div className="flex items-start justify-between">
        <div><div className="text-2xl font-extrabold text-gray-100">{def.id}</div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${def.type==="MF"?"bg-purple-500/15 text-purple-400 border border-purple-500/30":"bg-sky-600/15 text-sky-300 border border-sky-500/30"}`}>{def.type}</span></div>
        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-lg uppercase ${sM[f.status]||""}`}>{STATUS_LABELS[f.status]||""}{f.status==="cooling"&&f.tapCooldown>0?` -${f.tapCooldown}`:""}</span></div>
      <div className="flex justify-between items-center text-[11px] min-h-[16px]">
        {!idle&&f.cycleStart!==null?<><span className="text-gray-500 font-semibold">Siklus #{f.lot}</span>
          <span className={`tabular-nums ${cOT?"text-red-500 font-bold":"text-gray-500"}`}>{fmtMSS(cEl)}/{fmtMSS(cT)}
            {cOT&&<span className="text-red-500"> +{fmtMSS(cEl-cT)}</span>}</span></>:<span>&nbsp;</span>}</div>
      <div className="flex flex-col items-center gap-1.5"><div>
        <div className="w-9 h-3 rounded-t bg-gray-800 border-2 border-white/80 border-b-0 mx-auto"/>
        <div className="w-[110px] h-[230px] border-2 border-white/80 rounded-sm bg-gray-950 relative overflow-hidden">
          <div className={`absolute bottom-0 left-0 right-0 transition-[height] duration-200 rounded-b-sm ${fC(f,durMF,durLF)}`} style={{height:pct+"%"}}/>
          <div className="absolute inset-0 pointer-events-none">{segs}</div></div></div>
        <div className="text-lg font-extrabold text-gray-100 tabular-nums">{pct}%</div></div>
      <div className="text-center">
        <div className="text-[12px] font-bold text-gray-100 truncate">{idle?"—":st[f.stageIdx].label}</div>
        <div className={`text-[11px] tabular-nums ${sOT?"text-red-500 font-bold":"text-gray-500"}`}>{idle?"—":`${fmtMSS(f.stageElapsed)} / ${fmtMSS(sd)}`}</div></div>
      <div className="flex flex-wrap gap-1.5 justify-center">{st.map((s,i)=><div key={i} className={`w-2.5 h-2.5 rounded-full ${dC(f,i)}`} title={s.label}/>)}</div>
      {def.type==="LF"&&<div className="flex items-center justify-center gap-2 text-[11px] text-gray-500">
        <label className="relative w-9 h-5 cursor-pointer"><input type="checkbox" checked={f.enabled} onChange={()=>dispatch({type:"TOGGLE_LF",id:def.id})} className="sr-only peer"/>
          <div className="absolute inset-0 bg-gray-700 rounded-full peer-checked:bg-green-900 peer-checked:border peer-checked:border-green-500 transition"/>
          <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-gray-500 rounded-full peer-checked:translate-x-4 peer-checked:bg-green-500 transition"/></label>
        <span>{f.enabled?"ON":"OFF"}</span></div>}
      <div className="flex gap-1.5">
        <button onClick={()=>dispatch({type:"START_FURNACE",id:def.id})} className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-green-700 hover:bg-green-600 text-white border border-green-600">{"▶"}</button>
        <button onClick={()=>dispatch({type:"PAUSE_FURNACE",id:def.id})} className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-yellow-700 hover:bg-yellow-600 text-white border border-yellow-600">{"⏸"}</button>
        <button onClick={()=>dispatch({type:"RESET_FURNACE",id:def.id})} className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-red-700 hover:bg-red-600 text-white border border-red-600">{"↺"}</button></div>
      <button onClick={()=>dispatch({type:"DONE_FURNACE",id:def.id})} disabled={f.status!=="tapping"}
        className={`w-full py-2 text-[12px] font-bold rounded-lg border transition-all ${f.status==="tapping"?"bg-emerald-800 border-emerald-500 text-emerald-300 hover:bg-emerald-700 cursor-pointer":"bg-surface2 border-gray-700 text-gray-600 opacity-40 cursor-not-allowed"}`}>{"✓"} DONE</button>
    </div>);
}
