import {useEffect,useState} from 'react';
import {loadTraffic,type TrafficResult} from './traffic';

export default function TrafficCounter(){
 const [result,setResult]=useState<TrafficResult|null>(null);
 useEffect(()=>{let active=true;void loadTraffic(window.location).then(data=>{if(active)setResult(data)});return()=>{active=false}},[]);
 const format=(n:number)=>new Intl.NumberFormat('zh-TW').format(n);
 return <section className="traffic-counter" aria-label={result?.status==='ready'?`網站到訪人數 ${format(result.visitors)} 人`:'網站到訪人數尚未取得'} title="連上本遊戲網頁即可計入，不需開始遊戲或作答；由不蒜子去重估算訪客，並非精確學生人數。">
  <div><span>到訪人數</span><strong>{result?.status==='ready'?new Intl.NumberFormat('zh-TW',{notation:result.visitors>=1000000?'compact':'standard',maximumFractionDigits:1}).format(result.visitors):'—'}<small className="traffic-unit">人</small></strong></div>
 </section>;
}
