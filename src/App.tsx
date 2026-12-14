import { useEffect, useMemo, useRef, useState } from 'react'
import MysteryHub from './MysteryHub'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Sparkles, Html } from '@react-three/drei'
import { AudioLines, BookOpen, ChevronRight, Compass, Eye, FileText, Fingerprint, GitBranch, Lightbulb, Map, Moon, Network, Search, ShieldCheck, Sparkles as SparkleIcon, Sun, Users, X, RotateCcw, Save, LockKeyhole, MessageCircle, CheckCircle2, Menu, ArrowUpRight, ScanEye, NotebookPen, CircleHelp, Volume2, VolumeX, Play } from 'lucide-react'
import { loadGameState, saveGameState, isCloudSaveConfigured } from './services/saveGame'
import { setAmbience } from './services/ambience'
import { availableEvidence, createState, deriveEnding, evaluateHypothesis, generateCaseVariant, inspectEvidence, mystery, talk, validateMystery, variantLine, type CaseState, type Reality, type Evidence } from './mysteryEngine'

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
function PlayerRig({echo,markerPosition,onInteract}:{echo:boolean;markerPosition?:[number,number,number];onInteract:()=>void}){
 const root=useRef<THREE.Group>(null),yaw=useRef(0),pitch=useRef(-.08),keys=useRef<Record<string,boolean>>({})
 const cameraTarget=useRef(new THREE.Vector3()),cameraDesired=useRef(new THREE.Vector3()),raycaster=useRef(new THREE.Raycaster())
 const body=useRef<THREE.Group>(null),leftArm=useRef<THREE.Group>(null),rightArm=useRef<THREE.Group>(null),leftLeg=useRef<THREE.Group>(null),rightLeg=useRef<THREE.Group>(null)
 const nearby=useRef(false),callback=useRef(onInteract),[showPrompt,setShowPrompt]=useState(false)
 const {camera,gl}=useThree()
 useEffect(()=>{callback.current=onInteract},[onInteract])
 const obstacles=useMemo(()=>Array.from({length:16},(_,i)=>{const sx=1.05+(i%3)*.15;const x=i%2===0?-8:8;const z=-19+i*2.6;return new THREE.Box3(new THREE.Vector3(x-1.7*sx-.42,0,z-1.97),new THREE.Vector3(x+1.7*sx+.42,8,z+1.97))}),[])
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{keys.current[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE'&&!e.repeat&&nearby.current){document.exitPointerLock?.();callback.current()}}
  const up=(e:KeyboardEvent)=>{keys.current[e.code]=false}
  const mouse=(e:MouseEvent)=>{if(document.pointerLockElement===gl.domElement){yaw.current-=e.movementX*.0022;pitch.current=Math.max(-.5,Math.min(.32,pitch.current-e.movementY*.0017))}}
  const click=()=>{if(document.pointerLockElement!==gl.domElement)gl.domElement.requestPointerLock?.()}
  const lockChange=()=>document.body.classList.toggle('in-game',document.pointerLockElement===gl.domElement)
  document.addEventListener('pointerlockchange',lockChange);window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('mousemove',mouse);gl.domElement.addEventListener('click',click)
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('mousemove',mouse);gl.domElement.removeEventListener('click',click);document.removeEventListener('pointerlockchange',lockChange);document.body.classList.remove('in-game');if(document.pointerLockElement===gl.domElement)document.exitPointerLock?.()}
 },[gl])
 useFrame((_,delta)=>{
  if(!root.current||document.body.classList.contains('game-paused'))return
  const dt=Math.min(delta,.04),k=keys.current,forward=Number(!!k.KeyW||!!k.ArrowUp)-Number(!!k.KeyS||!!k.ArrowDown),side=Number(!!k.KeyD||!!k.ArrowRight)-Number(!!k.KeyA||!!k.ArrowLeft)
  const moving=forward!==0||side!==0,speed=k.ShiftLeft||k.ShiftRight?6.4:3.65
  if(moving){const len=Math.hypot(forward,side)||1,f=forward/len,s=side/len,dx=(-Math.sin(yaw.current)*f+Math.cos(yaw.current)*s)*speed*dt,dz=(-Math.cos(yaw.current)*f-Math.sin(yaw.current)*s)*speed*dt
   const blocked=(x:number,z:number)=>obstacles.some(box=>x>box.min.x-.42&&x<box.max.x+.42&&z>box.min.z+.42&&z<box.max.z-.42)
   const nx=root.current.position.x+dx,nz=root.current.position.z+dz
   if(!blocked(nx,root.current.position.z))root.current.position.x=Math.max(-13,Math.min(13,nx))
   if(!blocked(root.current.position.x,nz))root.current.position.z=Math.max(-22,Math.min(13,nz))
  }
  root.current.rotation.y=yaw.current
  const target=cameraTarget.current.set(root.current.position.x,1.55,root.current.position.z),distance=5.3
  const desired=cameraDesired.current.set(root.current.position.x+Math.sin(yaw.current)*distance,root.current.position.y+2.45+Math.sin(pitch.current)*1.8,root.current.position.z+Math.cos(yaw.current)*distance)
  const direction=desired.clone().sub(target),length=direction.length();direction.normalize();raycaster.current.set(target,direction);raycaster.current.far=length
  let nearest=length;for(const box of obstacles){const hit=raycaster.current.ray.intersectBox(box,new THREE.Vector3());if(hit){const d=hit.distanceTo(target);if(d<nearest)nearest=d}}
  if(nearest<length)desired.copy(target).addScaledVector(direction,Math.max(1.15,nearest-.55))
  camera.position.lerp(desired,1-Math.exp(-8*dt));camera.lookAt(root.current.position.x,1.65+pitch.current*2.4,root.current.position.z)
  const phase=performance.now()*.009,amount=moving?Math.min(1,speed/5):0
  if(body.current)body.current.rotation.z=Math.sin(phase)*.025*amount
  if(leftArm.current)leftArm.current.rotation.x=Math.sin(phase+Math.PI)*.48*amount
  if(rightArm.current)rightArm.current.rotation.x=Math.sin(phase)*.48*amount
  if(leftLeg.current)leftLeg.current.rotation.x=Math.sin(phase)*.55*amount
  if(rightLeg.current)rightLeg.current.rotation.x=Math.sin(phase+Math.PI)*.55*amount
  if(markerPosition){const d=Math.hypot(root.current.position.x-markerPosition[0],root.current.position.z-markerPosition[2]),close=d<3.15;if(close!==nearby.current){nearby.current=close;setShowPrompt(close)}}else if(nearby.current){nearby.current=false;setShowPrompt(false)}
 })
 return <group ref={root} position={[0,0,7]}>
  <group ref={body}>
   <mesh castShadow position={[0,1.15,0]}><capsuleGeometry args={[.34,.9,6,12]}/><meshStandardMaterial color="#202b39" roughness={.82}/></mesh>
   <mesh castShadow position={[0,1.08,-.12]}><boxGeometry args={[.76,.8,.28]}/><meshStandardMaterial color="#171e29" roughness={.9}/></mesh>
   <mesh castShadow position={[0,1.9,0]}><sphereGeometry args={[.235,20,16]}/><meshStandardMaterial color="#b88d70" roughness={.9}/></mesh>
   <mesh castShadow position={[0,2.08,-.015]}><sphereGeometry args={[.25,16,10,0,Math.PI*2,0,Math.PI*.48]}/><meshStandardMaterial color="#171a20" roughness={.95}/></mesh>
   <mesh castShadow position={[0,1.68,-.07]}><boxGeometry args={[.62,.13,.45]}/><meshStandardMaterial color={echo?'#438eac':'#8b6849'} roughness={.8}/></mesh>
   <group ref={leftArm} position={[-.43,1.55,0]}><mesh castShadow position={[0,-.38,0]} rotation={[0,0,-.12]}><capsuleGeometry args={[.12,.52,4,8]}/><meshStandardMaterial color="#252e3b"/></mesh></group>
   <group ref={rightArm} position={[.43,1.55,0]}><mesh castShadow position={[0,-.38,0]} rotation={[0,0,.12]}><capsuleGeometry args={[.12,.52,4,8]}/><meshStandardMaterial color="#252e3b"/></mesh></group>
   <group ref={leftLeg} position={[-.19,.72,0]}><mesh castShadow position={[0,-.3,0]}><capsuleGeometry args={[.13,.48,4,8]}/><meshStandardMaterial color="#141a22"/></mesh></group>
   <group ref={rightLeg} position={[.19,.72,0]}><mesh castShadow position={[0,-.3,0]}><capsuleGeometry args={[.13,.48,4,8]}/><meshStandardMaterial color="#141a22"/></mesh></group>
  </group>
  {showPrompt&&<Html center distanceFactor={12} position={[0,2.8,0]}><div className="world-interact-prompt"><kbd>E</kbd> EXAMINE CLUE</div></Html>}
 </group>
}
function Rain({echo=false}:{echo?:boolean}){const geometry=useMemo(()=>{const g=new THREE.BufferGeometry(),data=new Float32Array(900*3);for(let i=0;i<900;i++){data[i*3]=(Math.random()-.5)*34;data[i*3+1]=Math.random()*16;data[i*3+2]=(Math.random()-.5)*42}g.setAttribute('position',new THREE.BufferAttribute(data,3));return g},[]);useFrame((_,dt)=>{const p=geometry.attributes.position as THREE.BufferAttribute;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(echo?13:10);if(y<0)y=15;p.setY(i,y)}p.needsUpdate=true});useEffect(()=>()=>geometry.dispose(),[geometry]);return <points geometry={geometry}><pointsMaterial color={echo?'#70cfff':'#b7c9dc'} size={.035} transparent opacity={echo?.62:.38} depthWrite={false}/></points>}
function WorldScene({reality,onSwitch,leads,onInteract}:{reality:Reality;onSwitch:()=>void;leads:Evidence[];onInteract:()=>void}){
 const echo=reality==='echo',lead=leads[0]
 const locations:Record<string,[number,number,number]>={'Municipal archive':[0,0,-1],'Council gallery':[-4,0,-7],'Flood records vault':[4,0,-12],'Old market':[0,0,2],'Bell tower':[0,0,-16],'Floodgate chamber':[0,0,-20]}
 const marker=lead?locations[lead.location]||[0,0,-1]:undefined
 return <div className={`world-stage ${echo?'echo':'present'}`}>
 <Canvas shadows dpr={[1,1.5]} camera={{position:[0,3,13],fov:68}} gl={{antialias:true}}>
  <color attach="background" args={[echo?'#071522':'#11131b']}/><fog attach="fog" args={[echo?'#0a2235':'#17151a',13,58]}/>
  <ambientLight intensity={echo?.48:.62}/><hemisphereLight args={[echo?'#4e9cc4':'#d9b48a','#11141c',.85]}/>
  <directionalLight castShadow position={[-5,14,6]} intensity={echo?1.8:2.1} color={echo?'#55b7ec':'#f3c38c'} shadow-mapSize-width={2048} shadow-mapSize-height={2048}/>
  <Stars radius={90} depth={55} count={echo?1600:900} factor={3} fade speed={.25}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.12,0]} receiveShadow><planeGeometry args={[100,100]}/><meshStandardMaterial color={echo?'#0b2637':'#242129'} roughness={.32} metalness={.28}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.085,-2]}><planeGeometry args={[7,75]}/><meshStandardMaterial color={echo?'#102f41':'#17171d'} roughness={.26} metalness={.25}/></mesh>
  {Array.from({length:16},(_,i)=><group key={i} position={[i%2===0?-8:8,0,-19+i*2.6]}><Building position={[0,0,0]} scale={[1.05+(i%3)*.15,.9+(i%4)*.15,1]} echo={echo}/></group>)}
  {Array.from({length:8},(_,i)=><Lamp key={i} position={[i%2===0?-3.6:3.6,0,8-i*4]} echo={echo}/>)}
  {Array.from({length:22},(_,i)=><group key={'stone'+i} position={[(i%2===0?-1:1)*(1.4+(i%4)*.38),.015,-18+i*1.35]} rotation={[-Math.PI/2,0,(i%3)*.2]}><mesh receiveShadow><boxGeometry args={[.7,.48,.035]}/><meshStandardMaterial color={echo?'#21465a':'#39343a'} roughness={.82}/></mesh></group>)}
  <group position={[0,0,-16]}><mesh castShadow position={[0,5,0]}><cylinderGeometry args={[1.6,2.2,10,16]}/><meshStandardMaterial color={echo?'#20465e':'#494047'} roughness={.82}/></mesh><mesh position={[0,10.4,0]}><coneGeometry args={[2.5,2.8,12]}/><meshStandardMaterial color={echo?'#245a77':'#755035'}/></mesh><mesh position={[0,11.9,0]}><torusGeometry args={[1.35,.08,12,48]}/><meshStandardMaterial color={echo?'#70d6ff':'#e9b36f'} emissive={echo?'#239bd5':'#a45c24'} emissiveIntensity={2}/></mesh><pointLight position={[0,11,0]} color={echo?'#3aaee8':'#e5a85f'} intensity={echo?4:2.5} distance={16}/></group>
  {marker&&<group position={marker}><mesh position={[0,.18,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.72,.035,8,40]}/><meshStandardMaterial color={echo?'#63d7ff':'#e9b66e'} emissive={echo?'#168dc5':'#9c642a'} emissiveIntensity={2.2}/></mesh><mesh position={[0,1.15,0]}><octahedronGeometry args={[.25,1]}/><meshStandardMaterial color={echo?'#7edfff':'#f4c77d'} emissive={echo?'#2da8e8':'#c27a32'} emissiveIntensity={2.5} metalness={.5} roughness={.2}/></mesh><pointLight position={[0,1,0]} color={echo?'#4fcaff':'#f2bb72'} intensity={2.4} distance={6}/><Sparkles count={22} scale={[1.6,2,1.6]} size={2} color={echo?'#73d9ff':'#f0c27e'}/></group>}
  <Rain echo={echo}/>
  <Sparkles count={echo?110:55} scale={[24,9,30]} size={echo?2.2:1.4} speed={.18} opacity={echo?.65:.3} color={echo?'#69cfff':'#e9bb84'}/>
  <PlayerRig echo={echo} markerPosition={marker} onInteract={onInteract}/>
 </Canvas>
 <div className="world-vignette"/><div className="world-grain"/>
 <div className="scene-location"><span className="signal-dot"/><span>{echo?'MEMORY ECHO':'THE OLD QUARTER'}</span><i>·</i><span>02:17 AM</span></div>
 <div className="world-title"><span>CHAPTER I</span><h2>The Bell<br/>Quarter</h2><p>{echo?'The past refuses to stay buried.':'Eight bells. One impossible sound.'}</p></div>
 <div className="immersive-help"><b>W A S D</b> MOVE <i/> <b>MOUSE</b> LOOK <i/> <b>SHIFT</b> RUN <i/> <b>E</b> EXAMINE <i/> <b>R</b> REALITY</div>
 <button className="reality-switch" onClick={onSwitch}><span className="switch-glyph">{echo?<Sun size={18}/>:<Moon size={18}/>}</span><span><small>REALITY SHIFT</small><b>{echo?'Return to the Present':'Enter the Echo'}</b></span><ArrowUpRight size={17}/></button>
 <div className="scene-controls"><span><Compass size={13}/> CLICK WORLD TO CAPTURE MOUSE</span><span><ScanEye size={13}/> THIRD-PERSON EXPLORATION</span></div>
 </div>
}
function NinthBellGame(){
 const [state,setState]=useState<CaseState>(()=>{try{const s=localStorage.getItem(STORAGE);return s?JSON.parse(s) as CaseState:createState(20261212)}catch{return createState(20261212)}})
 const [tab,setTab]=useState<'evidence'|'deduction'|'people'|'journal'>('evidence')
 const [selected,setSelected]=useState('council')
 const [person,setPerson]=useState('mara')
 const [notice,setNotice]=useState('The city records say eight bells. Your evidence says otherwise.')
 const [briefing,setBriefing]=useState(!localStorage.getItem(STORAGE))
 const [showEnding,setShowEnding]=useState(false)
 const [aiStatus,setAiStatus]=useState('CASE LOGIC STANDBY')
 const [cloudStatus,setCloudStatus]=useState(isCloudSaveConfigured()?'CLOUD SAVE · CONNECTING':'LOCAL SAVE · CONFIGURE SUPABASE')
 const [dialogueTopic,setDialogueTopic]=useState('intro')
 const [drawer,setDrawer]=useState(false)
 const [paused,setPaused]=useState(false)
 const [audioEnabled,setAudioEnabled]=useState(false)
 const [saveHydrated,setSaveHydrated]=useState(false)
 const [activeEvidence,setActiveEvidence]=useState<string|null>(null)
 const validation=useMemo(()=>validateMystery(),[])
 const variant=useMemo(()=>generateCaseVariant(state.seed),[state.seed])
 const available=availableEvidence(state)
 const progress=Math.round(state.found.length/mystery.evidence.length*100)
 const evaluation=evaluateHypothesis(state,selected)
 const currentPerson=mystery.characters.find(c=>c.id===person)!
 const selectedPersonMemory=state.memories[person]||[]
 useEffect(()=>{let alive=true;loadGameState().then(cloud=>{if(alive&&cloud&&!localStorage.getItem(STORAGE))setState(cloud)}).finally(()=>{if(alive)setSaveHydrated(true)});return()=>{alive=false}},[])
 useEffect(()=>{if(!saveHydrated)return;localStorage.setItem(STORAGE,JSON.stringify(state));let cancelled=false;saveGameState(state).then(result=>{if(!cancelled)setCloudStatus(result)});return()=>{cancelled=true}},[state,saveHydrated])
 useEffect(()=>{document.body.classList.toggle('game-paused',paused);return()=>document.body.classList.remove('game-paused')},[paused])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{
  if(e.code==='KeyR'&&!e.repeat&&!drawer&&!briefing&&!showEnding&&!paused){e.preventDefault();setState(s=>({...s,reality:s.reality==='present'?'echo':'present'}))}
  if(e.code==='Tab'&&!e.repeat&&!briefing&&!showEnding){e.preventDefault();document.exitPointerLock?.();setPaused(false);setDrawer(v=>!v)}
  if(e.code==='KeyP'&&!e.repeat&&!briefing&&!showEnding){e.preventDefault();document.exitPointerLock?.();setPaused(v=>!v)}
  if(e.code==='KeyF'&&!e.repeat){e.preventDefault();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()}
  if(e.code==='KeyM'&&!e.repeat){e.preventDefault();setAudioEnabled(v=>{setAmbience(!v);return !v})}
 };window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[drawer,briefing,showEnding,paused])
 const discover=(id:string)=>{const r=inspectEvidence(state,id);if(r.ok){setState(r.state);setActiveEvidence(id);setNotice(r.message);setDrawer(false)}else setNotice(r.message)}
 const switchReality=()=>{const next=state.reality==='present'?'echo':'present';setState(s=>({...s,reality:next}));setNotice(next==='echo'?'The Echo preserves what the present has erased.':'The present gives context to the Echo.')}
 const choose=(choiceId:string)=>{const choice=currentPerson.choices.find(c=>c.id===choiceId)!;setState(s=>talk(s,person,dialogueTopic,choiceId));setNotice(choice.consequence);setDialogueTopic('intro')}
 const restart=()=>{const next=createState(state.seed+7919);setState(next);setSelected('council');setNotice('A new investigation begins. The truth remains consistent; the world carries new traces.');setShowEnding(false);setBriefing(false);setDrawer(false)}
 const finish=()=>{setState(s=>({...s,ending:deriveEnding(s)}));setShowEnding(true)}
 const askLocal=async()=>{setAiStatus('VERIFYING CASE GRAPH');const report=validateMystery();try{const response=await fetch('http://127.0.0.1:8010/health');if(!response.ok)throw new Error();const health=await response.json();setAiStatus('LOCAL INTELLIGENCE · '+String(health.backend||'READY').toUpperCase());setNotice(report.valid?'The evidence graph is coherent. '+(health.note||''):'Case validation: '+report.errors.join('; '))}catch{setAiStatus('RULE-BASED CASE LOGIC');setNotice(report.valid?'The mystery graph is coherent. Local AI is optional; this investigation remains playable offline.':'Case validation: '+report.errors.join('; '))}}
 const foundEvidence=mystery.evidence.filter(e=>state.found.includes(e.id))
 const active=activeEvidence?mystery.evidence.find(e=>e.id===activeEvidence):null
 return <main className="game-shell">
  <WorldScene reality={state.reality} onSwitch={switchReality} leads={available} onInteract={()=>{if(available[0])discover(available[0].id)}}/>
  <header className="game-topbar"><div className="game-brand"><div className="brand-symbol"><Fingerprint size={20}/></div><div><b>INFINADIA</b><small>AN INTERACTIVE MYSTERY</small></div></div><div className="top-case"><span>CASE 001</span><i/>THE NINTH BELL</div><div className="top-right"><div className="progress-mini"><span>INVESTIGATION</span><b>{state.found.length.toString().padStart(2,'0')} / 09</b><div><i style={{width:progress+'%'}}/></div></div><button className="glass-icon" onClick={()=>setAudioEnabled(v=>{setAmbience(!v);return !v})} title="Toggle ambience">{audioEnabled?<Volume2 size={16}/>:<VolumeX size={16}/>}</button><button className="glass-icon" onClick={()=>setBriefing(true)} title="Case briefing"><BookOpen size={17}/></button><button className="glass-icon" onClick={restart} title="Restart case"><RotateCcw size={16}/></button></div></header>
  <div className="left-rail"><button className="rail-button active" onClick={()=>{setTab('evidence');setDrawer(true)}} title="Evidence"><Search size={18}/><span>EVIDENCE</span></button><button className="rail-button" onClick={()=>{setTab('deduction');setDrawer(true)}} title="Theories"><GitBranch size={18}/><span>THEORIES</span></button><button className="rail-button" onClick={()=>{setTab('people');setDrawer(true)}} title="People"><Users size={18}/><span>PEOPLE</span></button><button className="rail-button" onClick={()=>{setTab('journal');setDrawer(true)}} title="Journal"><NotebookPen size={18}/><span>JOURNAL</span></button><div className="rail-bottom"><button className="rail-button" onClick={askLocal} title="Validate case"><ShieldCheck size={17}/><span>VERIFY</span></button></div></div>
  <div className="scene-narrative"><span className="narrative-line"/><p>{notice}</p></div>
  <section className="objective-hud"><span className="objective-kicker"><Compass size={12}/> CURRENT OBJECTIVE</span>{available.length?<><b>{available[0].title}</b><small>SEARCH · {available[0].location.toUpperCase()} · {available[0].reality.toUpperCase()}</small><i>Follow the illuminated evidence marker and press E to inspect.</i></>:<><b>No new trace in this reality</b><small>TRY THE OTHER REALITY OR OPEN YOUR CASE FILE</small><i>Press R to shift between the Present and the Echo.</i></>}</section>
  <div className="bottom-hud"><div><span className="hud-key">TAB</span><span>CASE FILE</span><span className="hud-sep"/><span className="hud-key">R</span><span>SHIFT REALITY</span></div><span className="world-seed">N9 / {variant.caseCode} / {variant.weather.toUpperCase()}</span></div>
  <button className="case-file-fab" onClick={()=>setDrawer(true)}><BookOpen size={16}/><span>OPEN CASE FILE</span><b>{foundEvidence.length}</b></button>
  {active&&<div className="evidence-reveal"><button className="reveal-close" onClick={()=>setActiveEvidence(null)}><X size={16}/></button><span className="eyebrow">EVIDENCE RECOVERED · {active.kind}</span><h3>{active.title}</h3><p>{active.description}</p><small><Map size={12}/> {active.location} · {active.reality.toUpperCase()} REALITY</small></div>}
  {drawer&&<div className="drawer-scrim" onClick={()=>setDrawer(false)}><aside className="case-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">PRIVATE INVESTIGATION</span><h2>Case file <i>/ 001</i></h2></div><button className="glass-icon" onClick={()=>setDrawer(false)}><X size={18}/></button></div><nav className="drawer-tabs"><button className={tab==='evidence'?'selected':''} onClick={()=>setTab('evidence')}><FileText size={15}/> EVIDENCE</button><button className={tab==='deduction'?'selected':''} onClick={()=>setTab('deduction')}><Network size={15}/> THEORIES</button><button className={tab==='people'?'selected':''} onClick={()=>setTab('people')}><Users size={15}/> PEOPLE</button><button className={tab==='journal'?'selected':''} onClick={()=>setTab('journal')}><BookOpen size={15}/> JOURNAL</button></nav>
  <div className="drawer-content">
   {tab==='evidence'&&<><div className="drawer-section-title">RECOVERED MATERIAL <small>{foundEvidence.length} DOCUMENTS</small></div>{foundEvidence.length?foundEvidence.map(e=><article className="file-evidence" key={e.id}><span>{e.kind} · {e.reality.toUpperCase()}</span><h3>{e.title}</h3><p>{e.description}</p><small>{variantLine(e,state.seed)}</small></article>):<p className="empty-drawer">Your file is empty. Follow the leads in the world to begin.</p>}</>}
   {tab==='deduction'&&<><div className="drawer-section-title">WORKING THEORIES <small>NOT ALL WILL SURVIVE</small></div><p className="drawer-intro">A compelling explanation can still be wrong. Test each theory against what you have actually found.</p>{mystery.hypotheses.map(h=><button key={h.id} className={selected===h.id?'theory-row chosen':'theory-row'} onClick={()=>setSelected(h.id)}><span><b>{h.title}</b><small>{h.claim}</small></span><ChevronRight size={15}/></button>)}<div className="theory-result"><div><span>SUPPORTING EVIDENCE</span><b>{evaluation.coverage}%</b></div><div className="meter"><i style={{width:evaluation.coverage+'%'}}/></div><strong className={evaluation.status.toLowerCase()}>{evaluation.status}</strong><p>{evaluation.missing.length?'Still needed: '+evaluation.missing.map(id=>mystery.evidence.find(e=>e.id===id)?.title).join(', '):evaluation.reveal}</p>{evaluation.contradictions.length>0&&<p className="contradiction">Contradiction: {evaluation.contradictions.map(id=>mystery.evidence.find(e=>e.id===id)?.title).join(', ')}</p>}</div></>}
   {tab==='people'&&<><div className="drawer-section-title">PEOPLE WITH SOMETHING TO HIDE <small>3 INTERVIEWS</small></div><div className="person-tabs">{mystery.characters.map(c=><button key={c.id} className={person===c.id?'chosen':''} onClick={()=>{setPerson(c.id);setDialogueTopic('intro')}}>{c.name}</button>)}</div><div className="interview-card"><div className="person-monogram">{currentPerson.name.split(' ').map(x=>x[0]).join('')}</div><h3>{currentPerson.name}</h3><span>{currentPerson.role}</span><p>{currentPerson.publicStory}</p><small>TRUST {state.trust[person]||0} · MEMORY {selectedPersonMemory.length} EVENTS</small></div><div className="dialogue-card"><span className="eyebrow">INTERVIEW / {currentPerson.name.toUpperCase()}</span><p>{currentPerson.dialogue[dialogueTopic]||currentPerson.dialogue.intro}</p><div className="topic-pills">{Object.keys(currentPerson.dialogue).map(k=><button className={dialogueTopic===k?'chosen':''} key={k} onClick={()=>setDialogueTopic(k)}>{k}</button>)}</div>{currentPerson.choices.map(c=><button className="dialogue-choice" key={c.id} onClick={()=>choose(c.id)}><MessageCircle size={14}/>{c.label}</button>)}</div>{selectedPersonMemory.length>0&&<p className="memory-line"><Lightbulb size={14}/> Remembers: {selectedPersonMemory.join(' · ')}</p>}</>}
   {tab==='journal'&&<><div className="drawer-section-title">FIELD JOURNAL <small>AUTO-SAVED</small></div><div className="journal-entry"><span>THE OFFICIAL ACCOUNT</span><p>Eight bells. No missing archivist. The Black Tide was an unavoidable accident.</p></div><div className="journal-entry"><span>WHAT THE EVIDENCE SUGGESTS</span><p>{foundEvidence.length} discoveries recovered. A concealed evacuation signal connects the tower to the old floodgate.</p></div><div className="journal-entry"><span>CASE VARIATION</span><p>{variant.caseCode} · {variant.weather}. {variant.archiveDetail}</p></div><div className="journal-entry"><span>WITNESS RELATIONSHIPS</span><p>{Object.entries(state.trust).map(([id,n])=>mystery.characters.find(c=>c.id===id)!.name+': '+n).join(' · ')}</p></div><p className="autosave"><Save size={13}/> {cloudStatus}</p></>}
  </div><div className="drawer-foot"><span><LockKeyhole size={13}/> LOCAL CASE DATA</span><span>CHAPTER 01 / THE OLD QUARTER</span></div></aside></div>}
  {paused&&<div className="pause-overlay"><section className="pause-card"><span className="eyebrow">INFINADIA · THE NINTH BELL</span><h2>Investigation paused</h2><p>The city is still here when you return.</p><button className="gold-action" onClick={()=>{setPaused(false);document.querySelector<HTMLCanvasElement>('.world-stage canvas')?.requestPointerLock?.()}}><Play size={15}/> RESUME EXPLORATION</button><button className="pause-secondary" onClick={()=>{setPaused(false);setDrawer(true)}}><BookOpen size={15}/> OPEN CASE FILE</button><small>WASD MOVE · MOUSE LOOK · E INSPECT · TAB CASE FILE · P PAUSE</small></section></div>}{state.found.includes('final-record')&&!state.ending&&<div className="ending-prompt"><div><CheckCircle2 size={18}/><span><b>The last record has surfaced.</b><small>The truth is ready to be heard.</small></span></div><button onClick={finish}>CONCLUDE THE CASE <ChevronRight size={15}/></button></div>}
  {showEnding&&<div className="modal-shade"><section className="story-modal"><span className="eyebrow">CASE 001 · FINAL REPORT</span><div className="modal-sigil"><Fingerprint size={27}/></div><h2>{state.ending==='witnesses'?'THE WITNESSES REMEMBER':'THE TRUTH SURVIVES'}</h2><p>{state.ending==='witnesses'?'You earned enough trust to bring the witnesses together. Their testimony restores the names erased from the memorial. The city cannot dismiss the truth as one person’s accusation.':'You exposed the hidden record. Some witnesses remain afraid, but the evidence is public now. The city must answer for what it erased.'}</p><button className="gold-action" onClick={restart}>BEGIN ANOTHER INVESTIGATION <RotateCcw size={15}/></button></section></div>}
  {briefing&&<div className="intro-overlay"><div className="intro-backdrop"/><section className="intro-card"><button className="intro-close" onClick={()=>setBriefing(false)}><X size={18}/></button><span className="eyebrow">CONFIDENTIAL CASE BRIEF / 001</span><div className="intro-sigil"><Fingerprint size={29}/></div><span className="intro-kicker">SOME HISTORIES ARE NOT WRITTEN. THEY ARE BURIED.</span><h1>THE NINTH<br/><i>BELL</i></h1><p>{mystery.opening}</p><div className="intro-meta"><span><b>LOCATION</b>OLD QUARTER</span><span><b>TIME</b>02:17 AM</span><span><b>STATUS</b>UNSOLVED</span></div><button className="gold-action" onClick={()=>{setBriefing(false);document.querySelector<HTMLCanvasElement>('.world-stage canvas')?.requestPointerLock?.()}}>ENTER THE INVESTIGATION <ChevronRight size={16}/></button><small className="intro-foot">A STORY OF TWO REALITIES · ONE HIDDEN TRUTH</small></section></div>}
 </main>
}


export default function App(){
 const [launchNinthBell,setLaunchNinthBell]=useState(false)
 return launchNinthBell ? <NinthBellGame/> : <MysteryHub onLaunchNinthBell={()=>setLaunchNinthBell(true)}/>
}
