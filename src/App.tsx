import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Float, Text, Html } from '@react-three/drei'
import { ArrowDown, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronRight, Compass, Eye, FileText, Fingerprint, GitBranch, Lightbulb, LockKeyhole, Map, Moon, Network, Search, ShieldAlert, Sparkles, Sun, X } from 'lucide-react'
import { caseFile, evaluateTheory, type Reality } from './case'

function WorldScene({ reality, onSwitch }: { reality: Reality; onSwitch: () => void }) {
  const echo = reality === 'echo'
  return <div className={`scene ${echo ? 'echo' : 'present'}`}>
    <Canvas camera={{ position: [7, 5, 9], fov: 42 }}>
      <color attach="background" args={[echo ? '#081321' : '#171b25']} />
      <fog attach="fog" args={[echo ? '#081321' : '#171b25', 12, 28]} />
      <ambientLight intensity={echo ? 0.35 : 0.65} />
      <directionalLight position={[5, 9, 4]} intensity={echo ? 1.8 : 2.3} color={echo ? '#64c8ff' : '#f4c58a'} />
      <pointLight position={[-4, 2, -3]} intensity={2.5} color={echo ? '#237dff' : '#d28b4e'} distance={12} />
      <Stars radius={75} depth={40} count={echo ? 1400 : 700} factor={3} fade speed={0.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow><circleGeometry args={[8, 64]} /><meshStandardMaterial color={echo ? '#10253b' : '#282b32'} roughness={0.92} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[1.15, 1.5, 2.4, 8]} /><meshStandardMaterial color={echo ? '#264967' : '#68605a'} metalness={0.35} roughness={0.62} /></mesh>
      <mesh position={[0, 1.65, 0]}><coneGeometry args={[1.2, 1.3, 8]} /><meshStandardMaterial color={echo ? '#3b9bd0' : '#a97845'} metalness={0.3} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <group key={i} rotation={[0, i * Math.PI / 4, 0]} position={[Math.sin(i * Math.PI / 4) * 3.7, 0, Math.cos(i * Math.PI / 4) * 3.7]}>
        <mesh position={[0, 0.65, 0]}><boxGeometry args={[0.8, 2.4 + (i % 3) * 0.6, 0.8]} /><meshStandardMaterial color={echo ? '#163b58' : '#55505a'} roughness={0.85} /></mesh>
        <mesh position={[0, 1.95 + (i % 3) * 0.3, 0]}><coneGeometry args={[0.75, 0.9, 4]} /><meshStandardMaterial color={echo ? '#1e5a7d' : '#806044'} /></mesh>
      </group>)}
      <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.35}>
        <mesh position={[0, 3.25, 0]}><torusGeometry args={[1.45, 0.045, 12, 64]} /><meshStandardMaterial color={echo ? '#64caff' : '#e9b36c'} emissive={echo ? '#1e9de0' : '#a95d22'} emissiveIntensity={2.2} /></mesh>
        <mesh position={[0, 3.25, 0]}><torusGeometry args={[1.05, 0.025, 8, 64]} /><meshStandardMaterial color={echo ? '#b5eaff' : '#ffe0a5'} emissive={echo ? '#2798e8' : '#c17b2d'} emissiveIntensity={1.8} /></mesh>
      </Float>
      <Text position={[0, 4.25, 0]} fontSize={0.34} color={echo ? '#9cddff' : '#f3d4a5'} anchorX="center">VIII / IX</Text>
      <OrbitControls enablePan={false} minDistance={6} maxDistance={17} maxPolarAngle={Math.PI / 2.05} />
    </Canvas>
    <div className="scene-caption"><span className="live-dot" /> {echo ? 'ECHO TRACE ACTIVE' : 'PRESENT TIMELINE'} <span>·</span> THE OLD QUARTER</div>
    <button className="switch-reality" onClick={onSwitch}><span className="switch-icon">{echo ? <Sun size={17}/> : <Moon size={17}/>}</span><span><small>SHIFT REALITY</small><strong>{echo ? 'Return to Present' : 'Enter the Echo'}</strong></span><ChevronRight size={16}/></button>
  </div>
}

