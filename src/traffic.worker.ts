import {createTrafficLoader,trafficPage} from './trafficCore';
const run=createTrafficLoader();let started=false;
self.onmessage=()=>{if(started)return;started=true;const page=new URL(trafficPage);void run(page).then(result=>self.postMessage(result))};
