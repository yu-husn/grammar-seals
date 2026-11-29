import {Howl,Howler} from 'howler';
import {musicCatalog} from './musicCatalog';
const cache=new Map<number,Howl>();let active:Howl|undefined,requested:Howl|undefined;let master=.35;
export type MusicStatus='idle'|'loading'|'playing'|'blocked'|'paused'|'error';
let musicStatus:MusicStatus='idle';const listeners=new Set<(status:MusicStatus)=>void>();
const notify=(status:MusicStatus)=>{musicStatus=status;for(const listener of listeners)listener(status)};
export const getMusicStatus=()=>musicStatus;
export function watchMusic(listener:(status:MusicStatus)=>void){listeners.add(listener);return()=>{listeners.delete(listener)}}
const dbGain=(db:number)=>Math.pow(10,db/20);
export function sound(on:boolean,realm=0,duck=false,volume=.35,restart=false){
 master=Math.max(0,Math.min(1,volume));
 if(!on){requested=undefined;for(const track of cache.values())track.pause();notify('paused');return}
 const index=Math.max(0,Math.min(5,realm));let music=cache.get(index);
 if(!music){
  // Autoplay may be blocked until a gesture. Never revive a muted or exited track.
  const resumeAfterUnlock=()=>{if(requested===music&&!music?.playing())music?.play()};
  music=new Howl({src:[musicCatalog[index].file],html5:true,loop:true,volume:0,preload:true,onplay:()=>{if(requested===music)notify('playing')},onloaderror:()=>{if(requested===music)notify('error')},onplayerror:()=>{if(requested===music)notify('blocked');music?.off('unlock',resumeAfterUnlock).once('unlock',resumeAfterUnlock)}});cache.set(index,music);
 }
 requested=music;
 if(active&&active!==music){const previous=active;previous.fade(previous.volume(),0,650);setTimeout(()=>{if(active!==previous)previous.pause()},700)}
 active=music;const sliderDb=master===0?-100:-36+master*36;const target=dbGain(sliderDb-6+(duck?-10:0));
 if(restart&&music.state()==='loaded')music.stop();if(music.state()==='unloaded')music.load();if(!music.playing()){notify('loading');music.play()}else notify('playing');music.fade(music.volume(),target,duck?250:700);
}
export function tone(ok:boolean){const ctx=Howler.ctx;if(!ctx||master===0)return;const o=ctx.createOscillator(),gain=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(ok?523:160,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(ok?784:90,ctx.currentTime+.3);gain.gain.setValueAtTime(.12*dbGain(-30+master*30),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);o.connect(gain);gain.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5);o.onended=()=>{o.disconnect();gain.disconnect()}}
export function cue(kind:'danger'|'unlock'|'win'){const ctx=Howler.ctx;if(!ctx||master===0)return;const notes=kind==='danger'?[130,98]:kind==='unlock'?[392,523,784]:[262,330,392,523,784];notes.forEach((frequency,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),time=ctx.currentTime+i*.12;o.type=kind==='danger'?'triangle':'sine';o.frequency.value=frequency*(kind==='danger'?.98+Math.random()*.04:1);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(.09*dbGain(-30+master*30),time+.02);g.gain.exponentialRampToValueAtTime(.001,time+.45);o.connect(g);g.connect(ctx.destination);o.start(time);o.stop(time+.46);o.onended=()=>{o.disconnect();g.disconnect()}})}

export function laser(){const ctx=Howler.ctx;if(!ctx||master===0)return;const o=ctx.createOscillator(),gain=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(760,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(150,ctx.currentTime+.14);gain.gain.setValueAtTime(.035*dbGain(-30+master*30),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.17);o.connect(gain);gain.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.18);o.onended=()=>{o.disconnect();gain.disconnect()}}
