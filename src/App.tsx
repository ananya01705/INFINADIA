import { useEffect, useMemo, useRef, useState } from 'react'\nimport * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Sparkles } from '@react-three/drei'
import { AudioLines, BookOpen, ChevronRight, Compass, Eye, FileText, Fingerprint, GitBranch, Lightbulb, Map, Moon, Network, Search, ShieldCheck, Sparkles as SparkleIcon, Sun, Users, X, RotateCcw, Save, LockKeyhole, MessageCircle, CheckCircle2, Menu, ArrowUpRight, ScanEye, NotebookPen, CircleHelp } from 'lucide-react'
import { availableEvidence, createState, deriveEnding, evaluateHypothesis, generateCaseVariant, inspectEvidence, mystery, talk, validateMystery, variantLine, type CaseState, type Reality } from './mysteryEngine'

const STORAGE='infinadia-ninth-bell-v2'
function Building({position,scale=[1,1,1],echo=false}:{position:[number,number,number];scale?:[number,number,number];echo?:boolean}){
 return <group position={position} scale={scale}>
  <mesh castShadow receiveShadow position={[0,2.6,0]}><boxGeometry args={[3.4,5.2,3.1]}/><meshStandardMaterial color={echo?'#163449':'#302a2b'} roughness={.9}/></mesh>
  <mesh castShadow position={[0,5.45,0]}><coneGeometry args={[2.7,1.9,4]}/><meshStandardMaterial color={echo?'#1d5069':'#59402f'} roughness={.86}/></mesh>
  {[-1.05,0,1.05].map((x,i)=><group key={i} position={[x,3.1,1.57]}><mesh><boxGeometry args={[.42,.9,.06]}/><meshStandardMaterial color={echo?'#68c9ec':'#e8b66e'} emissive={echo?'#1d91bc':'#a75b22'} emissiveIntensity={echo?1.8:1.1}/></mesh><mesh position={[0,0,.045]}><boxGeometry args={[.55,1.05,.025]}/><meshStandardMaterial color={echo?'#102b3c':'#17151a'}/></mesh></group>)}
  <mesh position={[0,1.05,1.58]}><boxGeometry args={[.85,2.1,.1]}/><meshStandardMaterial color="#11151b"/></mesh>
  <mesh position={[0,.13,1.65]}><boxGeometry args={[1.05,.13,.22]}/><meshStandardMaterial color={echo?'#3b7e99':'#75604a'}/></mesh>
  {[-1.35,1.35].map(x=><mesh key={x} position={[x,2.6,1.62]}><boxGeometry args={[.12,5.2,.13]}/><meshStandardMaterial color={echo?'#27546a':'#514039'}/></mesh>)}
 </group>
}
function Lamp({position,echo=false}:{position:[number,number,number];echo?:boolean}){return <group position={position}><mesh position={[0,2,0]}><cylinderGeometry args={[.045,.075,4,8]}/><meshStandardMaterial color="#20232a" metalness={.7}/></mesh><mesh position={[0,4,0]}><boxGeometry args={[.5,.55,.5]}/><meshStandardMaterial color={echo?'#42b6e8':'#f0b96f'} emissive={echo?'#1689c5':'#d17a32'} emissiveIntensity={3}/></mesh><pointLight position={[0,4,0]} color={echo?'#46b9ff':'#ffb96d'} intensity={echo?3:2.2} distance={9}/></group>}
function PlayerRig({echo}:{echo:boolean}){
 const root=useRef<any>(null), yaw=useRef(0), pitch=useRef(-.08), keys=useRef<Record<string,boolean>>({}), velocity=useRef(0)
 const {camera,gl}=useThree()
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{keys.current[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()}
  const up=(e:KeyboardEvent)=>{keys.current[e.code]=false}
  const mouse=(e:MouseEvent)=>{if(document.pointerLockElement===gl.domElement){yaw.current-=e.movementX*.0022;pitch.current=Math.max(-.42,Math.min(.28,pitch.current-e.movementY*.0016))}}
  const click=()=>{if(document.pointerLockElement!==gl.domElement)gl.domElement.requestPointerLock?.()}
  const lockChange=()=>document.body.classList.toggle('in-game',document.pointerLockElement===gl.domElement)
  document.addEventListener('pointerlockchange',lockChange)
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('mousemove',mouse);gl.domElement.addEventListener('click',click)
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('mousemove',mouse);gl.domElement.removeEventListener('click',click);document.removeEventListener('pointerlockchange',lockChange);document.body.classList.remove('in-game');if(document.pointerLockElement===gl.domElement)document.exitPointerLock?.()}
 },[gl])
 useFrame((_,delta)=>{
  if(!root.current)return
  const k=keys.current,forward=Number(!!k.KeyW||!!k.ArrowUp)-Number(!!k.KeyS||!!k.ArrowDown),side=Number(!!k.KeyD||!!k.ArrowRight)-Number(!!k.KeyA||!!k.ArrowLeft)
  const moving=forward!==0||side!==0,speed=k.ShiftLeft||k.ShiftRight?7.2:4.1
  if(moving){const length=Math.hypot(forward,side)||1;const f=forward/length,s=side/length;root.current.position.x+=(-Math.sin(yaw.current)*f+Math.cos(yaw.current)*s)*speed*delta;root.current.position.z+=(-Math.cos(yaw.current)*f-Math.sin(yaw.current)*s)*speed*delta;root.current.position.x=Math.max(-13,Math.min(13,root.current.position.x));root.current.position.z=Math.max(-15,Math.min(12,root.current.position.z));velocity.current=Math.min(1,velocity.current+delta*5)}else velocity.current=Math.max(0,velocity.current-delta*4)
  root.current.rotation.y=yaw.current
  const distance=5.7,height=2.65
  const desiredX=root.current.position.x+Math.sin(yaw.current)*distance
  const desiredZ=root.current.position.z+Math.cos(yaw.current)*distance
  camera.position.lerp(new THREE.Vector3(desiredX,root.current.position.y+height,desiredZ),1-Math.exp(-5*delta))
  camera.lookAt(root.current.position.x,root.current.position.y+1.65+pitch.current*4,root.current.position.z)
 })
 return <group ref={root} position={[0,0,7]}>
  <group position={[0,0,0]}>
   <mesh castShadow position={[0,1.12,0]}><capsuleGeometry args={[.34,.85,5,10]}/><meshStandardMaterial color="#252d38" roughness={.72}/></mesh>
   <mesh castShadow position={[0,1.83,0]}><sphereGeometry args={[.24,16,12]}/><meshStandardMaterial color="#b88d70" roughness={.9}/></mesh>
   <mesh castShadow position={[0,1.62,-.04]}><boxGeometry args={[.58,.16,.42]}/><meshStandardMaterial color={echo?'#4eb5d8':'#9a7049'} roughness={.7}/></mesh>
   {[-.18,.18].map(x=><mesh key={x} castShadow position={[x,.28,0]}><cylinderGeometry args={[.11,.13,.55,8]}/><meshStandardMaterial color="#171c24"/></mesh>)}
  </group>
 </group>
}
function WorldScene({reality,onSwitch}:{reality:Reality;onSwitch:()=>void}){const echo=reality==='echo';return <div className={`world-stage ${echo?'echo':'present'}`}>
 <Canvas shadows dpr={[1,1.5]} camera={{position:[0,3,13],fov:68}} gl={{antialias:true}}>
  <color attach="background" args={[echo?'#071522':'#11131b']}/><fog attach="fog" args={[echo?'#0a2235':'#17151a',12, sixty()]}/>
  <ambientLight intensity={echo?.38:.55}/><hemisphereLight args={[echo?'#4e9cc4':'#d9b48a','#11141c',.75]}/>
  <directionalLight castShadow position={[-5,14,6]} intensity={echo?1.6:2.4} color={echo?'#55b7ec':'#f3c38c'} shadow-mapSize-width={2048} shadow-mapSize-height={2048}/>
  <Stars radius={90} depth={55} count={echo?1600:900} factor={3} fade speed={.25}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.12,0]} receiveShadow><planeGeometry args={[100,100]}/><meshStandardMaterial color={echo?'#0b2637':'#242129'} roughness={.42} metalness={.18}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.09,-1]}><planeGeometry args={[7,70]}/><meshStandardMaterial color={echo?'#102f41':'#17171d'} roughness={.3}/></mesh>
  {Array.from({length:16},(_,i)=><group key={i} position={[i%2===0?-8:8,0,-19+i*2.6]}><Building position={[0,0,0]} scale={[1.05+(i%3)*.15,.9+(i%4)*.15,1]} echo={echo}/></group>)}
  {Array.from({length:8},(_,i)=><Lamp key={i} position={[i%2===0?-3.6:3.6,0,8-i*4]} echo={echo}/>)}
  <group position={[0,0,-13]}><mesh castShadow position={[0,5,0]}><cylinderGeometry args={[1.6,2.2,10,12]}/><meshStandardMaterial color={echo?'#20465e':'#494047'} roughness={.82}/></mesh><mesh position={[0,10.4,0]}><coneGeometry args={[2.5,2.8,12]}/><meshStandardMaterial color={echo?'#245a77':'#755035'}/></mesh><mesh position={[0,11.9,0]}><torusGeometry args={[1.35,.08,12,48]}/><meshStandardMaterial color={echo?'#70d6ff':'#e9b36f'} emissive={echo?'#239bd5':'#a45c24'} emissiveIntensity={2}/></mesh><pointLight position={[0,11,0]} color={echo?'#3aaee8':'#e5a85f'} intensity={echo?4:2.5} distance={16}/></group>
  <Sparkles count={echo?110:55} scale={[24,9,30]} size={echo?2.2:1.4} speed={.18} opacity={echo?.65:.3} color={echo?'#69cfff':'#e9bb84'}/>
  <PlayerRig echo={echo}/>
 </Canvas>
 <div className="world-vignette"/><div className="world-grain"/>
 <div className="scene-location"><span className="signal-dot"/><span>{echo?'MEMORY ECHO':'THE OLD QUARTER'}</span><i>·</i><span>02:17 AM</span></div>
 <div className="world-title"><span>CHAPTER I</span><h2>The Bell<br/>Quarter</h2><p>{echo?'The past refuses to stay buried.':'Eight bells. One impossible sound.'}</p></div>
 <div className="immersive-help"><b>W A S D</b> MOVE <i/> <b>MOUSE</b> LOOK <i/> <b>SHIFT</b> RUN <i/> <b>ESC</b> RELEASE</div>
 <button className="reality-switch" onClick={onSwitch}><span className="switch-glyph">{echo?<Sun size={18}/>:<Moon size={18}/>}</span><span><small>REALITY SHIFT</small><b>{echo?'Return to the Present':'Enter the Echo'}</b></span><ArrowUpRight size={17}/></button>
 <div className="scene-controls"><span><Compass size={13}/> CLICK WORLD TO CAPTURE MOUSE</span><span><ScanEye size={13}/> THIRD-PERSON EXPLORATION</span></div>
 </div>}
