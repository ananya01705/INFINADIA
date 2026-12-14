import {useEffect,useMemo,useRef,useState} from 'react'
import * as THREE from 'three'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Html,Stars,Sparkles} from '@react-three/drei'
import type {MysteryPack} from './mysteryPacks'

type Props={pack:MysteryPack;leadIndex:number;leadTitle?:string;onInteract:()=>void}
const palette={
 'hollow-estate':{sky:'#15131b',fog:'#211b22',ground:'#30252a',accent:'#c6a06d',glow:'#e4b978'},
 'last-platform':{sky:'#07141d',fog:'#10232e',ground:'#17232b',accent:'#58b8d0',glow:'#6eddf2'},
 'silent-tide':{sky:'#0a1a22',fog:'#18323a',ground:'#24434a',accent:'#7ab9c2',glow:'#9ce6e8'}
}
function Estate(){
 return <group>
  <mesh position={[0,3,-9]} castShadow><boxGeometry args={[12,6,2]}/><meshStandardMaterial color="#3c3034"/></mesh>
  <mesh position={[0,6.5,-9]} castShadow><coneGeometry args={[8,3,4]}/><meshStandardMaterial color="#211e27"/></mesh>
  {[-4,0,4].map(x=><group key={x} position={[x,2,-7.9]}><mesh><boxGeometry args={[1.2,2.3,.16]}/><meshStandardMaterial color="#171b22"/></mesh><mesh position={[0,.2,.1]}><boxGeometry args={[.8,1.7,.04]}/><meshStandardMaterial color="#a97848" emissive="#59351e" emissiveIntensity={.6}/></mesh></group>)}
  {[-1,1].map(x=><group key={x} position={[x*8,0,-2]}><mesh position={[0,3,0]}><boxGeometry args={[5,6,5]}/><meshStandardMaterial color="#302a31"/></mesh><mesh position={[0,6.2,0]}><coneGeometry args={[3.8,2,4]}/><meshStandardMaterial color="#191b23"/></mesh></group>)}
  {[-5,-2,2,5].map((x,i)=><mesh key={x} position={[x,1,-3-i*2]}><boxGeometry args={[.22,2,.22]}/><meshStandardMaterial color="#6b5748"/></mesh>)}
 </group>
}
function Platform(){
 return <group>
  <mesh position={[0,-.3,-4]}><boxGeometry args={[8,.4,36]}/><meshStandardMaterial color="#30383e"/></mesh>
  <mesh position={[0,-1,-7]}><boxGeometry args={[3,.15,32]}/><meshStandardMaterial color="#090d12" metalness={.8}/></mesh>
  {[-1.2,1.2].map(x=><mesh key={x} position={[x,-.8,-7]}><boxGeometry args={[.08,.08,32]}/><meshStandardMaterial color="#9caeb1" metalness={.8}/></mesh>)}
  <mesh position={[0,1.8,-9]}><boxGeometry args={[4.2,3.6,13]}/><meshStandardMaterial color="#25414b" metalness={.45} roughness={.4}/></mesh>
  {[-1.35,1.35].map(x=><mesh key={x} position={[x,1.8,-2.35]}><boxGeometry args={[.12,2.7,.12]}/><meshStandardMaterial color="#a7c4c9" metalness={.7}/></mesh>)}
  {[-8,-2,4,10].map(z=><group key={z} position={[0,0,z]}><mesh position={[0,4,0]}><boxGeometry args={[.16,.16,.16]}/><meshStandardMaterial color="#c4e8e8" emissive="#4bb8d2" emissiveIntensity={2}/></mesh><pointLight position={[0,3.8,0]} color="#59b9d1" intensity={1.4} distance={9}/></group>)}
  {[-1,1].map(x=><mesh key={x} position={[x*5,1.4,-7]}><boxGeometry args={[.4,2.8,34]}/><meshStandardMaterial color="#26343b"/></mesh>)}
 </group>
}
function Coast(){
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.25,-6]}><planeGeometry args={[100,100]}/><meshStandardMaterial color="#163d48" roughness={.22} metalness={.35}/></mesh>
  <mesh position={[0,.05,1]}><boxGeometry args={[34,.35,18]}/><meshStandardMaterial color="#8a7961"/></mesh>
  <mesh position={[0,3,-12]}><cylinderGeometry args={[1.5,2.2,6,12]}/><meshStandardMaterial color="#d0c7b2"/></mesh>
  <mesh position={[0,6.3,-12]}><cylinderGeometry args={[1.2,1.5,.7,12]}/><meshStandardMaterial color="#293c43" metalness={.5}/></mesh>
  <mesh position={[0,7.5,-12]}><coneGeometry args={[1.8,2,12]}/><meshStandardMaterial color="#29343a"/></mesh>
  <pointLight position={[0,7,-12]} color="#9ce6e8" intensity={8} distance={24}/>
  {[-12,-7,-2,4,10].map((x,i)=><mesh key={x} position={[x,1,-17-(i%2)*4]} rotation={[0,0,.15]}><boxGeometry args={[2,1.4,2]}/><meshStandardMaterial color="#53666a"/></mesh>)}
 </group>
}

