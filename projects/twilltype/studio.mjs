import {compile,csv} from './compiler.mjs'
import {examples} from './examples.mjs'
import {render} from './weave.mjs'
const $=s=>document.querySelector(s)
const code=$('#source'),surface=$('#draw'),base=document.createElement('canvas')
const buttons=['#print','#plan','#cloth','#structure']
let d,geo,state='stripe',structure=false,x=0,y=0,next='',dirty=false,changed=false,compiled=''
function tag(parent,n,txt){
 const a=document.createElement(n)
 if(txt!==undefined)a.textContent=txt
 parent.append(a)
 return a
}
function check(level,message){
 $('#check').dataset.level=level
 $('#check').textContent=message
}
function lock(b){
 for(const id of buttons)$(id).disabled=b
 $('#message').hidden=!b
 $('#draw').tabIndex=b?-1:0
 if(b){
  $('#message').textContent=d?'Last compiled preview':'Compile to preview'
  $('#read').textContent='Compile the draft to inspect its crossings.'
 }
}
function colorize(errorLine){
 const lines=code.value.split('\n'),fmt=$('#format'),nums=$('#numbers')
 fmt.replaceChildren()
 nums.textContent=lines.map((_,i)=>i+1).join('\n')
 lines.forEach((s,i)=>{
   if(errorLine===i+1)tag(fmt,'mark',s)
   else{
    const k=s.indexOf('//'),part=k<0?s:s.slice(0,k)
    for(const tok of part.split(/(\s+)/)){
     if(/^(loom|yarn|thread|repeat|pick|shift|end|limit)$/.test(tok))tag(fmt,'b',tok)
     else if(/^-?\d+$/.test(tok))tag(fmt,'span',tok)
     else fmt.append(tok)
    }
    if(k>=0)tag(fmt,'em',s.slice(k))
   }
   fmt.append('\n')
 })
 sync()
}
function sync(){
 $('#numbers').scrollTop=code.scrollTop
 $('#format').scrollTop=code.scrollTop
 $('#format').scrollLeft=code.scrollLeft
}
function inspect(){
 if(!d||dirty)return
 const {w,h,s,pad}=geo,c=surface.getContext('2d')
 x=Math.max(0,Math.min(w-1,x))
 y=Math.max(0,Math.min(h-1,y))
 const e=d.ends[x],p=d.picks[y],up=d.grid[y][x],thread=up?e:p
 c.drawImage(base,0,0)
 const a=pad+x*s,b=pad+y*s
 c.fillStyle='#b13110'
 c.fillRect(a,-1+pad-13,s,8)
 c.fillRect(pad-14,b,8,s)
 c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(a,b,s,s)
 c.strokeStyle='#30172d';c.lineWidth=3;c.strokeRect(a,b,s,s)
 const label='End '+(x+1)+' · Pick '+(y+1)+' · '+thread.name+' '+(up?'warp':'weft')+' on top · Line '+thread.line
 $('#read').textContent=label+(structure?' · Dark shows raised warp.':'')
 surface.setAttribute('aria-label',w+' ends by '+h+' picks. '+label+'. Use the arrow keys to inspect.')
}
function preview(){
 if(!d||dirty)return
 geo=render(base,d,structure)
 surface.width=base.width;surface.height=base.height
 $('#structure').setAttribute('aria-pressed',String(structure))
 $('#cloth').setAttribute('aria-pressed',String(!structure))
 resize()
 inspect()
}
function resize(){
 if(!geo)return
 const host=$('#loom'),scale=Math.min(.96*host.clientWidth/surface.width,Math.max(70,host.clientHeight-32)/surface.height)
 surface.style.width=Math.floor(surface.width*scale)+'px'
 surface.style.height=Math.floor(surface.height*scale)+'px'
}
function statusText(){
 const longest=d.floats[0]
 return longest?d.floats.length+' long floats · '+longest.axis+' '+(longest.index+1)+' spans '+longest.length+' on the '+longest.face:'No floats over '+d.max
}
function run(){
 const text=code.value
 try{
  d=compile(text)
  compiled=text;dirty=false
  colorize();lock(false)
  $('#palette').replaceChildren()
  for(const [key,hex] of d.yarns){
    const el=tag($('#palette'),'span')
    tag(el,'i').style.backgroundColor=hex
    el.append(key)
    tag(el,'small',hex)
    el.title=hex
  }
  check(d.floats.length?'warn':'ok',statusText())
  preview()
  report()
 }catch(e){
  if(!e.line)throw e
  dirty=true
  lock(true);colorize(e.line);check('bad',e.message)
  code.scrollTop=Math.max(0,(e.line-2)*parseFloat(getComputedStyle(code).lineHeight))
  sync()
 }
}
function report(){
 const root=$('#report')
 root.replaceChildren()
 tag(root,'p',d.shafts+' shafts · '+d.ends.length+' ends · '+d.picks.length+' picks. '+statusText()+'.')
 tag(root,'p','Yarns · '+Array.from(d.yarns,([n,color])=>n+' '+color).join(' / '))
 tag(root,'h3','Thread from left to right')
 let a=0
 while(a<d.ends.length){
  let b=a+1
  while(b<d.ends.length&&d.ends[b].name===d.ends[a].name)b++
  tag(root,'p','Ends '+(a+1)+'–'+b+' · '+d.ends[a].name+' · '+d.ends.slice(a,b).map(e=>e.shaft).join(' '))
  a=b
 }
 tag(root,'h3','Raise shafts for each pick')
 const table=tag(root,'table'),head=tag(tag(table,'thead'),'tr'),body=tag(table,'tbody')
 for(const h of ['Pick','Weft','Raise','Line'])tag(head,'th',h)
 d.picks.forEach((p,j)=>{
  const row=tag(body,'tr')
  for(const v of [j+1,p.name,p.raised.join(' '),p.line])tag(row,'td',v)
 })
 if(d.floats.length){
  tag(root,'h3','Longest floats')
  for(const f of d.floats.slice(0,10))tag(root,'p',f.axis+' '+(f.index+1)+' · '+f.face+' · crossings '+(f.start+1)+'–'+(f.start+f.length))
 }
 tag(root,'p','Rising shed. The swatch is finite. Inspect repeat edges and test the yarn before weaving.')
 $('#printout').replaceChildren()
 tag($('#printout'),'h2','Twilltype · Lift plan')
 $('#printout').append(root.cloneNode(true))
 $('#printout').lastChild.removeAttribute('id')
}
function load(key){
 state=key
 $('#sample').value=state
 code.value=examples[key]
 code.scrollTop=code.scrollLeft=0
 changed=false;x=8;y=11;structure=false;run()
}
$('#sample').onchange=e=>{
 if(!changed)return load(e.target.value)
 next=e.target.value
 e.target.value='own'
 $('#swap').showModal()
}
$('#replace').onclick=()=>{$('#swap').close();load(next)}
code.oninput=()=>{
 changed=code.value!==examples[state]
 $('#sample').value=changed?'own':state
 dirty=code.value!==compiled
 colorize()
 if(!dirty)return run()
 lock(true)
 $('#printout').replaceChildren()
 check('pending','Changes waiting')
}
code.onscroll=sync
code.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}
}
$('#run').onclick=run
$('#cloth').onclick=()=>{structure=false;preview()}
$('#structure').onclick=()=>{structure=true;preview()}
surface.onclick=e=>{
 if(dirty||!geo)return
 const r=surface.getBoundingClientRect()
 x=Math.floor(((e.clientX-r.left)*surface.width/r.width-geo.pad)/geo.s)
 y=Math.floor(((e.clientY-r.top)*surface.height/r.height-geo.pad)/geo.s)
 inspect()
}
surface.onkeydown=e=>{
 const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(direction){
  e.preventDefault()
  x+=direction[0];y+=direction[1];inspect()
 }
}
function download(name,blob){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
$('#save').onclick=()=>download('pattern.twill',new Blob([code.value],{type:'text/plain'}))
$('#csv').onclick=()=>download('lift-plan.csv',new Blob([csv(d)],{type:'text/csv'}))
$('#png').onclick=()=>{
 const pic=document.createElement('canvas'),full=document.createElement('canvas')
 const {s,w,h,pad}=render(full,d,false)
 pic.width=Math.round(w*s);pic.height=Math.round(h*s)
 pic.getContext('2d').drawImage(full,-pad,-pad)
 pic.toBlob(b=>{if(b)download('cloth.png',b)})
}
$('#print').onclick=()=>window.print()
$('#plan').onclick=()=>{$('#sheet').showModal();$('#sheet').scrollTop=0}
$('#help').onclick=()=>{$('#guide').showModal();$('#guide').scrollTop=0}
for(const btn of document.querySelectorAll('.close'))btn.onclick=()=>btn.closest('dialog').close()
new ResizeObserver(resize).observe($('#loom'))
load('stripe')
document.fonts.ready.then(()=>{sync();preview()})
