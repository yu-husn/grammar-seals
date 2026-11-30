export const trafficPage='https://yu-husn.github.io/grammar-seals/';
export const trafficEndpoint='https://cdn.busuanzi.cc/api.php';
export type TrafficResult={status:'ready';visitors:number}|{status:'unavailable'|'preview'};
export type TrafficSite=Pick<Location,'hostname'|'pathname'|'protocol'>;
type Site=TrafficSite;
export function isTrafficLocation(site:Site){return site.protocol==='https:'&&site.hostname==='yu-husn.github.io'&&/^\/grammar-seals\/(?:index\.html)?$/.test(site.pathname)}
export function readTrafficStats(data:unknown):TrafficResult{
 if(!data||typeof data!=='object')throw Error('Invalid traffic response');
 const values=data as Record<string,unknown>;
 const number=(v:unknown)=>{if(typeof v!=='number'&&!(typeof v==='string'&&/^\d+$/.test(v)))throw Error('Invalid traffic count');const n=Number(v);if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid traffic count');return n};
 return {status:'ready',visitors:number(values.busuanzi_page_uv)};
}
// Settle even if a transport ignores abort. Never retry a possibly counted visit.
export function createTrafficLoader(fetcher:typeof fetch=fetch,timeoutMs=4000){
 let request:Promise<TrafficResult>|undefined;
 return (site:TrafficSite):Promise<TrafficResult>=>{
  if(!isTrafficLocation(site))return Promise.resolve({status:'preview'});
  return request??=new Promise(resolve=>{
   let finished=false,controller:AbortController|undefined;
   const finish=(result:TrafficResult)=>{if(finished)return;finished=true;clearTimeout(timer);resolve(result)};
   const timer=setTimeout(()=>{finish({status:'unavailable'});controller?.abort()},timeoutMs);
   void(async()=>{try{controller=new AbortController();const response=await fetcher(trafficEndpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({url:trafficPage,referrer:''}),signal:controller.signal});
    if(!response.ok)throw Error('Traffic unavailable');const reader=response.body?.getReader();if(!reader)throw Error('Empty traffic response');const decoder=new TextDecoder();let text='',bytes=0;
    while(!finished){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>16384){void reader.cancel().catch(()=>{});throw Error('Oversized traffic response')}text+=decoder.decode(chunk.value,{stream:true})}
    if(!finished)finish(readTrafficStats(JSON.parse(text+decoder.decode())));
   }catch{finish({status:'unavailable'})}})();
  });
 };
}
