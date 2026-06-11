import{useState,useEffect}from"react";
import{useStore,useDispatch}from"../store/useStore";
import{STAGE_META,MF_STAGES,LF_STAGES,FURNACE_DEFS}from"../data/constants";
export default function SettingsModal(){
  const{settingsOpen,durMF,durLF,defaultPriority}=useStore();const dispatch=useDispatch();
  const[tab,setTab]=useState("dur");
  const[lMF,sLMF]=useState({...durMF});const[lLF,sLLF]=useState({...durLF});const[lP,sLP]=useState([...defaultPriority]);
  useEffect(()=>{if(settingsOpen){sLMF({...durMF});sLLF({...durLF});sLP([...defaultPriority])}},[settingsOpen]);
  if(!settingsOpen)return null;
  const mfT=MF_STAGES.reduce((s,st)=>s+(lMF[st.key]||0),0);
  const lfT=LF_STAGES.reduce((s,st)=>s+(lLF[st.key]||0),0);
  const mp=(i,d)=>{const t=i+d;if(t<0||t>=lP.length)return;const n=[...lP];[n[i],n[t]]=[n[t],n[i]];sLP(n)};
  const save=()=>{dispatch({type:"SAVE_SETTINGS",durMF:lMF,durLF:lLF,priority:lP});dispatch({type:"TOGGLE_SETTINGS"})};
  const inp=(val,key,setter)=><input type="number" min="0.5" max="999" step="0.5" value={val}
    onChange={e=>setter(p=>({...p,[key]:parseFloat(e.target.value)||0}))}
    className="w-14 bg-surface2 border border-gray-700 rounded px-1.5 py-1 text-right text-gray-300 text-xs focus:border-blue-500 focus:outline-none"/>;
  return(
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={()=>dispatch({type:"TOGGLE_SETTINGS"})}>
      <div className="bg-surface border border-gray-700 rounded-xl w-[500px] max-h-[85vh] flex flex-col shadow-2xl" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-700">
          <h2 className="text-sm font-bold text-gray-100">{"⚙"} Pengaturan</h2>
          <button onClick={()=>dispatch({type:"TOGGLE_SETTINGS"})} className="text-gray-500 hover:text-gray-300 text-lg px-1">{"×"}</button></div>
        <div className="flex border-b border-gray-700">
          {["dur","priority"].map(t=><button key={t} onClick={()=>setTab(t)}
            className={`flex-1 py-2 text-xs font-semibold border-b-2 transition-all ${tab===t?"text-gray-100 border-blue-500":"text-gray-500 border-transparent hover:text-gray-300"}`}>
            {t==="dur"?"Durasi Tahap":"Prioritas Antrian"}</button>)}</div>
        <div className="flex-1 overflow-y-auto p-4">
          {tab==="dur"?<><table className="w-full text-xs"><thead><tr className="text-gray-500">
            <th className="text-left py-1 px-2 font-bold uppercase text-[10px]">Tahap</th>
            <th className="text-right py-1 px-2 font-bold uppercase text-[10px]">MF (menit)</th>
            <th className="text-right py-1 px-2 font-bold uppercase text-[10px]">LF (menit)</th></tr></thead>
            <tbody>{STAGE_META.map(sm=><tr key={sm.key} className="border-t border-gray-700/50">
              <td className="py-1.5 px-2">{sm.label}</td>
              <td className="py-1.5 px-2 text-right">{inp(lMF[sm.key],sm.key,sLMF)}</td>
              <td className="py-1.5 px-2 text-right">{sm.lf?inp(lLF[sm.key],sm.key,sLLF):<span className="text-gray-600">{"—"}</span>}</td>
            </tr>)}</tbody></table>
            <div className="flex gap-4 mt-2 text-[11px] text-gray-500 px-2">
              <span>Total MF: <b className="text-gray-300">{mfT.toFixed(1)} menit</b></span>
              <span>Total LF: <b className="text-gray-300">{lfT.toFixed(1)} menit</b></span></div></>
          :<><p className="text-[10px] text-gray-500 mb-3">Urutan default saat furnace masuk antrian tapping. Posisi atas = prioritas lebih tinggi.</p>
            <div className="space-y-1">{lP.map((id,i)=>{const def=FURNACE_DEFS.find(d=>d.id===id);
              return<div key={id} className="flex items-center gap-2 p-2 bg-surface2 border border-gray-700 rounded">
                <span className="text-[11px] font-bold text-gray-500 min-w-[18px]">{i+1}</span>
                <span className="text-sm font-bold text-gray-100 flex-1">{id} <span className="text-[10px] text-gray-500">{def.type}</span></span>
                <div className="flex gap-1">
                  <button onClick={()=>mp(i,-1)} disabled={i===0} className="w-5 h-5 border border-gray-700 rounded text-[10px] text-gray-500 flex items-center justify-center hover:bg-surface disabled:opacity-25">{"▲"}</button>
                  <button onClick={()=>mp(i,1)} disabled={i===lP.length-1} className="w-5 h-5 border border-gray-700 rounded text-[10px] text-gray-500 flex items-center justify-center hover:bg-surface disabled:opacity-25">{"▼"}</button>
                </div></div>})}</div></>}</div>
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-gray-700">
          <button onClick={()=>dispatch({type:"TOGGLE_SETTINGS"})} className="px-3 py-1.5 text-xs font-semibold rounded bg-surface2 border border-gray-700 text-gray-400 hover:text-gray-200">Batal</button>
          <button onClick={save} className="px-3 py-1.5 text-xs font-semibold rounded bg-green-700 border border-green-600 text-white hover:bg-green-600">Simpan</button>
        </div></div></div>);
}
