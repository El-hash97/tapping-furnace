import{useStore,useDispatch}from"../store/useStore";
import{getStages,durSec,fmtMSS}from"../data/constants";
export default function QueuePanel(){
  const{furnaces,tappingLane,queue,durMF,durLF}=useStore();const dispatch=useDispatch();
  return(
    <div className="flex flex-col border-l border-gray-700 w-[240px] flex-shrink-0 overflow-hidden bg-gray-950">
      <div className="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider bg-surface border-b border-gray-700">Antrian Tapping</div>
      <div className="p-1.5 overflow-y-auto flex-1">
        {tappingLane?(()=>{const tf=furnaces[tappingLane],st=getStages(tf.type);
          const sd=durSec(st[tf.stageIdx].key,tf.type,durMF,durLF),ot=tf.stageElapsed>sd;
          const d=ot?"+"+fmtMSS(tf.stageElapsed-sd)+" telat":"sisa "+fmtMSS(sd-tf.stageElapsed);
          return(<div className="bg-emerald-900/15 border border-emerald-600 rounded-md p-2 mb-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-tap-ball flex-shrink-0"/>
            <div><div className="text-sm font-bold text-emerald-400">{tf.id} <span className="text-[10px] text-gray-500">Siklus #{tf.lot}</span></div>
              <div className="text-[10px] text-gray-500">{st[tf.stageIdx].label} {"—"} {ot?<span className="text-red-500">{d}</span>:d}</div></div>
          </div>)})():<div className="text-center text-green-500 text-[11px] font-bold py-1.5">{"✓"} Jalur Bebas</div>}
        {queue.length===0?<div className="text-center text-gray-600 text-[10px] py-2">Tidak ada antrian</div>
        :queue.map((id,i)=>{const f=furnaces[id],st=getStages(f.type);
          return(<div key={id+i} className="flex items-center gap-1.5 p-1.5 bg-surface2 border border-gray-700 rounded mb-1">
            <div className="text-[10px] font-bold text-gray-500 min-w-[14px]">{i+1}</div>
            <div className="flex-1"><div className="text-xs font-semibold text-gray-100">{f.id}</div>
              <div className="text-[9px] text-gray-500">{st[f.stageIdx].label}</div></div>
            <div className="flex flex-col gap-0.5">
              <button onClick={()=>dispatch({type:"MOVE_QUEUE_UP",idx:i})} disabled={i===0} className="w-4 h-4 border border-gray-700 rounded text-[8px] text-gray-500 flex items-center justify-center hover:bg-surface disabled:opacity-25">{"▲"}</button>
              <button onClick={()=>dispatch({type:"MOVE_QUEUE_DOWN",idx:i})} disabled={i===queue.length-1} className="w-4 h-4 border border-gray-700 rounded text-[8px] text-gray-500 flex items-center justify-center hover:bg-surface disabled:opacity-25">{"▼"}</button>
            </div></div>)})}</div></div>);
}
