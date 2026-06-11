import{useState,useRef,useEffect}from"react";
import{useStore,useDispatch}from"../store/useStore";
import{FURNACE_COLORS,FURNACE_SHORT,PROD_COLORS,fmtHMS,getStages,durSec,fmtMSS,FURNACE_DEFS}from"../data/constants";

// Renders the product-type shape: circle=TR, triangle=KAI, square=CRANK
function ProdShape({type,size,label,dim,animated,isOver}){
  const col=PROD_COLORS[type]||"#888";
  const opacity=dim?0.3:1;
  const fs=Math.max(9,Math.round(size*0.38));
  const animCls=animated?"animate-tap-ball":"";
  const overStyle=isOver?{outline:"2px solid #818cf8",outlineOffset:1}:{};

  if(type==="KAI"){
    const h=Math.round(size*0.87);
    return(
      <div style={{position:"relative",width:size,height:h,opacity,flexShrink:0}} className={animCls}>
        <svg width={size} height={h} style={{position:"absolute",top:0,left:0}}>
          <polygon points={`${size/2},0 0,${h} ${size},${h}`} fill={col}
            stroke={isOver?"#818cf8":"none"} strokeWidth={isOver?2:0}/>
        </svg>
        {label!=null&&(
          <div style={{position:"absolute",top:"52%",left:"50%",transform:"translate(-50%,-50%)",
            fontSize:fs,fontWeight:800,color:"#000",lineHeight:1}}>{label}</div>
        )}
      </div>
    );
  }
  if(type==="CRANK"){
    return(
      <div style={{width:size,height:size,borderRadius:3,background:col,opacity,
        display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:fs,fontWeight:800,color:"#000",flexShrink:0,...overStyle}}
        className={animCls}>
        {label!=null&&label}
      </div>
    );
  }
  // TR or unknown → circle
  return(
    <div style={{width:size,height:size,borderRadius:"50%",background:col,opacity,
      display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:fs,fontWeight:800,color:"#000",flexShrink:0,...overStyle}}
      className={animCls}>
      {label!=null&&label}
    </div>
  );
}

