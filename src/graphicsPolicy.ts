/** Bound render-target memory on high-density tablets without changing text size. */
export function graphicsBudget(width:number,height:number,touch:boolean,low=false){
 const pixels=Math.max(1,width)*Math.max(1,height),cap=touch?1_100_000:2_400_000;
 return {dpr:Math.min(low||touch?1:1.5,Math.sqrt(cap/pixels)),antialias:!low&&!touch};
}

/** Cancel the browser's default permanent loss so Three can rebuild its GPU resources. */
export function observeGraphicsContext(canvas:EventTarget,onLost:()=>void,onRestored:()=>void){
 let interrupted=false;
 const lost=(event:Event)=>{event.preventDefault();if(!interrupted){interrupted=true;onLost()}};
 const restored=()=>{if(interrupted){interrupted=false;onRestored()}};
 canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
 return ()=>{canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored)};
}
