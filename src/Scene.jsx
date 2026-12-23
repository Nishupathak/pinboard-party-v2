import {Canvas,useFrame} from '@react-three/fiber'
import {useMemo,useRef} from 'react'
import * as THREE from 'three'

function card(emoji,color){
  const c=document.createElement('canvas');c.width=256;c.height=300
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,300)
  g.fillStyle=color;g.fillRect(18,18,220,220)
  g.font='120px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(emoji,128,132)
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
}
const list=[['✈️','#bfe6ff'],['💖','#ffd1e0'],['🎓','#e3d9ff'],['🏝️','#c9f2df'],['🚗','#ffe2b8'],['🏡','#fff0a8'],['🎧','#d9d2ff'],['📸','#ffc9c9']]

function Stars(){
  const ref=useRef()
  const pos=useMemo(()=>Float32Array.from({length:2400},()=>(Math.random()-.5)*50),[])
  useFrame((_,d)=>{ref.current.rotation.y+=d*.03;ref.current.rotation.z+=d*.01})
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" count={800} array={pos} itemSize={3}/></bufferGeometry>
    <pointsMaterial size={.09} color="#ffd1f0"/></points>
}
function Ring(){
  const ref=useRef()
  const maps=useMemo(()=>list.map(a=>card(...a)),[])
  const still=useMemo(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,[])
  useFrame(({clock,pointer,camera})=>{
    camera.position.z+=((innerWidth<600?14:9)-camera.position.z)*.025
    if(still)return
    const t=clock.elapsedTime
    ref.current.rotation.y=t*.2+pointer.x*.6
    ref.current.rotation.x=.12-pointer.y*.25
    ref.current.children.forEach((m,i)=>m.position.y=Math.sin(t+i)*.3+.6)
  })
  return <group ref={ref}>{maps.map((map,i)=>{
    const a=i/maps.length*Math.PI*2
    return <mesh key={i} position={[Math.sin(a)*4,.6,Math.cos(a)*4]} rotation={[0,a,0]}>
      <planeGeometry args={[1.7,2]}/><meshBasicMaterial map={map} side={THREE.DoubleSide} toneMapped={false}/>
    </mesh>})}</group>
}
export default function Scene(){
  return <Canvas camera={{position:[0,0,40],fov:50}}><Stars/><Ring/></Canvas>
}
