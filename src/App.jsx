import{StoreProvider,useStore}from"./store/useStore";
import{FURNACE_DEFS}from"./data/constants";
import Topbar from"./components/Topbar";
import FurnaceCard from"./components/FurnaceCard";
import TappingTable from"./components/TappingTable";
import ProductionPlan from"./components/ProductionPlan";
import LogPanel from"./components/LogPanel";
import SettingsModal from"./components/SettingsModal";

function AppContent(){
  const{activeView}=useStore();
  return(
    <div className="h-screen flex flex-col overflow-hidden">
      <Topbar/>
      <div className="flex flex-1 overflow-hidden">
        {activeView==="dashboard"?(
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 flex flex-wrap gap-5 p-5 justify-center content-start overflow-y-auto">
              {FURNACE_DEFS.map(d=><FurnaceCard key={d.id} def={d}/>)}
            </div>
            <ProductionPlan/>
            <TappingTable/>
          </div>
        ):<LogPanel/>}
      </div>
      <SettingsModal/>
    </div>);
}
export default function App(){return<StoreProvider><AppContent/></StoreProvider>}