function Weather({kind}:{kind:string}){
 const geometry=useMemo(()=>{
  const g=new THREE.BufferGeometry(),positions=new Float32Array(520*3)
  for(let i=0;i<520;i++){
   const seed=i*12.9898
   positions[i*3]=Math.sin(seed)*18
   positions[i*3+1]=((Math.sin(seed*2.1)+1)*.5)*13
   positions[i*3+2]=-24+((Math.sin(seed*3.7)+1)*.5)*38
  }
  g.setAttribute('position',new THREE.BufferAttribute(positions,3));return g
 },[])
 useFrame((_,dt)=>{
  const p=geometry.attributes.position as THREE.BufferAttribute
  for(let i=0;i<p.count;i++){
   const y=p.getY(i)-(kind==='silent-tide'?dt*2.2:dt*8.5)
   p.setY(i,y<-.5?12:y)
  }
  p.needsUpdate=true
 })
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <points geometry={geometry}><pointsMaterial color={kind==='silent-tide'?'#b7e4e7':'#b8d5e8'} size={kind==='silent-tide'?.055:.035} transparent opacity={kind==='silent-tide'?.24:.42} depthWrite={false}/></points>
}
function SceneDetails({kind}:{kind:string}){
 if(kind==='hollow-estate')return <group>
  {[-7,-3,3,7].map((x,i)=><group key={x} position={[x,0,-5-(i%2)*3]}>
   <mesh position={[0,2.2,0]} castShadow><cylinderGeometry args={[.18,.28,4.4,10]}/><meshStandardMaterial color="#6b5143" roughness={.82}/></mesh>
   <mesh position={[0,4.5,0]}><cylinderGeometry args={[.55,.35,.28,10]}/><meshStandardMaterial color="#92745a"/></mesh>
   <pointLight position={[0,3.8,.2]} color="#d79b5d" intensity={.55} distance={5}/>
  </group>)}
  {[-10,10].map(x=><group key={x} position={[x,0,2]}>
   <mesh position={[0,2.4,0]} castShadow><cylinderGeometry args={[.22,.45,4.8,7]}/><meshStandardMaterial color="#20252a"/></mesh>
   {[1.4,2.2,3,3.8].map((y,i)=><mesh key={i} position={[Math.sin(i*2)*.7,y,0]} rotation={[0,0,(i%2?-.55:.55)]}><coneGeometry args={[.9,1.7,7]}/><meshStandardMaterial color="#1d2928" roughness={1}/></mesh>)}
  </group>)}
 </group>
 if(kind==='last-platform')return <group>
  {[-1,1].map(side=><group key={side} position={[side*3.7,0,-8]}>
   {[-13,-7,-1,5,11].map((z,i)=><group key={z} position={[0,0,z]}>
    <mesh position={[0,2.8,0]}><boxGeometry args={[.22,5.6,.3]}/><meshStandardMaterial color="#42545b" metalness={.55} roughness={.42}/></mesh>
    <mesh position={[-side*1.8,5.35,0]}><boxGeometry args={[3.7,.2,.3]}/><meshStandardMaterial color="#42545b" metalness={.55}/></mesh>
    <mesh position={[-side*1.8,4.95,.2]}><boxGeometry args={[2.4,.055,.04]}/><meshStandardMaterial color="#64c5d4" emissive="#2b9fb5" emissiveIntensity={1.8}/></mesh>
   </group>)}
  </group>)}
  {[-4,4].map(x=><group key={x} position={[x,.1,4]} rotation={[0,x>0?.08:-.08,0]}>
   <mesh castShadow position={[0,.55,0]}><boxGeometry args={[1.8,1.1,.85]}/><meshStandardMaterial color="#34444a" metalness={.3}/></mesh>
   <mesh position={[0,1.15,0]}><boxGeometry args={[1.65,.08,.8]}/><meshStandardMaterial color="#a9b8b7" metalness={.5}/></mesh>
  </group>)}
 </group>
 return <group>
  {[-1,1].map(side=><group key={side} position={[side*10,0,-5]}>
   {[-12,-6,0,6,12].map((z,i)=><mesh key={z} position={[0,.65,z]} rotation={[0,0,side*.08]} castShadow><dodecahedronGeometry args={[1.15+(i%3)*.35,0]}/><meshStandardMaterial color="#52686b" roughness={.96}/></mesh>)}
  </group>)}
  <group position={[-5,.15,5]} rotation={[0,.35,0]}>
   <mesh castShadow><capsuleGeometry args={[.48,2.8,4,8]}/><meshStandardMaterial color="#6b5140" roughness={.72}/></mesh>
   <mesh position={[0,.42,0]}><boxGeometry args={[.12,.85,.95]}/><meshStandardMaterial color="#d3c6a7"/></mesh>
  </group>
  {[-9,9].map(x=><mesh key={x} position={[x,.15,-11]} rotation={[0,0,.15]}><dodecahedronGeometry args={[2,0]}/><meshStandardMaterial color="#314c53" roughness={1}/></mesh>)}
 </group>
}

