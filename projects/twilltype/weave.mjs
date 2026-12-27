// Draw the lower strand first, then span consecutive exposed crossings as one float.
function fiber(c,x,y,step,length,vertical,color){
 c.save()
 c.translate(x,y)
 if(vertical)c.rotate(Math.PI/2)
 c.scale(step,step)
 const r=.493,L=length+.2
 c.beginPath()
 c.roundRect(-.1,-r,L,2*r,.18)
 c.clip()
 c.fillStyle=color
 c.fillRect(-.1,-r,L,2*r)
 const g=c.createLinearGradient(0,-r,0,r)
 const levels=vertical?[.24,.06,-.22,-.10,.34]:[.24,-.20,-.09,.12,.32]
 levels.forEach((v,i)=>g.addColorStop(i/4,(v<0?'rgba(255,254,229,':'rgba(48,13,8,')+Math.abs(v)+')'))
 c.fillStyle=g
 c.fillRect(-.1,-r,L,2*r)
 c.lineWidth=.034
 for(let i=0;i<length*7+5;i++){
  c.beginPath();c.moveTo(-.53+i/7,-.54);c.lineTo(-.04+i/7,.55)
  c.strokeStyle=i%2?'#4b261119':'#fff7cf4b';c.stroke()
 }
 const shade=c.createLinearGradient(-.1,0,L-.1,0)
 const stop=.33/L
 shade.addColorStop(0,'#251210aa');shade.addColorStop(stop,'#25121000')
 shade.addColorStop(1-stop,'#25121000');shade.addColorStop(1,'#251210aa')
 c.fillStyle=shade
 c.fillRect(-.1,-r,L,2*r)
 c.restore()
}
function span(n,on,draw){
 let i=0
 while(i<n){
  if(!on(i)){i++;continue}
  const a=i
  while(i<n&&on(i))i++
  draw(a,i-a)
 }
}
function ruler(c,n,s){
 const interval=[1,2,4,8,12,16].find(j=>s*j>68)||24
 c.beginPath();c.moveTo(0,-19);c.lineTo(s*n,-19)
 for(let i=0;i<=n;i++){
   c.moveTo(i*s,-19);c.lineTo(i*s,i%interval?-27:-36)
 }
 c.strokeStyle='#2f1a27';c.lineWidth=1.8;c.stroke()
 c.textAlign='center';c.fillStyle='#2f1a27';c.font='500 22px Mono'
 for(let i=interval;i<=n;i+=interval)c.fillText(i,s*(i-.5),-48)
 if(n%interval>0&&n*s>85&&(n%interval)*s>52)c.fillText(n,s*(n-.5),-48)
 if(interval>1&&s*(interval-1)>41)c.fillText(1,s/2,-48)
}
export function render(base,d,structure){
 const w=d.ends.length,h=d.picks.length,s=Math.min(48,1110/Math.max(w,h)),pad=84
 base.width=Math.ceil(w*s)+pad+5
 base.height=Math.ceil(h*s)+pad+5
 const c=base.getContext('2d')
 c.translate(pad,pad)
 c.save();ruler(c,w,s);c.restore()
 c.save()
 c.beginPath();c.moveTo(-19,0);c.lineTo(-19,s*h)
 for(let i=0;i<=h;i++){
   c.moveTo(-19,i*s);c.lineTo(i%4?-27:-36,i*s)
 }
 c.strokeStyle='#2f1a27';c.lineWidth=1.8;c.stroke()
 c.textAlign='right';c.font='500 22px Mono';c.fillStyle='#2f1a27'
 const step=[1,2,4,8,12,16].find(i=>i*s>60)||16
 for(let i=step;i<=h;i+=step)c.fillText(i,-42,(i-.5)*s+8)
 if(step>1&&(step-1)*s>37)c.fillText('1',-42,s/2+8)
 c.restore()
 c.beginPath();c.rect(0,0,s*w,s*h);c.clip()
 c.fillStyle='#412633';c.fillRect(0,0,w*s,h*s)
 if(structure){
   d.grid.forEach((row,y)=>row.forEach((up,x)=>{
     c.fillStyle=up?'#331832':'#fffaf1'
     c.fillRect(s*x+.7,s*y+.7,s-1.4,s-1.4)
   }))
 }else{
   d.ends.forEach((e,x)=>fiber(c,(x+.5)*s,0,s,h,true,d.yarns.get(e.name)))
   d.picks.forEach((p,y)=>fiber(c,0,(y+.5)*s,s,w,false,d.yarns.get(p.name)))
   d.picks.forEach((p,y)=>span(w,x=>!d.grid[y][x],(a,n)=>fiber(c,a*s,(y+.5)*s,s,n,false,d.yarns.get(p.name))))
   d.ends.forEach((e,x)=>span(h,y=>d.grid[y][x],(a,n)=>fiber(c,(x+.5)*s,a*s,s,n,true,d.yarns.get(e.name))))
 }
 return {s,pad,w,h}
}
