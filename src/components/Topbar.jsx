import{useStore,useDispatch}from"../store/useStore";
import{fmtHMS}from"../data/constants";
const speeds=[1,5,30,60];
export default function Topbar(){
  const{speed,sessionSec,activeView,settingsOpen}=useStore();
  const dispatch=useDispatch();
  const bc=(label,type,cls)=><button onClick={()=>dispatch({type})} className={`px-3 py-1 text-xs font-semibold rounded-md text-white border ${cls}`}>{label}</button>;
  const nv=(v,label)=><button onClick={()=>dispatch({type:"SET_VIEW",view:v})}
    className={`px-2.5 py-1 text-[11px] font-semibold rounded border transition-all ${activeView===v?"bg-blue-600/20 border-blue-500/50 text-blue-400":"bg-surface2 border-gray-700 text-gray-400 hover:text-gray-200"}`}>{label}</button>;
  return(
    <header className="flex items-center gap-3 px-4 py-1.5 bg-surface border-b border-gray-700 flex-shrink-0 flex-wrap">
      <div className="flex-shrink-0">
        <h1 className="text-sm font-bold text-gray-100">Furnace Tapping Tracker</h1>
        <p className="text-[10px] text-gray-500">Casting Division — Melting, Pouring &amp; Analysis · EPSD Sunter 2</p></div>
      <div className="flex gap-1.5 flex-1 justify-center flex-wrap">
        {bc("▶ Start Semua","START_ALL","bg-green-700 hover:bg-green-600 border-green-600")}
        {bc("⏸ Pause Semua","PAUSE_ALL","bg-yellow-700 hover:bg-yellow-600 border-yellow-600")}
        {bc("↺ Reset Semua","RESET_ALL","bg-red-700 hover:bg-red-600 border-red-600")}</div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex gap-1">{speeds.map(sp=>
          <button key={sp} onClick={()=>dispatch({type:"SET_SPEED",speed:sp})}
            className={`px-2 py-1 text-[11px] font-bold rounded border transition-all ${speed===sp?"bg-blue-600 border-blue-500 text-white":"bg-surface2 border-gray-700 text-gray-500 hover:text-gray-300"}`}>{sp}×</button>
        )}</div>
        <div className="flex gap-1">
          {nv("dashboard","Dashboard")}{nv("log","Log Tapping")}
          <button onClick={()=>dispatch({type:"TOGGLE_SETTINGS"})}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded border transition-all ${settingsOpen?"bg-blue-600/20 border-blue-500/50 text-blue-400":"bg-surface2 border-gray-700 text-gray-400 hover:text-gray-200"}`}>{"⚙"} Pengaturan</button></div>
        <div className="font-mono text-sm font-bold text-blue-400 min-w-[76px] tracking-wider text-right">{fmtHMS(sessionSec)}</div>
      </div>
    </header>);
}
