import {isTrafficLocation,readTrafficStats,type TrafficSite,type TrafficResult} from './trafficCore';
export * from './trafficCore';
type CounterWorker=Pick<Worker,'onmessage'|'onerror'|'onmessageerror'|'postMessage'|'terminate'>;
// Separate from game state and rendering. Never retry a possibly counted visit.
export function createWorkerTrafficLoader(factory:()=>CounterWorker=()=>new Worker(new URL('./traffic.worker.ts',import.meta.url),{type:'module'}),timeoutMs=5500){
 let request:Promise<TrafficResult>|undefined;
 return (site:TrafficSite):Promise<TrafficResult>=>{
  if(!isTrafficLocation(site))return Promise.resolve({status:'preview'});
  return request??=new Promise(resolve=>{
   let worker:CounterWorker|undefined,finished=false;
   const finish=(result:TrafficResult)=>{if(finished)return;finished=true;clearTimeout(timer);if(worker){worker.onmessage=worker.onerror=worker.onmessageerror=null;try{worker.terminate()}catch{}}resolve(result)};
   const timer=setTimeout(()=>finish({status:'unavailable'}),timeoutMs);
   try{worker=factory();worker.onmessage=e=>{try{const data=e.data;finish(data?.status==='ready'?readTrafficStats({busuanzi_page_uv:data.visitors}):{status:'unavailable'})}catch{finish({status:'unavailable'})}};worker.onerror=e=>{e.preventDefault?.();finish({status:'unavailable'})};worker.onmessageerror=()=>finish({status:'unavailable'});worker.postMessage('count')}catch{finish({status:'unavailable'})}
  });
 };
}
export const loadTraffic=createWorkerTrafficLoader();