export default function App() {
  const [reality, setReality] = useState<Reality>('present')
  const [discovered, setDiscovered] = useState<string[]>(['ledger'])
  const [activeTab, setActiveTab] = useState<'case'|'board'|'people'>('case')
  const [selectedTheory, setSelectedTheory] = useState('coverup')
  const [notice, setNotice] = useState('The city’s records say eight bells. Your evidence says otherwise.')
  const [showBriefing, setShowBriefing] = useState(true)
  const currentClues = caseFile.clues.filter(c => discovered.includes(c.id))
  const available = caseFile.clues.filter(c => !discovered.includes(c.id) && c.reality === reality && c.unlocks.every(id => discovered.includes(id)))
  const theory = caseFile.theories.find(t => t.id === selectedTheory) ?? caseFile.theories[0]
  const evaluation = useMemo(() => evaluateTheory(theory, discovered), [theory, discovered])
  const discover = (id: string) => {
    const clue = caseFile.clues.find(c => c.id === id)!
    setDiscovered(prev => prev.includes(id) ? prev : [...prev, id])
    setNotice(`Evidence secured: ${clue.title}. Your case file has been updated.`)
  }
  const switchReality = () => {
    const next = reality === 'present' ? 'echo' : 'present'
    setReality(next)
    setNotice(next === 'echo' ? 'The Echo reveals traces erased from the present.' : 'The present gives context to what the Echo remembers.')
  }

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Fingerprint size={21}/></div><div><strong>INFINADIA</strong><small>AN INTERACTIVE MYSTERY</small></div></div>
      <div className="top-center"><span className="chapter-pill">CASE 001</span><span className="top-divider"/> <span className="chapter-name">THE NINTH BELL</span></div>
      <div className="top-actions"><span className="intel-mark">AI<span>·</span>LOCAL</span><button className="icon-button" aria-label="Open case briefing" onClick={() => setShowBriefing(true)}><BookOpen size={18}/></button><div className="avatar">I</div></div>
    </header>
    <section className="hero-strip">
      <div><div className="eyebrow"><span/> AN UNSOLVED DISAPPEARANCE · OLD QUARTER, 02:17 AM</div><h1>{caseFile.title}</h1><p>{caseFile.subtitle}</p></div>
      <div className="case-progress"><div className="progress-meta"><span>INVESTIGATION PROGRESS</span><b>{discovered.length}/{caseFile.clues.length} CLUES</b></div><div className="progress-track"><i style={{width: `${discovered.length/caseFile.clues.length*100}%`}}/></div><span className="progress-foot">The truth is hidden between two timelines.</span></div>
    </section>
    <div className="workspace">
      <section className="world-panel">
        <div className="panel-heading"><div><span className="eyebrow">LOCATION / 01</span><h2>The Bell Quarter</h2></div><span className={`reality-tag ${reality}`}>{reality === 'present' ? <Sun size={13}/> : <Moon size={13}/>} {reality.toUpperCase()}</span></div>
        <WorldScene reality={reality} onSwitch={switchReality}/>
        <div className="world-footer"><span><Compass size={14}/> ROTATE TO EXPLORE</span><span><Eye size={14}/> {reality === 'present' ? 'VISIBLE EVIDENCE' : 'MEMORY RESIDUE'}</span><span><AudioLines size={14}/> AMBIENT AUDIO</span></div>
        <div className="notice-line"><Sparkles size={15}/><span>{notice}</span></div>
        <div className="discover-section"><div className="section-label"><span>NEARBY EVIDENCE</span><small>{available.length} DISCOVERABLE</small></div>
          {available.length ? <div className="evidence-options">{available.map(clue => <button className="evidence-option" key={clue.id} onClick={() => discover(clue.id)}><span className="evidence-icon"><FileText size={16}/></span><span><b>{clue.title}</b><small>{clue.location} · {clue.category}</small></span><Search size={15}/></button>)}</div> : <div className="empty-evidence">{discovered.length === caseFile.clues.length ? 'All currently authored evidence has been found.' : 'Nothing new in this timeline. Shift realities or revisit a location.'}</div>}
        </div>
      </section>
      <aside className="investigation-panel">
        <div className="tab-row"><button className={activeTab==='case'?'active':''} onClick={()=>setActiveTab('case')}><FileText size={15}/> CASE FILE</button><button className={activeTab==='board'?'active':''} onClick={()=>setActiveTab('board')}><Network size={15}/> DEDUCTION</button><button className={activeTab==='people'?'active':''} onClick={()=>setActiveTab('people')}><Fingerprint size={15}/> PEOPLE</button></div>
        {activeTab === 'case' && <div className="tab-content"><div className="section-label"><span>RECOVERED EVIDENCE</span><small>{currentClues.length} ENTRIES</small></div>{currentClues.map(clue=><article className="clue-card" key={clue.id}><div className="clue-top"><span className="clue-type">{clue.category}</span><span className={`mini-reality ${clue.reality}`}>{clue.reality}</span></div><h3>{clue.title}</h3><p>{clue.detail}</p><span className="clue-location"><Map size={12}/>{clue.location}</span></article>)}</div>}
        {activeTab === 'board' && <div className="tab-content"><div className="section-label"><span>WORKING HYPOTHESES</span><small>NOT FINAL ANSWERS</small></div><p className="panel-intro">Choose a theory. The deduction engine checks it against evidence you have actually discovered.</p>{caseFile.theories.map(t=><button key={t.id} className={`theory-card ${selectedTheory===t.id?'selected':''}`} onClick={()=>setSelectedTheory(t.id)}><div><b>{t.title}</b><small>{t.explanation}</small></div><ChevronRight size={16}/></button>)}<div className="evaluation-card"><div className="evaluation-head"><span><GitBranch size={14}/> EVIDENCE MATCH</span><b>{evaluation.supported}%</b></div><div className="progress-track"><i style={{width:`${evaluation.supported}%`}}/></div><p>{evaluation.status === 'SUPPORTED' ? 'All required evidence for this theory has been discovered. It is supported by the current case file.' : `Still missing: ${evaluation.missing.map(id=>caseFile.clues.find(c=>c.id===id)?.title).join(', ') || 'additional evidence'}.`}</p><small>Evidence coverage is not a probability of truth.</small></div></div>}
        {activeTab === 'people' && <div className="tab-content"><div className="section-label"><span>PERSONS OF INTEREST</span><small>2 RECORDS</small></div><article className="person-card"><div className="person-avatar">MV</div><div><b>Mara Venn</b><small>Current city archivist</small><p>Last person recorded entering the bell tower. Her account conflicts with the official timeline.</p><span className="person-status">ACCOUNT INCONSISTENT</span></div></article><article className="person-card"><div className="person-avatar muted">EV</div><div><b>Elian Voss</b><small>Missing · Former archivist</small><p>Disappeared after the ninth bell rang. His existence has been removed from public records.</p><span className="person-status muted-status">LOCATION UNKNOWN</span></div></article><div className="memory-note"><Lightbulb size={16}/><span>Characters will remember the evidence you reveal to them. Their accounts may change as the investigation develops.</span></div></div>}
      </aside>
    </div>
    <footer className="bottom-bar"><span><span className="live-dot"/> LOCAL CASE SIMULATION</span><span>CHAPTER 01 <i/> OLD QUARTER</span><span><ShieldAlert size={13}/> THEORIES REQUIRE EVIDENCE</span></footer>
    {showBriefing && <div className="modal-backdrop" onClick={()=>setShowBriefing(false)}><section className="briefing-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowBriefing(false)}><X size={18}/></button><span className="eyebrow">CONFIDENTIAL CASE BRIEF / 001</span><div className="briefing-emblem"><Fingerprint size={28}/></div><h2>{caseFile.title}</h2><p>{caseFile.briefing}</p><div className="briefing-meta"><span><b>LOCATION</b> The Old Quarter</span><span><b>STATUS</b> Unsolved</span><span><b>LEAD</b> You</span></div><button className="primary-button" onClick={()=>setShowBriefing(false)}>BEGIN INVESTIGATION <ArrowRight size={16}/></button></section></div>}
  </main>
}