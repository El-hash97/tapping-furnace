import{useState}from"react";
import{useStore,useDispatch}from"../store/useStore";
import{PROD_COLORS}from"../data/constants";

const TYPES=[
  {key:"TR",   label:"TR",    shape:"circle"},
  {key:"KAI",  label:"KAI",   shape:"triangle"},
  {key:"CRANK",label:"CRANK", shape:"square"},
];

function TypeIcon({shape,color,size=16}){
  if(shape==="triangle"){
    const h=Math.round(size*0.87);
    return(
      <svg width={size} height={h} style={{flexShrink:0}}>
        <polygon points={`${size/2},0 0,${h} ${size},${h}`} fill={color}/>
      </svg>
    );
  }
  if(shape==="square"){
    return<div style={{width:size,height:size,borderRadius:2,background:color,flexShrink:0}}/>;
  }
  return<div style={{width:size,height:size,borderRadius:"50%",background:color,flexShrink:0}}/>;
}

export default function ProductionPlan(){
  const{tapTable}=useStore();
  const dispatch=useDispatch();
  const[visible,setVisible]=useState(true);
  const[plan,setPlan]=useState({TR:0,KAI:0,CRANK:0});

  const setH=(key,v)=>setPlan(p=>({...p,[key]:Math.max(0,Math.min(50,v))}));

  const total=plan.TR+plan.KAI+plan.CRANK;
  const scheduledCount=tapTable.filter(e=>e.status==="scheduled").length;

  return(
    <div className="bg-surface border-t border-b border-gray-700 flex-shrink-0">
      <div className="flex items-center justify-between px-4 py-1.5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Rencana Produksi</span>
          {scheduledCount>0&&(
            <span className="text-[10px] font-semibold" style={{color:"#818cf8"}}>{scheduledCount} lot terencana</span>
          )}
        </div>
        <button onClick={()=>setVisible(v=>!v)}
          className="ml-4 text-[10px] px-2.5 py-0.5 rounded border border-gray-700 text-gray-400 hover:bg-surface2 hover:text-gray-200 transition-colors flex-shrink-0">
          {visible?"▼ Sembunyikan":"▶ Tampilkan"}
        </button>
      </div>

      {visible&&(
        <div className="px-4 pb-3 flex items-center gap-6 flex-wrap">
          {TYPES.map(t=>{
            const col=PROD_COLORS[t.key];
            const v=plan[t.key];
            return(
              <div key={t.key} className="flex items-center gap-2">
                <TypeIcon shape={t.shape} color={col} size={15}/>
                <span className="text-[12px] font-bold w-10" style={{color:col}}>{t.label}</span>
                <button onClick={()=>setH(t.key,v-1)} disabled={v<=0}
                  className="w-6 h-6 rounded bg-surface2 border border-gray-700 text-gray-400 hover:bg-gray-700 flex items-center justify-center text-[13px] leading-none disabled:opacity-30 disabled:cursor-not-allowed select-none">−</button>
                <span className="w-7 text-center text-[14px] font-extrabold text-gray-100 tabular-nums">{v}</span>
                <button onClick={()=>setH(t.key,v+1)} disabled={v>=50}
                  className="w-6 h-6 rounded bg-surface2 border border-gray-700 text-gray-400 hover:bg-gray-700 flex items-center justify-center text-[13px] leading-none disabled:opacity-30 disabled:cursor-not-allowed select-none">+</button>
                <span className="text-[9px] text-gray-600 tabular-nums w-8">={v} lot</span>
              </div>
            );
          })}

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            <span className="text-[11px] text-gray-500">
              Total: <span className="font-extrabold tabular-nums text-gray-200">{total}</span> lot
            </span>
            {scheduledCount>0&&(
              <button onClick={()=>dispatch({type:"CLEAR_PLAN"})}
                className="px-2.5 py-1 text-[10px] font-semibold rounded-md border border-red-800/60 text-red-400 hover:bg-red-900/30 transition-colors">
                Hapus Plan
              </button>
            )}
            <button onClick={()=>dispatch({type:"GENERATE_PLAN",plan})} disabled={total===0}
              className="px-3 py-1 text-[11px] font-bold rounded-md bg-indigo-700 hover:bg-indigo-600 text-white border border-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              ⚡ Generate Urutan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
