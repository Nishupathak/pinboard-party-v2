import {createRoot} from 'react-dom/client'
import {useEffect,useState} from 'react'
import {motion,MotionConfig} from 'framer-motion'
import Scene from './Scene.jsx'
import Booth from './Booth.jsx'
import initBoard from './board.js'
import html from './board.html?raw'
import './style.css'

const board={__html:html}
const pop={initial:{opacity:0,y:60,rotateX:30},animate:{opacity:1,y:0,rotateX:0},style:{transformPerspective:900}}
function App(){
  const [page,setPage]=useState(location.hash.slice(1)||'home')
  useEffect(()=>{initBoard();const f=()=>{setPage(location.hash.slice(1)||'home');scrollTo(0,0)};addEventListener('hashchange',f)},[])
  const go=p=>location.hash=p
  return <MotionConfig reducedMotion="user">
    {page==='home'?<header className="hero"><Scene/>
      <motion.div className="copy" {...pop} transition={{type:'spring',delay:.8}}>
        <img src="/logo.svg" alt="" width="96" height="96"/><h1>SNAPIVORA</h1><p>Snap it. Pin it. Manifest it.</p>
        <div className="cards">{[['board','📌 Vision board'],['booth','📸 Photobooth']].map(([p,n])=>
          <motion.button key={p} whileHover={{scale:1.1,rotateY:14}} whileTap={{scale:.95}} onClick={()=>go(p)}>{n}</motion.button>)}</div>
      </motion.div></header>
    :<nav className="bar"><img src="/logo.svg" alt="Snapifest" width="38" height="38"/>{[['home','Home'],['board','Vision board'],['booth','Photobooth']].map(([p,n])=>
      <button key={p} className={p===page?'go':''} onClick={()=>go(p)}>{n}</button>)}</nav>}
    <div hidden={page!=='board'} dangerouslySetInnerHTML={board}/>
    {page==='booth'&&<motion.div {...pop}><Booth onPin={src=>{window.pinToBoard(src);go('board')}}/></motion.div>}
  </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
