export default function initBoard(){
document.body.append(document.getElementById('printimg'));

const $=id=>document.getElementById(id),c=$('c'),x=c.getContext('2d');
let items=[],sel=null,drag=null;
function draw(showSel=true){
  x.fillStyle=$('theme').value;x.fillRect(0,0,c.width,c.height);
  x.textAlign='center';x.textBaseline='middle';
  for(const i of items){
    x.save();x.translate(i.x,i.y);x.rotate(i.r*Math.PI/180);
    if(i.img){x.fillStyle='#fff';x.fillRect(-i.w/2-14,-i.h/2-14,i.w+28,i.h+28);x.drawImage(i.img,-i.w/2,-i.h/2,i.w,i.h)}
    else{x.font=`${i.fs}px 'Caveat Brush',cursive`;i.w=x.measureText(i.text).width;i.h=i.fs;
      x.lineWidth=i.fs/8;x.strokeStyle='#fff';x.lineJoin='round';x.strokeText(i.text,0,0);x.fillStyle='#2a1a4a';x.fillText(i.text,0,0)}
    if(showSel&&i===sel){x.strokeStyle='#ff4f8b';x.lineWidth=6;x.setLineDash([16,10]);x.strokeRect(-i.w/2-20,-i.h/2-20,i.w+40,i.h+40)}
    x.restore();
  }
  x.font="130px 'Caveat Brush',cursive";x.lineWidth=18;x.strokeStyle='#fff';x.lineJoin='round';
  x.strokeText($('title').value,620,110);x.fillStyle='#ff4f8b';x.fillText($('title').value,620,110);
}
function add(o){const i={x:300+Math.random()*640,y:450+Math.random()*850,r:Math.random()*12-6,...o};items.push(i);select(i)}
function select(i){sel=i;if(i){$('size').value=i.img?i.w:i.fs*3;$('rot').value=i.r}draw()}
function addImage(src){const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>add({img,w:420,h:420*img.height/img.width});
  img.onerror=()=>$('msg').textContent='That picture would not load. Try another one.';img.src=src}
$('search').onsubmit=async e=>{e.preventDefault();const q=$('q').value.trim();if(!q)return;$('msg').textContent='Searching…';
  try{const r=await fetch('https://api.openverse.org/v1/images/?page_size=20&mature=false&q='+encodeURIComponent(q));
    if(!r.ok)throw 0;const d=await r.json();$('results').innerHTML='';
    d.results.forEach(p=>{const im=new Image();im.src=p.thumbnail;im.alt=p.title||q;im.title='By '+(p.creator||'unknown');im.onclick=()=>addImage(p.thumbnail);$('results').append(im)});
    $('msg').textContent=d.results.length?'Tap a picture to pin it.':'Nothing found. Try a simpler word.';
  }catch{$('msg').textContent='Search is busy or offline. Wait a minute, or add your own pictures.'}};
$('up').onchange=e=>{[...e.target.files].forEach(f=>addImage(URL.createObjectURL(f)));e.target.value=''};
'✨ 💖 🌸 🦋 🌈 ⭐ 🔥 ✈️ 🏝️ 💰 🎓 💻 🏋️ 🚗 🏡 🎧 📚 🍜 🐶 🌙 👑 📌'.split(' ').forEach(s=>{const b=document.createElement('button');b.className='st';b.textContent=s;b.onclick=()=>add({text:s,fs:140});$('stickers').append(b)});
$('addword').onclick=()=>{const t=$('word').value.trim();if(t){add({text:t,fs:100});$('word').value=''}};
function pos(e){const b=c.getBoundingClientRect();return{x:(e.clientX-b.left)*c.width/b.width,y:(e.clientY-b.top)*c.height/b.height}}
c.onpointerdown=e=>{const p=pos(e);const hit=[...items].reverse().find(i=>{const a=-i.r*Math.PI/180,dx=p.x-i.x,dy=p.y-i.y;
  return Math.abs(dx*Math.cos(a)-dy*Math.sin(a))<i.w/2+14&&Math.abs(dx*Math.sin(a)+dy*Math.cos(a))<i.h/2+14});
  select(hit||null);if(hit){drag={x:p.x-hit.x,y:p.y-hit.y};c.setPointerCapture(e.pointerId)}};
c.onpointermove=e=>{if(!drag)return;const p=pos(e);sel.x=p.x-drag.x;sel.y=p.y-drag.y;draw()};
c.onpointerup=c.onpointercancel=()=>drag=null;
$('size').oninput=e=>{if(!sel)return;const v=+e.target.value;if(sel.img){sel.h*=v/sel.w;sel.w=v}else sel.fs=v/3;draw()};
$('rot').oninput=e=>{if(sel){sel.r=+e.target.value;draw()}};
$('del').onclick=()=>{items=items.filter(i=>i!==sel);select(null)};
$('front').onclick=()=>{if(sel){items=items.filter(i=>i!==sel).concat(sel);draw()}};
$('surprise').onclick=()=>{items.forEach((i,n)=>{i.x=340+(n%2)*560+Math.random()*60;i.y=420+Math.floor(n/2)*(1150/Math.max(1,Math.ceil(items.length/2)-1||1));i.r=Math.random()*20-10});draw()};
$('theme').onchange=$('title').oninput=()=>draw();
function png(){draw(false);const u=c.toDataURL('image/png');draw();return u}
$('save').onclick=()=>{const a=document.createElement('a');a.download='vision-board.png';a.href=png();a.click()};
$('print').onclick=()=>{const p=$('printimg');p.onload=()=>window.print();p.src=png()+''};
document.fonts.ready.then(()=>draw());draw();

window.pinToBoard=addImage;
document.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t.dataset.tab));
}