function sixty(){return 60}
export default function App(){
 const [state,setState]=useState<CaseState>(()=>{try{const s=localStorage.getItem(STORAGE);return s?JSON.parse(s) as CaseState:createState(20261212)}catch{return createState(20261212)}})
 const [tab,setTab]=useState<'evidence'|'deduction'|'people'|'journal'>('evidence')
 const [selected,setSelected]=useState('council')
 const [person,setPerson]=useState('mara')
 const [notice,setNotice]=useState('The city records say eight bells. Your evidence says otherwise.')
 const [briefing,setBriefing]=useState(!localStorage.getItem(STORAGE))
 const [showEnding,setShowEnding]=useState(false)
 const [aiStatus,setAiStatus]=useState('CASE LOGIC STANDBY')
 const [dialogueTopic,setDialogueTopic]=useState('intro')
 const [drawer,setDrawer]=useState(false)
 const [activeEvidence,setActiveEvidence]=useState<string|null>(null)
 const validation=useMemo(()=>validateMystery(),[])
 const variant=useMemo(()=>generateCaseVariant(state.seed),[state.seed])
 const available=availableEvidence(state)
 const progress=Math.round(state.found.length/mystery.evidence.length*100)
 const evaluation=evaluateHypothesis(state,selected)
 const currentPerson=mystery.characters.find(c=>c.id===person)!
 const selectedPersonMemory=state.memories[person]||[]
 useEffect(()=>{localStorage.setItem(STORAGE,JSON.stringify(state))},[state])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.code==='KeyR'&&!e.repeat){e.preventDefault();setState(s=>({...s,reality:s.reality==='present'?'echo':'present'}))}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const discover=(id:string)=>{const r=inspectEvidence(state,id);if(r.ok){setState(r.state);setActiveEvidence(id);setNotice(r.message);setDrawer(false)}else setNotice(r.message)}
 const switchReality=()=>{const next=state.reality==='present'?'echo':'present';setState(s=>({...s,reality:next}));setNotice(next==='echo'?'The Echo preserves what the present has erased.':'The present gives context to the Echo.')}
 const choose=(choiceId:string)=>{const choice=currentPerson.choices.find(c=>c.id===choiceId)!;setState(s=>talk(s,person,dialogueTopic,choiceId));setNotice(choice.consequence);setDialogueTopic('intro')}
 const restart=()=>{const next=createState(state.seed+7919);setState(next);setSelected('council');setNotice('A new investigation begins. The truth remains consistent; the world carries new traces.');setShowEnding(false);setBriefing(false);setDrawer(false)}
 const finish=()=>{setState(s=>({...s,ending:deriveEnding(s)}));setShowEnding(true)}
 const askLocal=async()=>{setAiStatus('VERIFYING CASE GRAPH');const report=validateMystery();try{const response=await fetch('http://127.0.0.1:8010/health');if(!response.ok)throw new Error();const health=await response.json();setAiStatus('LOCAL INTELLIGENCE · '+String(health.backend||'READY').toUpperCase());setNotice(report.valid?'The evidence graph is coherent. '+(health.note||''):'Case validation: '+report.errors.join('; '))}catch{setAiStatus('RULE-BASED CASE LOGIC');setNotice(report.valid?'The mystery graph is coherent. Local AI is optional; this investigation remains playable offline.':'Case validation: '+report.errors.join('; '))}}
 const foundEvidence=mystery.evidence.filter(e=>state.found.includes(e.id))
 const active=activeEvidence?mystery.evidence.find(e=>e.id===activeEvidence):null
 return <main className="game-shell">
  <WorldScene reality={state.reality} onSwitch={switchReality}/>
  <header className="game-topbar"><div className="game-brand"><div className="brand-symbol"><Fingerprint size={20}/></div><div><b>INFINADIA</b><small>AN INTERACTIVE MYSTERY</small></div></div><div className="top-case"><span>CASE 001</span><i/>THE NINTH BELL</div><div className="top-right"><div className="progress-mini"><span>INVESTIGATION</span><b>{state.found.length.toString().padStart(2,'0')} / 09</b><div><i style={{width:progress+'%'}}/></div></div><button className="glass-icon" onClick={()=>setBriefing(true)} title="Case briefing"><BookOpen size={17}/></button><button className="glass-icon" onClick={restart} title="Restart case"><RotateCcw size={16}/></button></div></header>
  <div className="left-rail"><button className="rail-button active" onClick={()=>{setTab('evidence');setDrawer(true)}} title="Evidence"><Search size={18}/><span>EVIDENCE</span></button><button className="rail-button" onClick={()=>{setTab('deduction');setDrawer(true)}} title="Theories"><GitBranch size={18}/><span>THEORIES</span></button><button className="rail-button" onClick={()=>{setTab('people');setDrawer(true)}} title="People"><Users size={18}/><span>PEOPLE</span></button><button className="rail-button" onClick={()=>{setTab('journal');setDrawer(true)}} title="Journal"><NotebookPen size={18}/><span>JOURNAL</span></button><div className="rail-bottom"><button className="rail-button" onClick={askLocal} title="Validate case"><ShieldCheck size={17}/><span>VERIFY</span></button></div></div>
  <div className="scene-narrative"><span className="narrative-line"/><p>{notice}</p></div>
  <section className="discovery-tray"><div className="tray-heading"><span><SparkleIcon size={14}/> DISCOVERIES IN THIS REALITY</span><small>{available.length} LEADS</small></div>{available.length?available.slice(0,3).map(e=><button className="lead-card" key={e.id} onClick={()=>discover(e.id)}><span className="lead-icon"><FileText size={16}/></span><span><b>{e.title}</b><small>{e.location} · {e.kind}</small></span><ChevronRight size={15}/></button>):<div className="no-leads">Nothing new reveals itself here. Shift realities or revisit the people you've met.</div>}</section>
  <div className="bottom-hud"><div><span className="hud-key">TAB</span><span>CASE FILE</span><span className="hud-sep"/><span className="hud-key">R</span><span>SHIFT REALITY</span></div><span className="world-seed">N9 / {variant.caseCode} / {variant.weather.toUpperCase()}</span></div>
  <button className="case-file-fab" onClick={()=>setDrawer(true)}><BookOpen size={16}/><span>OPEN CASE FILE</span><b>{foundEvidence.length}</b></button>
  {active&&<div className="evidence-reveal"><button className="reveal-close" onClick={()=>setActiveEvidence(null)}><X size={16}/></button><span className="eyebrow">EVIDENCE RECOVERED · {active.kind}</span><h3>{active.title}</h3><p>{active.description}</p><small><Map size={12}/> {active.location} · {active.reality.toUpperCase()} REALITY</small></div>}
  {drawer&&<div className="drawer-scrim" onClick={()=>setDrawer(false)}><aside className="case-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">PRIVATE INVESTIGATION</span><h2>Case file <i>/ 001</i></h2></div><button className="glass-icon" onClick={()=>setDrawer(false)}><X size={18}/></button></div><nav className="drawer-tabs"><button className={tab==='evidence'?'selected':''} onClick={()=>setTab('evidence')}><FileText size={15}/> EVIDENCE</button><button className={tab==='deduction'?'selected':''} onClick={()=>setTab('deduction')}><Network size={15}/> THEORIES</button><button className={tab==='people'?'selected':''} onClick={()=>setTab('people')}><Users size={15}/> PEOPLE</button><button className={tab==='journal'?'selected':''} onClick={()=>setTab('journal')}><BookOpen size={15}/> JOURNAL</button></nav>
  <div className="drawer-content">
   {tab==='evidence'&&<><div className="drawer-section-title">RECOVERED MATERIAL <small>{foundEvidence.length} DOCUMENTS</small></div>{foundEvidence.length?foundEvidence.map(e=><article className="file-evidence" key={e.id}><span>{e.kind} · {e.reality.toUpperCase()}</span><h3>{e.title}</h3><p>{e.description}</p><small>{variantLine(e,state.seed)}</small></article>):<p className="empty-drawer">Your file is empty. Follow the leads in the world to begin.</p>}</>}
   {tab==='deduction'&&<><div className="drawer-section-title">WORKING THEORIES <small>NOT ALL WILL SURVIVE</small></div><p className="drawer-intro">A compelling explanation can still be wrong. Test each theory against what you have actually found.</p>{mystery.hypotheses.map(h=><button key={h.id} className={selected===h.id?'theory-row chosen':'theory-row'} onClick={()=>setSelected(h.id)}><span><b>{h.title}</b><small>{h.claim}</small></span><ChevronRight size={15}/></button>)}<div className="theory-result"><div><span>SUPPORTING EVIDENCE</span><b>{evaluation.coverage}%</b></div><div className="meter"><i style={{width:evaluation.coverage+'%'}}/></div><strong className={evaluation.status.toLowerCase()}>{evaluation.status}</strong><p>{evaluation.missing.length?'Still needed: '+evaluation.missing.map(id=>mystery.evidence.find(e=>e.id===id)?.title).join(', '):evaluation.reveal}</p>{evaluation.contradictions.length>0&&<p className="contradiction">Contradiction: {evaluation.contradictions.map(id=>mystery.evidence.find(e=>e.id===id)?.title).join(', ')}</p>}</div></>}
   {tab==='people'&&<><div className="drawer-section-title">PEOPLE WITH SOMETHING TO HIDE <small>3 INTERVIEWS</small></div><div className="person-tabs">{mystery.characters.map(c=><button key={c.id} className={person===c.id?'chosen':''} onClick={()=>{setPerson(c.id);setDialogueTopic('intro')}}>{c.name}</button>)}</div><div className="interview-card"><div className="person-monogram">{currentPerson.name.split(' ').map(x=>x[0]).join('')}</div><h3>{currentPerson.name}</h3><span>{currentPerson.role}</span><p>{currentPerson.publicStory}</p><small>TRUST {state.trust[person]||0} · MEMORY {selectedPersonMemory.length} EVENTS</small></div><div className="dialogue-card"><span className="eyebrow">INTERVIEW / {currentPerson.name.toUpperCase()}</span><p>{currentPerson.dialogue[dialogueTopic]||currentPerson.dialogue.intro}</p><div className="topic-pills">{Object.keys(currentPerson.dialogue).map(k=><button className={dialogueTopic===k?'chosen':''} key={k} onClick={()=>setDialogueTopic(k)}>{k}</button>)}</div>{currentPerson.choices.map(c=><button className="dialogue-choice" key={c.id} onClick={()=>choose(c.id)}><MessageCircle size={14}/>{c.label}</button>)}</div>{selectedPersonMemory.length>0&&<p className="memory-line"><Lightbulb size={14}/> Remembers: {selectedPersonMemory.join(' · ')}</p>}</>}
   {tab==='journal'&&<><div className="drawer-section-title">FIELD JOURNAL <small>AUTO-SAVED</small></div><div className="journal-entry"><span>THE OFFICIAL ACCOUNT</span><p>Eight bells. No missing archivist. The Black Tide was an unavoidable accident.</p></div><div className="journal-entry"><span>WHAT THE EVIDENCE SUGGESTS</span><p>{foundEvidence.length} discoveries recovered. A concealed evacuation signal connects the tower to the old floodgate.</p></div><div className="journal-entry"><span>CASE VARIATION</span><p>{variant.caseCode} · {variant.weather}. {variant.archiveDetail}</p></div><div className="journal-entry"><span>WITNESS RELATIONSHIPS</span><p>{Object.entries(state.trust).map(([id,n])=>mystery.characters.find(c=>c.id===id)!.name+': '+n).join(' · ')}</p></div><p className="autosave"><Save size={13}/> Your progress is saved on this device.</p></>}
  </div><div className="drawer-foot"><span><LockKeyhole size={13}/> LOCAL CASE DATA</span><span>CHAPTER 01 / THE OLD QUARTER</span></div></aside></div>}
  {state.found.includes('final-record')&&!state.ending&&<div className="ending-prompt"><div><CheckCircle2 size={18}/><span><b>The last record has surfaced.</b><small>The truth is ready to be heard.</small></span></div><button onClick={finish}>CONCLUDE THE CASE <ChevronRight size={15}/></button></div>}
  {showEnding&&<div className="modal-shade"><section className="story-modal"><span className="eyebrow">CASE 001 · FINAL REPORT</span><div className="modal-sigil"><Fingerprint size={27}/></div><h2>{state.ending==='witnesses'?'THE WITNESSES REMEMBER':'THE TRUTH SURVIVES'}</h2><p>{state.ending==='witnesses'?'You earned enough trust to bring the witnesses together. Their testimony restores the names erased from the memorial. The city cannot dismiss the truth as one person’s accusation.':'You exposed the hidden record. Some witnesses remain afraid, but the evidence is public now. The city must answer for what it erased.'}</p><button className="gold-action" onClick={restart}>BEGIN ANOTHER INVESTIGATION <RotateCcw size={15}/></button></section></div>}
  {briefing&&<div className="intro-overlay"><div className="intro-backdrop"/><section className="intro-card"><button className="intro-close" onClick={()=>setBriefing(false)}><X size={18}/></button><span className="eyebrow">CONFIDENTIAL CASE BRIEF / 001</span><div className="intro-sigil"><Fingerprint size={29}/></div><span className="intro-kicker">SOME HISTORIES ARE NOT WRITTEN. THEY ARE BURIED.</span><h1>THE NINTH<br/><i>BELL</i></h1><p>{mystery.opening}</p><div className="intro-meta"><span><b>LOCATION</b>OLD QUARTER</span><span><b>TIME</b>02:17 AM</span><span><b>STATUS</b>UNSOLVED</span></div><button className="gold-action" onClick={()=>setBriefing(false)}>ENTER THE INVESTIGATION <ChevronRight size={16}/></button><small className="intro-foot">A STORY OF TWO REALITIES · ONE HIDDEN TRUTH</small></section></div>}
 </main>
}
