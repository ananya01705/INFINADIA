import {useEffect,useMemo,useState} from 'react'
import {mysteryPacks,type MysteryPack} from './mysteryPacks'
import CaseWorld from './CaseWorld'
import './mysteryHub.css'

type CaseSave={found:string[];concluded:boolean}
type Saves=Record<string,CaseSave>
const SAVE_KEY='infinadia-case-progress-v1'
function readSaves():Saves{
 try{
  const raw=localStorage.getItem(SAVE_KEY)
  if(!raw)return {}
  const parsed=JSON.parse(raw) as Saves
  if(!parsed||typeof parsed!=='object')return {}
  return Object.fromEntries(Object.entries(parsed).filter(([id,value])=>
   mysteryPacks.some(pack=>pack.id===id)&&value&&Array.isArray(value.found)&&typeof value.concluded==='boolean'
  ).map(([id,value])=>[id,{found:value.found.filter((entry):entry is string=>typeof entry==='string'),concluded:value.concluded}]))
 }catch{return {}}
}
const emptySave=():CaseSave=>({found:[],concluded:false})

type Props={onLaunchNinthBell:()=>void}
export default function MysteryHub({onLaunchNinthBell}:Props){
 const [active,setActive]=useState<MysteryPack|null>(null)
 const [saves,setSaves]=useState<Saves>(readSaves)
 const [found,setFound]=useState<string[]>([])
 const [person,setPerson]=useState<string|null>(null)
 const [tab,setTab]=useState<'explore'|'theories'|'people'>('explore')
 const [concluded,setConcluded]=useState(false)
 const [notice,setNotice]=useState('Choose a case. Every mystery has a fixed truth, but your route through the evidence is yours.')
 useEffect(()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(saves))}catch(error){console.warn('Case progress could not be saved locally.',error)}},[saves])
 const available=useMemo(()=>active?.evidence.filter(e=>!found.includes(e.id)&&e.requires.every(r=>found.includes(r)))||[],[active,found])
 const start=(pack:MysteryPack)=>{
  if(pack.id==='ninth-bell'){onLaunchNinthBell();return}
  const saved=saves[pack.id]||emptySave()
  setActive(pack);setFound(saved.found);setPerson(null);setTab('explore');setConcluded(saved.concluded)
  setNotice(saved.found.length?'Investigation restored. '+saved.found.length+' records were already recovered.':pack.hook)
 }
 const reset=()=>{setActive(null);setFound([]);setConcluded(false);setPerson(null);setNotice('Choose a case. Every mystery has a fixed truth, but your route through the evidence is yours.')}
 const recover=(id:string,title:string)=>{
  setFound(current=>{
   if(current.includes(id))return current
   const next=[...current,id]
   if(active)setSaves(previous=>({...previous,[active.id]:{found:next,concluded:false}}))
   return next
  })
  setNotice('Recorded: '+title)
 }
 const conclude=()=>{
  if(!active)return
  setConcluded(true)
  setSaves(previous=>({...previous,[active.id]:{found,concluded:true}}))
 }
 if(!active)return <main className="mystery-hub"><div className="hub-noise"/><header className="hub-header"><div className="hub-mark">I</div><div><b>INFINADIA</b><small>FOUR CASES · ONE INVESTIGATIVE MIND</small></div><span>INTERACTIVE MYSTERY COLLECTION / 2026</span></header><section className="hub-hero"><span className="hub-kicker">A WORLD OF SECRETS AWAITS</span><h1>TRUTH HAS<br/><i>FOUR SHADOWS.</i></h1><p>Explore places built around secrets. Collect evidence, challenge stories and decide what the facts really say.</p><div className="hub-rule"><span>01 — EXPLORE</span><span>02 — CONNECT</span><span>03 — CONCLUDE</span></div></section><section className="case-grid">{mysteryPacks.map((p,i)=>{const progress=p.id==='ninth-bell'?0:(saves[p.id]?.found.length||0);const complete=p.id==='ninth-bell'?false:!!saves[p.id]?.concluded;return <article className={'case-tile case-'+p.id} key={p.id}><div className="case-art"><span className="case-index">CASE 0{i+1}</span><span className="case-glyph">{['◉','⌂','▥','◌'][i]}</span><span className="case-weather">{p.atmosphere}</span></div><div className="case-copy"><small>{p.genre}</small><h2>{p.title}</h2><p>{p.subtitle}</p><span className="case-place">{p.setting}</span>{p.id!=='ninth-bell'&&<div className="case-progress"><span>{complete?'CASE CONCLUDED':progress?'IN PROGRESS · '+progress+'/'+p.evidence.length:p.evidence.length+' PRIMARY RECORDS'}</span><i><b style={{width:(progress/p.evidence.length*100)+'%'}}/></i></div>}<button onClick={()=>start(p)}>{complete?'REVISIT CASE':progress?'CONTINUE CASE':'ENTER CASE'} <span>↗</span></button></div></article>})}</section><footer className="hub-footer"><span>INFINADIA / CASE ARCHIVE</span><span>THE EVIDENCE IS REAL. THE STORIES ARE FICTION.</span></footer></main>
 return <main className="case-play"><header className="play-header"><button onClick={reset}>← CASE ARCHIVE</button><span>INFINADIA / {active.title}</span><span>{found.length.toString().padStart(2,'0')} / {active.evidence.length} EVIDENCE</span></header><section className="play-intro"><small>{active.genre} · {active.setting}</small><h1>{active.title}</h1><p>{active.hook}</p><div>{active.atmosphere}</div></section><CaseWorld pack={active} leadIndex={Math.max(0,active.evidence.findIndex(e=>available.some(a=>a.id===e.id)))} leadTitle={available[0]?.title} onInteract={()=>{if(available[0])recover(available[0].id,available[0].title)}}/><section className="play-layout"><nav className="play-tabs"><button className={tab==='explore'?'on':''} onClick={()=>setTab('explore')}>01 / EVIDENCE</button><button className={tab==='theories'?'on':''} onClick={()=>setTab('theories')}>02 / THEORIES</button><button className={tab==='people'?'on':''} onClick={()=>setTab('people')}>03 / INTERVIEWS</button></nav><div className="play-main">{tab==='explore'&&<><div className="play-objective"><small>CURRENT OBJECTIVE</small><b>{available[0]?.title||'No new evidence in this trail'}</b><p>{active.objective}</p><span>{found.length} OF {active.evidence.length} RECORDS RECOVERED</span></div><p className="play-notice">{notice}</p><div className="evidence-list">{active.evidence.map((e,i)=>{const unlocked=!found.includes(e.id)&&e.requires.every(r=>found.includes(r));const done=found.includes(e.id);return <article className={done?'evidence-row recovered':unlocked?'evidence-row available':'evidence-row locked'} key={e.id}><span>0{i+1}</span><div><small>{e.place}</small><h3>{done?e.title:unlocked?e.title:'UNIDENTIFIED RECORD'}</h3><p>{done?e.description:unlocked?'A trace is ready for examination.':'Recover its prerequisite evidence to reveal this lead.'}</p>{done&&<em>{e.clue}</em>}</div><button disabled={!unlocked} onClick={()=>recover(e.id,e.title)}>{done?'RECOVERED':unlocked?'EXAMINE':'LOCKED'}</button></article>})}</div></>}{tab==='theories'&&<><h2 className="section-title">TEST YOUR EXPLANATION</h2><p className="play-notice">A theory is only supported when every required record has been recovered. A convincing story is not proof.</p>{active.theories.map(t=>{const missing=t.requires.filter(r=>!found.includes(r));return <article className="theory-card" key={t.id}><small>{missing.length?'EVIDENCE INCOMPLETE':'EVIDENCE COMPLETE'}</small><h3>{t.title}</h3><p>{t.claim}</p><div>{t.requires.map(id=><span className={found.includes(id)?'proof':'proof missing'} key={id}>{active.evidence.find(e=>e.id===id)?.title}</span>)}</div>{!missing.length&&<strong>{t.reveal}</strong>}</article>})}</>}{tab==='people'&&<><h2 className="section-title">INTERVIEW THE WITNESSES</h2><div className="people-grid">{active.people.map(p=><button className={person===p.id?'person-card selected':'person-card'} key={p.id} onClick={()=>setPerson(p.id)}><small>{p.role}</small><b>{p.name}</b><p>{p.statement}</p></button>)}</div>{person&&<article className="interview-reveal"><small>INTERVIEW NOTE / {active.people.find(p=>p.id===person)?.name}</small><p>{active.people.find(p=>p.id===person)?.response}</p><span>Compare this account with the records in your case file.</span></article>}</>}</div></section>{!concluded&&found.length===active.evidence.length&&<section className="conclude-bar"><div><small>ALL PRIMARY RECORDS RECOVERED</small><b>The evidence can now speak for itself.</b></div><button onClick={conclude}>WRITE FINAL REPORT ↗</button></section>}{concluded&&<section className="final-report"><small>INFINADIA / FINAL CASE REPORT</small><h2>THE TRUTH, RECOVERED.</h2><p>{active.ending}</p><button onClick={reset}>RETURN TO CASE ARCHIVE</button></section>}</main>
}