function Avatar({target,onInteract}:{target:THREE.Vector3;onInteract:()=>void}){
 const root=useRef<THREE.Group>(null),yaw=useRef(0),pitch=useRef(-.08),keys=useRef<Record<string,boolean>>({}),near=useRef(false),callback=useRef(onInteract),[prompt,setPrompt]=useState(false)
 const {camera,gl}=useThree()
 useEffect(()=>{callback.current=onInteract},[onInteract])
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{keys.current[e.code]=true;if(e.code==='KeyE'&&!e.repeat&&near.current){document.exitPointerLock?.();callback.current()}}
  const up=(e:KeyboardEvent)=>{keys.current[e.code]=false}
  const mouse=(e:MouseEvent)=>{if(document.pointerLockElement===gl.domElement){yaw.current-=e.movementX*.0022;pitch.current=THREE.MathUtils.clamp(pitch.current-e.movementY*.0017,-.45,.3)}}
  const click=()=>gl.domElement.requestPointerLock?.()
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('mousemove',mouse);gl.domElement.addEventListener('click',click)
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('mousemove',mouse);gl.domElement.removeEventListener('click',click);if(document.pointerLockElement===gl.domElement)document.exitPointerLock?.()}
 },[gl])
 useFrame((_,delta)=>{
  if(!root.current)return
  const k=keys.current,dt=Math.min(delta,.04),f=Number(!!k.KeyW||!!k.ArrowUp)-Number(!!k.KeyS||!!k.ArrowDown),s=Number(!!k.KeyD||!!k.ArrowRight)-Number(!!k.KeyA||!!k.ArrowLeft),speed=k.ShiftLeft||k.ShiftRight?6.2:3.5
  if(f||s){const l=Math.hypot(f,s)||1;root.current.position.x+=(-Math.sin(yaw.current)*f/l+Math.cos(yaw.current)*s/l)*speed*dt;root.current.position.z+=(-Math.cos(yaw.current)*f/l-Math.sin(yaw.current)*s/l)*speed*dt}
  root.current.position.x=THREE.MathUtils.clamp(root.current.position.x,-15,15);root.current.position.z=THREE.MathUtils.clamp(root.current.position.z,-23,12);root.current.rotation.y=yaw.current
  const t=root.current.position.clone().add(new THREE.Vector3(0,1.45,0)),d=new THREE.Vector3(Math.sin(yaw.current)*5,2.7+Math.sin(pitch.current)*1.8,Math.cos(yaw.current)*5),desired=t.clone().add(d)
  camera.position.lerp(desired,1-Math.exp(-7*dt));camera.lookAt(t.x,t.y+pitch.current*2,t.z)
  const close=Math.hypot(root.current.position.x-target.x,root.current.position.z-target.z)<2.8
  if(close!==near.current){near.current=close;setPrompt(close)}
 })
 return <group ref={root} position={[0,0,9]}>
  <mesh castShadow position={[0,1.1,0]}><capsuleGeometry args={[.34,.9,6,12]}/><meshStandardMaterial color="#202a36"/></mesh>
  <mesh castShadow position={[0,1.9,0]}><sphereGeometry args={[.24,16,12]}/><meshStandardMaterial color="#b88d70"/></mesh>
  <mesh position={[0,2.08,0]}><sphereGeometry args={[.25,16,8,0,Math.PI*2,0,Math.PI*.48]}/><meshStandardMaterial color="#161a21"/></mesh>
  {prompt&&<Html center position={[0,2.8,0]}><div className="world-interact-prompt"><kbd>E</kbd> EXAMINE LEAD</div></Html>}
 </group>
}
export default function CaseWorld({pack,leadIndex,leadTitle,onInteract}:Props){
 const colors=palette[pack.id as keyof typeof palette]||palette['hollow-estate']
 const target=useMemo(()=>new THREE.Vector3([-5,-2,2,5,0][Math.max(0,Math.min(4,leadIndex))],0,[-13,-8,-4,1,-17][Math.max(0,Math.min(4,leadIndex))]),[leadIndex])
 return <div className={'case-world case-world-'+pack.id}>
  <Canvas shadows dpr={[1,1.5]} camera={{position:[0,4,15],fov:66}} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}}>
   <color attach="background" args={[colors.sky]}/><fog attach="fog" args={[colors.fog,14,54]}/>
   <ambientLight intensity={.42}/><hemisphereLight args={['#b4c4cf','#11151c',.95]}/><directionalLight castShadow position={[-6,13,7]} intensity={2.1} shadow-mapSize-width={2048} shadow-mapSize-height={2048}/>
   <Stars radius={80} depth={45} count={pack.id==='last-platform'?500:1000} factor={2} fade speed={.15}/>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.2,0]} receiveShadow><planeGeometry args={[90,90]}/><meshStandardMaterial color={colors.ground} roughness={.86}/></mesh>
   {pack.id==='hollow-estate'?<Estate/>:pack.id==='last-platform'?<Platform/>:<Coast/>}
   <SceneDetails kind={pack.id}/><Weather kind={pack.id}/>
   <group position={target.toArray()}>
    <mesh position={[0,.12,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.8,.045,8,40]}/><meshStandardMaterial color={colors.accent} emissive={colors.accent} emissiveIntensity={1.8}/></mesh>
    <mesh position={[0,1,0]}><octahedronGeometry args={[.28,1]}/><meshStandardMaterial color={colors.glow} emissive={colors.glow} emissiveIntensity={2.5}/></mesh>
    <pointLight position={[0,1,0]} color={colors.glow} intensity={3} distance={8}/>
    <Sparkles count={24} scale={[2,2,2]} color={colors.glow} size={2}/>
   </group>
   <Avatar target={target} onInteract={onInteract}/>
  </Canvas>
  <div className="case-world-overlay"><span>{pack.setting.toUpperCase()}</span><b>{leadTitle||'EXPLORE THE LOCATION'}</b><small>WASD MOVE · MOUSE LOOK · SHIFT RUN · E EXAMINE</small></div>
 </div>
}
