import {useState} from 'react';
import {useGame} from './store';
import {isTeacherCode} from './teacherCode';
import {journeySections,type SectionId} from './grading';

export function TeacherPreviewBar(){const g=useGame();return <aside className="teacher-preview-bar" aria-label="教師試玩控制"><strong>教師試玩</strong><button onClick={()=>g.setPhase('menu')}>返回自由選關</button><button onClick={()=>g.exitTeacher()}>退出教師模式</button></aside>}
export default function TeacherAccess({onEnter}:{onEnter:(section:SectionId)=>void}){
 const g=useGame(),[code,setCode]=useState(''),[error,setError]=useState('');
 return <section className={`teacher-access ${g.teacherMode?'':'teacher-code-entry'}`} aria-label={g.teacherMode?'教師自由選關':undefined}>{g.teacherMode?<><h2>教師自由選關</h2><p>可直接試玩全部七關，不寫入學生成績與進度。退出或重新整理後恢復學生模式。</p><div className="teacher-stage-grid">{journeySections.map(s=><button key={s.id} data-teacher-stage={s.id} onClick={()=>onEnter(s.id)}>{s.name}</button>)}</div><button className="teacher-exit" onClick={()=>g.exitTeacher()}>退出教師模式</button></>:<form onSubmit={e=>{e.preventDefault();if(g.enableTeacher(code)){setCode('');setError('')}else setError('代碼不正確，請重新輸入。')}}><div className="teacher-code-row"><input id="teacher-entry-code" aria-label="輸入代碼" type="password" autoComplete="off" autoCapitalize="none" enterKeyHint="go" spellCheck={false} value={code} onChange={e=>{const value=e.target.value;setCode(value);setError('');if(isTeacherCode(value)&&g.enableTeacher(value))setCode('')}} placeholder="輸入代碼" aria-invalid={Boolean(error)} aria-describedby={error?'teacher-code-error':undefined}/></div>{error&&<p id="teacher-code-error" role="alert">{error}</p>}</form>}</section>;
}
