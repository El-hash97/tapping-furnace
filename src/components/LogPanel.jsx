import{useStore,useDispatch}from"../store/useStore";
import{fmtHMS,fmtMSS}from"../data/constants";
export default function LogPanel(){
  const{log}=useStore();const dispatch=useDispatch();
  return(
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-950">
      <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-gray-700">
        <h2 className="text-sm font-bold text-gray-100">Log Tapping</h2>
        <div className="flex gap-2 items-center">
          <span className="text-[11px] text-gray-500">{log.length} entri</span>
          <button onClick={()=>dispatch({type:"CLEAR_LOG"})} className="px-2 py-0.5 text-[11px] font-semibold rounded bg-surface2 border border-gray-700 text-gray-400 hover:text-gray-200">Hapus Semua</button></div></div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {log.length===0?<div className="text-center text-gray-600 text-sm py-12">Belum ada aktivitas</div>
        :log.map((e,i)=>{const t=fmtHMS(e.t);
          if(e.type==="tap_start")return<div key={i} className="p-2 bg-surface2 rounded border-l-[3px] border-green-500 text-xs"><span className="text-gray-500 tabular-nums mr-1">{t}</span>{e.id} mulai <b>{e.label}</b> (Siklus #{e.lot})</div>;
          if(e.type==="tap_done"){const ot=e.elapsed>e.std;return<div key={i} className="p-2 bg-surface2 rounded border-l-[3px] border-blue-500 text-xs"><span className="text-gray-500 tabular-nums mr-1">{t}</span>{e.id} selesai <b>{e.label}</b>{ot&&<span className="text-red-500 ml-1">+{fmtMSS(e.elapsed-e.std)} telat</span>}</div>}
          if(e.type==="cycle"){const df=e.actual-e.std,sg=df>=0?"+":"-",cl=df<=120?"text-green-500":"text-orange-500";
            return<div key={i} className="p-2 bg-surface2 rounded border-l-[3px] border-purple-500 text-xs"><span className="text-gray-500 tabular-nums mr-1">{t}</span>{e.id} <b>siklus #{e.lot} selesai</b><div className="text-[10px] text-gray-500 mt-0.5">Aktual: {fmtHMS(e.actual)} | Standar: {fmtHMS(e.std)} | <span className={cl}>{sg}{fmtMSS(Math.abs(df))}</span></div></div>}
          return null})}</div></div>);
}
