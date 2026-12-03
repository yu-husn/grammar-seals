import test from 'node:test';import assert from 'node:assert/strict';
import {graphicsBudget,observeGraphicsContext} from '../src/graphicsPolicy';
test('tablet render buffers stay within budget without changing text or viewport size',()=>{
 for(const [w,h] of [[1024,768],[1366,1024],[2048,1536],[390,844]]){const b=graphicsBudget(w,h,true);assert.ok(w*h*b.dpr*b.dpr<=1_100_001);assert.ok(b.dpr<=1);assert.equal(b.antialias,false)}
 assert.equal(graphicsBudget(1440,900,false).antialias,true);assert.equal(graphicsBudget(1440,900,false,true).antialias,false);
});
test('context loss remains restorable, notifies once and detaches cleanly',()=>{
 const canvas=new EventTarget();let lost=0,restored=0;
 const detach=observeGraphicsContext(canvas,()=>lost++,()=>restored++);
 const event=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(event);assert.equal(event.defaultPrevented,true);
 canvas.dispatchEvent(new Event('webglcontextlost'));assert.equal(lost,1);
 canvas.dispatchEvent(new Event('webglcontextrestored'));assert.equal(restored,1);
 canvas.dispatchEvent(new Event('webglcontextrestored'));assert.equal(restored,1);
 canvas.dispatchEvent(new Event('webglcontextlost'));assert.equal(lost,2);
 detach();canvas.dispatchEvent(new Event('webglcontextrestored'));canvas.dispatchEvent(new Event('webglcontextlost'));assert.equal(lost,2);assert.equal(restored,1);
});
