import {useState} from 'react';
import {useGame} from './store';
import {journeySections,type SectionId} from './grading';

export function TeacherPreviewBar(){const g=useGame();return <aside className="teacher-preview-bar" aria-label="教師試玩控制"><strong>教師試玩</strong><button onClick={()=>g.setPhase('menu')}>返回自由選關</button><button onClick={()=>g.exitTeacher()}>退出教師模式</button></aside>}
export default function TeacherAccess({onEnter}:{onEnter:(section:SectionId)=>void}){
 const g=useGame(),[code,setCode]=useState(''),[error,setError]=useState('');
 return <section className="teacher-access" aria-labelledby="teacher-access-heading"><h2 id="teacher-access-heading">{g.teacherMode?'教師自由選關':'教師入口'}</h2>{g.teacherMode?<><p>可直接試玩全部七關，不寫入學生成績與進度。退出或重新整理後恢復學生模式。</p><div className="teacher-stage-grid">{journeySections.map(s=><button key={s.id} data-teacher-stage={s.id} onClick={()=>onEnter(s.id)}>{s.name}</button>)}</div><button className="teacher-exit" onClick={()=>g.exitTeacher()}>退出教師模式</button></>:<form onSubmit={e=>{e.preventDefault();if(g.enableTeacher(code)){setCode('');setError('')}else setError('通行碼不正確，請重新輸入。')}}><label htmlFor="teacher-entry-code">通行碼</label><div className="teacher-code-row"><input id="teacher-entry-code" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} placeholder="輸入通行碼" aria-describedby={error?'teacher-code-error':undefined}/><button type="submit">開啟自由選關</button></div>{error&&<p id="teacher-code-error" role="alert">{error}</p>}</form>}</section>;
}
