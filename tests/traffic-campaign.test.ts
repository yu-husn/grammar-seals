import './setup';
import test from 'node:test';
import assert from 'node:assert/strict';
import {useGame} from '../src/store';
import {createWorkerTrafficLoader} from '../src/traffic';
import {journeyOrder} from '../src/journey';
import {assessmentResult} from '../src/grading';
test('stalled statistics do not change the complete student campaign, remedies, grading or saves',async()=>{
 useGame.setState({phase:'menu'});useGame.getState().resetForNextStudent();useGame.getState().configure({countdown:true,chase:true});
 const worker={onmessage:null,onerror:null,onmessageerror:null,postMessage:()=>{},terminate:()=>{}};
 const count=createWorkerTrafficLoader(()=>worker as unknown as Worker,5)({hostname:'yu-husn.github.io',pathname:'/grammar-seals/',protocol:'https:'});
 for(const section of journeyOrder){const g=useGame.getState();if(section==='gems'||section==='blast'){g.enterChallenge(section);for(let i=0;i<7;i++){const q=g.assignedQuestion(section,i);g.markGrade(section,i,q.id,true);g.awardSupplyPoints(section,'question-'+i,5)}g.completeChallenge(section);assert.ok(useGame.getState().journeyCleared.includes(section));}else{const realm=Number(section.slice(-1));g.start(false,realm);assert.equal(useGame.getState().realm,realm);assert.equal(useGame.getState().phase,'play');for(let i=0;i<(realm===4?16:6);i++){g.open();const q=useGame.getState().question!;assert.ok(q);const seconds=useGame.getState().seconds,hp=useGame.getState().hp;g.tick(2);g.hit();assert.equal(useGame.getState().seconds,seconds);assert.equal(useGame.getState().hp,hp);if(i===0){g.answer((q.answer+1)%q.options.length);assert.equal(useGame.getState().feedback,false);g.next();assert.equal(useGame.getState().feedback,null)}g.answer(q.answer);assert.equal(useGame.getState().feedback,true);g.next();}g.escape();assert.equal(useGame.getState().phase,realm===4?'win':'realmClear');}}
 assert.equal(useGame.getState().teacherMode,false);assert.equal(assessmentResult(useGame.getState().grades).completed,40);assert.equal(assessmentResult(useGame.getState().grades).score,93.75);assert.deepEqual(await count,{status:'unavailable'});assert.equal(useGame.getState().phase,'win');assert.equal(JSON.parse(localStorage.getItem('grammar-seals-v1')!).state.grades['realm4:15'].credit,1);
});
