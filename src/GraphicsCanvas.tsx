import React,{useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Canvas,useFrame,type CanvasProps} from '@react-three/fiber';
import type {WebGLRendererParameters} from 'three';
import {graphicsBudget,observeGraphicsContext} from './graphicsPolicy';
import './graphics.css';

class SceneBoundary extends React.Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFail()}
 render(){return this.state.failed?null:this.props.children}
}
function FirstFrame({onReady}:{onReady:()=>void}){
 const sent=useRef(false);useFrame(()=>{if(!sent.current){sent.current=true;requestAnimationFrame(onReady)}});return null;
}
export function useGraphicsBudget(low=false){
 const read=()=>graphicsBudget(innerWidth,innerHeight,matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>1,low);
 const [budget,setBudget]=useState(read);
 useEffect(()=>{const update=()=>setBudget(read());update();window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update)},[low]);
 return budget;
}

/** Recovery replaces only the renderer; quiz, score and supply state stay in their owners. */
export default function GraphicsCanvas({children,onInterrupt,onAvailable,low=false,...props}:Omit<CanvasProps,'gl'>&{gl?:WebGLRendererParameters;low?:boolean;onInterrupt:()=>void;onAvailable?:(ready:boolean)=>void}){
 const [generation,setGeneration]=useState(0),[status,setStatus]=useState<'ready'|'lost'|'restored'|'error'|'retrying'>('ready'),[safe,setSafe]=useState(false);
 const budget=useGraphicsBudget(low||safe),callbacks=useRef({onInterrupt,onAvailable}),detach=useRef<()=>void>(()=>{}),interrupted=useRef(false),focus=useRef<HTMLElement|null>(null),dialog=useRef<HTMLDivElement>(null),attempt=useRef(0),frameSeen=useRef(false),state=useRef(status);state.current=status;
 callbacks.current={onInterrupt,onAvailable};
 const fail=useCallback((kind:'lost'|'error')=>{if(!interrupted.current){interrupted.current=true;focus.current=document.activeElement as HTMLElement;callbacks.current.onInterrupt();callbacks.current.onAvailable?.(false)}setStatus(kind)},[]);
 const error=useCallback(()=>fail('error'),[fail]);
 const ready=useCallback(()=>{if(attempt.current!==generation)return;frameSeen.current=true;callbacks.current.onAvailable?.(true);if(interrupted.current&&state.current==='retrying'){interrupted.current=false;setStatus('ready');focus.current?.isConnected&&focus.current.focus({preventScroll:true})}},[generation]);
 useEffect(()=>()=>detach.current(),[]);
 // A context may never reach its first frame (driver failure or a blocked WebGL API).
 useEffect(()=>{const timer=setTimeout(()=>{if(!frameSeen.current)error()},15_000);return()=>clearTimeout(timer)},[generation,error]);
 useEffect(()=>{if(status==='ready')return;dialog.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();const keys=(e:KeyboardEvent)=>{if(e.key==='Tab'){const buttons=Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')??[]),first=buttons[0],last=buttons[buttons.length-1];if(!first)return;if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}e.stopImmediatePropagation()};window.addEventListener('keydown',keys,true);return()=>window.removeEventListener('keydown',keys,true)},[status]);
 const retry=()=>{detach.current();frameSeen.current=false;setSafe(true);setStatus('retrying');attempt.current=generation+1;setGeneration(v=>v+1)};
 const recovering=status!=='ready';
 return <><SceneBoundary key={generation} onFail={error}><Canvas {...props} shadows={budget.antialias&&props.shadows} dpr={budget.dpr} gl={{...props.gl,antialias:budget.antialias,powerPreference:'low-power'}} onCreated={state=>{
  state.gl.domElement.dataset.graphicsDpr=String(budget.dpr);detach.current();detach.current=observeGraphicsContext(state.gl.domElement,()=>fail('lost'),()=>setStatus('restored'));props.onCreated?.(state);
 }} fallback={<span>此瀏覽器目前無法顯示 3D 場景。</span>}><FirstFrame onReady={ready}/>{children}</Canvas></SceneBoundary>{recovering&&createPortal(<div className="graphics-recovery" onPointerDown={e=>e.stopPropagation()} onPointerMove={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}><div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="graphics-heading"><h2 id="graphics-heading">{status==='restored'?'畫面已恢復':status==='retrying'?'正在恢復畫面……':'畫面暫時中斷'}</h2><p>遊戲已暫停，作答進度與成績保留。</p>{status==='restored'?<button onClick={()=>{interrupted.current=false;setStatus('ready');callbacks.current.onAvailable?.(true)}}>返回遊戲</button>:<button disabled={status==='retrying'} onClick={retry}>{status==='retrying'?'請稍候……':'以低畫質恢復畫面'}</button>}<p className="graphics-help">若仍無法顯示，請關閉其他分頁後重開瀏覽器。請勿清除網站資料。</p><button onClick={()=>location.reload()}>重新開啟遊戲</button></div></div>,document.body)}</>;
}