export default function TappingTable(){
  const{tapTable,queue,furnaces,tappingLane,durMF,durLF}=useStore();
  const dispatch=useDispatch();
  const[visible,setVisible]=useState(true);
  // drag state for active-plan entries (keyed by furnaceId)
  const[dragId,setDragId]=useState(null);
  const[overId,setOverId]=useState(null);
  // drag state for scheduled entries (keyed by seq)
  const[dragSchedSeq,setDragSchedSeq]=useState(null);
  const[overSchedSeq,setOverSchedSeq]=useState(null);
  const[editingSchedSeq,setEditingSchedSeq]=useState(null);
  const ref=useRef(null);

  useEffect(()=>{if(ref.current)ref.current.scrollLeft=ref.current.scrollWidth},[tapTable.length]);

  const done=tapTable.filter(e=>e.status==="done").length;
  const actual=tapTable.filter(e=>e.status!=="scheduled").length;
  const tf=tappingLane?furnaces[tappingLane]:null;
  let tInfo=null;
  if(tf){
    const st=getStages(tf.type);
    const sd=durSec(st[tf.stageIdx].key,tf.type,durMF,durLF);
    const ot=tf.stageElapsed>sd;
    tInfo={id:tappingLane,label:st[tf.stageIdx].label,ot,d:ot?"+"+fmtMSS(tf.stageElapsed-sd)+" telat":"sisa "+fmtMSS(sd-tf.stageElapsed)};
  }

  const doneAndTapping=tapTable.filter(e=>e.status==="done"||e.status==="tapping");
  const planByQueue=queue.map((fid,qi)=>{
    const entry=tapTable.find(e=>e.furnaceId===fid&&e.status==="plan");
    return entry?{...entry,queuePos:qi+1}:null;
  }).filter(Boolean);
  const scheduledItems=tapTable.filter(e=>e.status==="scheduled").sort((a,b)=>a.seq-b.seq);
  const displayItems=[...doneAndTapping,...planByQueue,...scheduledItems];

  // plan entry (furnaceId-keyed) drag handlers
  const handleDragStart=(e,fid)=>{setDragId(fid);e.dataTransfer.effectAllowed="move"};
  const handleDragOver=(e,fid)=>{e.preventDefault();e.dataTransfer.dropEffect="move";if(fid!==overId)setOverId(fid)};
  const handleDrop=(e,targetFid)=>{
    e.preventDefault();
    if(!dragId||dragId===targetFid){setDragId(null);setOverId(null);return}
    const nq=[...queue];
    const fi=nq.indexOf(dragId),ti=nq.indexOf(targetFid);
    if(fi<0||ti<0){setDragId(null);setOverId(null);return}
    nq.splice(fi,1);nq.splice(ti,0,dragId);
    dispatch({type:"REORDER_QUEUE",queue:nq});
    setDragId(null);setOverId(null);
  };
  const handleDragEnd=()=>{setDragId(null);setOverId(null)};

  // scheduled entry (seq-keyed) drag handlers
  const handleSchedDragStart=(e,seq)=>{setDragSchedSeq(seq);setEditingSchedSeq(null);e.dataTransfer.effectAllowed="move"};
  const handleSchedDragOver=(e,seq)=>{e.preventDefault();e.dataTransfer.dropEffect="move";if(seq!==overSchedSeq)setOverSchedSeq(seq)};
  const handleSchedDrop=(e,targetSeq)=>{
    e.preventDefault();
    if(!dragSchedSeq||dragSchedSeq===targetSeq){setDragSchedSeq(null);setOverSchedSeq(null);return}
    const sched=scheduledItems;
    const fi=sched.findIndex(x=>x.seq===dragSchedSeq);
    const ti=sched.findIndex(x=>x.seq===targetSeq);
    if(fi<0||ti<0){setDragSchedSeq(null);setOverSchedSeq(null);return}
    const newOrder=[...sched];
    newOrder.splice(fi,1);
    newOrder.splice(ti,0,sched[fi]);
    dispatch({type:"REORDER_SCHEDULED",newOrder});
    setDragSchedSeq(null);setOverSchedSeq(null);
  };
  const handleSchedDragEnd=()=>{setDragSchedSeq(null);setOverSchedSeq(null)};

  const ROW={no:"h-[28px]",plan:"h-[56px]",actual:"h-[36px]"};

  return(
    <div className="border-t border-gray-700 bg-surface flex flex-col flex-shrink-0">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-gray-700 flex-shrink-0">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Urutan Tapping</span>
          {actual>0&&<span className="text-[10px] text-gray-500">Done: {done}/{actual}</span>}
          {scheduledItems.length>0&&<span className="text-[10px] text-gray-500">Rencana: {scheduledItems.length}</span>}
          {tInfo&&(
            <span className={`text-[10px] font-bold flex items-center gap-1.5 ${tInfo.ot?"text-red-400":"text-emerald-400"}`}>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-current animate-ping flex-shrink-0"/>
              {tInfo.id} — {tInfo.label} —{" "}
              <span className={tInfo.ot?"text-red-400":"text-gray-400"}>{tInfo.d}</span>
            </span>
          )}
          {!tappingLane&&<span className="text-[10px] text-green-500 font-semibold">✓ Jalur Bebas</span>}
          {(planByQueue.length>0||scheduledItems.length>0)&&(
            <span className="text-[10px] text-gray-500 italic">drag bola untuk ubah urutan</span>
          )}
        </div>
        <button onClick={()=>setVisible(v=>!v)}
          className="ml-4 text-[10px] px-2.5 py-0.5 rounded border border-gray-700 text-gray-400 hover:bg-surface2 hover:text-gray-200 transition-colors select-none flex-shrink-0">
          {visible?"▼ Sembunyikan":"▶ Tampilkan"}
        </button>
      </div>

      {editingSchedSeq!==null&&(
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-amber-700/40 bg-amber-950/30 flex-shrink-0 flex-wrap">
          <span className="text-[10px] text-amber-400 font-semibold flex-shrink-0">Ubah furnace tap #{editingSchedSeq}:</span>
          {FURNACE_DEFS.filter(d=>furnaces[d.id]?.enabled).map(d=>(
            <button key={d.id}
              onClick={()=>{dispatch({type:"SET_SCHEDULED_FURNACE",seq:editingSchedSeq,furnaceId:d.id});setEditingSchedSeq(null);}}
              className="text-[10px] font-bold px-2 py-0.5 rounded border transition-all hover:opacity-80"
              style={{color:FURNACE_COLORS[d.id],borderColor:FURNACE_COLORS[d.id]+"60",background:FURNACE_COLORS[d.id]+"20"}}>
              {d.id}
            </button>
          ))}
          <button onClick={()=>setEditingSchedSeq(null)} className="text-[10px] text-gray-500 hover:text-gray-300 ml-1">✕ Batal</button>
        </div>
      )}

      {visible&&(
        <div className="flex overflow-hidden h-[120px]">
          <div className="flex flex-col flex-shrink-0 w-14 border-r-2 border-gray-700 bg-surface z-10">
            <div className={`${ROW.no} flex items-center justify-center text-[9px] font-bold text-gray-500 uppercase border-b border-gray-700 bg-surface2`}>No</div>
            <div className={`${ROW.plan} flex items-center justify-center text-[9px] font-bold text-gray-500 uppercase border-b border-gray-700`}>Plan</div>
            <div className={`${ROW.actual} flex items-center justify-center text-[9px] font-bold text-gray-500 uppercase border-b border-gray-700`}>Actual</div>
          </div>

          <div ref={ref} className="flex overflow-x-auto flex-1 min-w-0">
            {displayItems.length===0
              ?<div className="flex items-center justify-center text-gray-600 text-[11px] px-5 w-full">Belum ada tapping</div>
              :displayItems.map((e,idx)=>{
                const fcol=FURNACE_COLORS[e.furnaceId]||"#888";
                const sid=FURNACE_SHORT[e.furnaceId]||"?";
                const isT=e.status==="tapping",isD=e.status==="done",isP=e.status==="plan";
                const isSched=e.status==="scheduled";
                const hasProd=!!e.productType;

                // plan drag state
                const isDraggingPlan=isP&&dragId===e.furnaceId;
                const isPlanOver=isP&&overId===e.furnaceId&&dragId!==e.furnaceId;
                // scheduled drag state
                const isDraggingSched=isSched&&dragSchedSeq===e.seq;
                const isSchedOver=isSched&&overSchedSeq===e.seq&&dragSchedSeq!==e.seq;

                const prevStatus=idx>0?displayItems[idx-1].status:null;
                const isPlanSep=isP&&prevStatus&&prevStatus!=="plan";
                const isSchedSep=isSched&&prevStatus&&prevStatus!=="scheduled";

                return(
                  <div key={e.seq}
                    className={`flex flex-col flex-shrink-0 border-r transition-all duration-100
                      ${(isP||isSched)?"min-w-[52px]":"min-w-[44px]"}
                      ${(idx+1)%10===0?"border-r-2 border-gray-600":"border-gray-700"}
                      ${isDraggingPlan||isDraggingSched?"opacity-25 scale-95":""}
                      ${isPlanOver?"bg-indigo-900/50 border-l-2 border-l-indigo-400":""}
                      ${isSchedOver?"bg-indigo-900/30 border-l-2 border-l-indigo-600":""}
                      ${isPlanSep?"border-l-2 border-l-gray-400":""}
                      ${isSchedSep?"border-l-2 border-l-indigo-900/60":""}`}>

                    {/* No row */}
                    <div className={`${ROW.no} flex items-center justify-center text-[10px] font-bold bg-surface2 border-b border-gray-700 ${isSched?"text-indigo-800/60":"text-gray-500"}`}>
                      {e.seq}
                    </div>

                    {/* Plan row */}
                    <div
                      className={`${ROW.plan} flex items-center justify-center border-b border-gray-700
                        ${isP?"cursor-grab active:cursor-grabbing select-none":""}
                        ${isSched?"cursor-grab active:cursor-grabbing select-none":""}`}
                      draggable={isP||isSched}
                      onDragStart={ev=>isP?handleDragStart(ev,e.furnaceId):isSched?handleSchedDragStart(ev,e.seq):null}
                      onDragOver={ev=>isP?handleDragOver(ev,e.furnaceId):isSched?handleSchedDragOver(ev,e.seq):null}
                      onDrop={ev=>isP?handleDrop(ev,e.furnaceId):isSched?handleSchedDrop(ev,e.seq):null}
                      onDragEnd={isP?handleDragEnd:isSched?handleSchedDragEnd:undefined}>

                      {isP?(
                        <div className="flex flex-col items-center gap-0.5">
                          {hasProd?(
                            <ProdShape type={e.productType} size={32} label={e.queuePos} isOver={isPlanOver}
                              title={`${e.productType} — ${e.furnaceId} ${e.tapLabel}`}/>
                          ):(
                            <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center font-extrabold text-black text-sm
                              ${isPlanOver?"ring-2 ring-indigo-400 ring-offset-1 ring-offset-gray-900":""}`}
                              style={{background:fcol}}>
                              {e.queuePos}
                            </div>
                          )}
                          <span className="text-[9px] font-semibold leading-none"
                            style={{color:hasProd?PROD_COLORS[e.productType]:fcol}}>{e.furnaceId}</span>
                        </div>
                      ):isSched?(
                        <div className="flex flex-col items-center gap-0.5">
                          <ProdShape type={e.productType} size={30} dim={true} isOver={isSchedOver}/>
                          <span
                            className={`text-[9px] font-bold leading-none cursor-pointer hover:opacity-100 select-none ${editingSchedSeq===e.seq?"opacity-100 underline decoration-dotted":"opacity-60"}`}
                            style={{color:e.furnaceId?FURNACE_COLORS[e.furnaceId]||"#888":"#6b7280"}}
                            title="Klik untuk ubah furnace"
                            onClick={ev=>{ev.stopPropagation();setEditingSchedSeq(editingSchedSeq===e.seq?null:e.seq);}}>
                            {e.furnaceId||"+ fid"}
                          </span>
                          {e.tapLabel&&(
                            <span className="text-[8px] leading-none text-gray-600 tabular-nums">
                              {e.tapLabel==="Tapping 1"?"T1":e.tapLabel==="Tapping 2"?"T2":e.tapLabel}
                            </span>
                          )}
                        </div>
                      ):(
                        // done / tapping
                        hasProd?(
                          <ProdShape type={e.productType} size={28} dim={isD} animated={isT}
                            label={isT?sid:null}/>
                        ):(
                          <div className={`w-[28px] h-[28px] rounded-full flex items-center justify-center text-xs font-extrabold text-black
                            ${isD?"opacity-35":""}${isT?" animate-tap-ball":""}`}
                            style={{background:fcol}}>
                            {sid}
                          </div>
                        )
                      )}
                    </div>

                    {/* Actual row */}
                    <div className={`${ROW.actual} flex items-center justify-center border-b border-gray-700`}>
                      {isD&&(
                        <div className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-xs font-extrabold text-black"
                          style={{background:fcol}}
                          title={`${e.furnaceId} @ ${fmtHMS(e.actualTime)}`}>
                          {sid}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>
      )}
    </div>
  );
}
