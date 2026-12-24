import {useEffect,useRef,useState} from 'react'

const W=480,H=640
const places={Studio:null,Paris:'Eiffel Tower Paris',Tokyo:'Tokyo street night',Agra:'Taj Mahal',Santorini:'Santorini Greece',
  'New York':'New York skyline',Alps:'Swiss Alps landscape',Dubai:'Dubai skyline',Bali:'Bali beach'}
const wear={None:null,Shades:['🕶️',0,2.1],Crown:['👑',-1.6,2],'Top hat':['🎩',-1.9,2.4],Cap:['🧢',-1.4,2.3],Bow:['🎀',-1.5,1.4],Flower:['🌸',-1.3,1.1]}
const stickers=['✨','💖','🦋','🌈','⭐','🔥','🎉','🐶','🍕','✌️']

export default function Booth({onPin}){
  const view=useRef(),video=useRef(),st=useRef({bg:null,acc:null,stk:[],drag:null})
  const [on,setOn]=useState(false),[msg,setMsg]=useState(''),[count,setCount]=useState(''),[strip,setStrip]=useState(null)
  const [flash,setFlash]=useState(0),[choices,setChoices]=useState([])

  useEffect(()=>{
    if(!on)return
    let raf,stream,seg,face,dead=false
    const v=video.current,g=view.current.getContext('2d')
    const person=document.createElement('canvas'),mask=document.createElement('canvas')
    async function start(){
      try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}})}
      catch{setMsg('Camera could not open. Allow camera access and use https or localhost.');setOn(false);return}
      if(dead){stream.getTracks().forEach(t=>t.stop());return}
      v.srcObject=stream;await v.play().catch(()=>{});loop()
      setMsg('Loading backgrounds and accessories…')
      try{
        const m=await import('@mediapipe/tasks-vision')
        const files=await m.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm')
        const base='https://storage.googleapis.com/mediapipe-models/'
        seg=await m.ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:base+'image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'},runningMode:'VIDEO',outputConfidenceMasks:true})
        face=await m.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:base+'face_landmarker/face_landmarker/float16/latest/face_landmarker.task'},runningMode:'VIDEO'})
        setMsg('Ready. Drag stickers to move them.')
      }catch{setMsg('Effects could not load. You can still take photos with stickers.')}
    }
    function loop(){
      if(dead)return
      raf=requestAnimationFrame(loop)
      const vw=v.videoWidth,vh=v.videoHeight;if(!vw)return
      const s=st.current,cw=Math.min(vw,vh*W/H),ch=cw*H/W,sx=(vw-cw)/2,sy=(vh-ch)/2
      const mirror=(ctx,img,x,y,w,h)=>{ctx.save();ctx.translate(W,0);ctx.scale(-1,1);ctx.drawImage(img,x,y,w,h,0,0,W,H);ctx.restore()}
      if(s.bg&&seg){
        const r=seg.segmentForVideo(v,performance.now()),cm=r.confidenceMasks[0],data=cm.getAsFloat32Array()
        mask.width=cm.width;mask.height=cm.height
        const id=new ImageData(cm.width,cm.height)
        for(let i=0;i<data.length;i++)id.data[i*4+3]=data[i]*255
        mask.getContext('2d').putImageData(id,0,0);r.close()
        person.width=W;person.height=H
        const p=person.getContext('2d'),kx=mask.width/vw,ky=mask.height/vh
        mirror(p,mask,sx*kx,sy*ky,cw*kx,ch*ky)
        p.globalCompositeOperation='source-in';mirror(p,v,sx,sy,cw,ch)
        const b=s.bg,k=Math.max(W/b.width,H/b.height)
        g.drawImage(b,(W-b.width*k)/2,(H-b.height*k)/2,b.width*k,b.height*k)
        g.drawImage(person,0,0)
      }else mirror(g,v,sx,sy,cw,ch)
      g.textAlign='center';g.textBaseline='middle'
      const lm=s.acc&&face&&face.detectForVideo(v,performance.now()).faceLandmarks[0]
      if(lm){
        const pt=i=>[W-(lm[i].x*vw-sx)*W/cw,(lm[i].y*vh-sy)*H/ch]
        const a=pt(263),b=pt(33),d=Math.hypot(b[0]-a[0],b[1]-a[1])
        g.save();g.translate((a[0]+b[0])/2,(a[1]+b[1])/2);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
        g.font=`${d*s.acc[2]}px sans-serif`;g.fillText(s.acc[0],0,d*s.acc[1]);g.restore()
      }
      g.font='70px sans-serif';s.stk.forEach(k=>g.fillText(k.t,k.x,k.y))
    }
    start()
    return ()=>{dead=true;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());seg?.close();face?.close()}
  },[on])

  const load=url=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>st.current.bg=i;i.onerror=()=>setMsg('That view would not load. Try another.');i.src=url}
  async function go(q){
    setChoices([]);st.current.bg=null;if(!q)return
    try{const r=await fetch('https://api.openverse.org/v1/images/?page_size=6&mature=false&q='+encodeURIComponent(q))
      if(!r.ok)throw new Error('Image search failed')
      const d=await r.json()
      const results=Array.isArray(d.results)?d.results:[]
      setChoices(results)
      if(results[0])load(results[0].thumbnail)
      else setMsg('No matching views found. Try another place.')
    }catch{setMsg('Could not fetch that place. Wait a minute and try again.')}
  }
  const at=e=>{const r=view.current.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
  const down=e=>{const p=at(e);st.current.drag=[...st.current.stk].reverse().find(k=>Math.hypot(k.x-p.x,k.y-p.y)<45);e.target.setPointerCapture(e.pointerId)}
  const move=e=>{const k=st.current.drag;if(k)Object.assign(k,at(e))}
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  async function shoot(){
    setStrip(null)
    const out=document.createElement('canvas');out.width=520;out.height=2060
    const g=out.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,520,2060)
    for(let n=0;n<3;n++){
      for(let t=3;t;t--){setCount(t);await wait(900)}
      if(!view.current)return
      g.drawImage(view.current,20,20+n*660);setFlash(f=>f+1);setCount('Nice!');await wait(700)
    }
    g.fillStyle='#2a1a4a';g.font="48px 'Caveat Brush',cursive";g.textAlign='center';g.fillText('Snapifest',260,2030)
    setCount('');setStrip(out.toDataURL())
  }
  const busy=count!==''
  return <div className="booth">
    <video ref={video} playsInline muted hidden/>
    <canvas ref={view} className="live" width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={()=>st.current.drag=null}/>
    <p className="count">{count}</p>{flash>0&&<div className="flash" key={flash}/>}
    <div className="bar">{on?<button className="go" disabled={busy} onClick={shoot}>Take 3 photos</button>
      :<button className="go" onClick={()=>setOn(true)}>Open camera</button>}</div>
    <p>{msg}</p>
    <section><h2>Travel to</h2><div className="bar">{Object.entries(places).map(([n,q])=><button key={n} onClick={()=>go(q)}>{n}</button>)}</div>
      <div className="grid">{(choices||[]).map(c=><img key={c.id} src={c.thumbnail} alt={c.title} title={'By '+c.creator} onClick={()=>load(c.thumbnail)}/>)}</div></section>
    <section><h2>Wear</h2><div className="bar">{Object.entries(wear).map(([n,a])=><button key={n} onClick={()=>st.current.acc=a}>{a?.[0]} {n}</button>)}</div></section>
    <section><h2>Stickers</h2>{stickers.map(t=><button className="st" key={t} onClick={()=>st.current.stk.push({t,x:80+Math.random()*320,y:80+Math.random()*200})}>{t}</button>)}
      <button onClick={()=>st.current.stk=[]}>Clear</button></section>
    {strip&&<section className="result"><img className="strip" src={strip} alt="Your photo strip"/><div className="bar">
      <a className="file" href={strip} download="photo-strip.png">Download</a><button className="go" onClick={()=>onPin(strip)}>Add to my board</button><button onClick={()=>setStrip(null)}>Close</button></div></section>}
  </div>
}
