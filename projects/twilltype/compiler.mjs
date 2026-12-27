export class DraftError extends Error{
 constructor(line,message){super('Line '+line+' · '+message);this.line=line}
}
const fail=(n,s)=>{throw new DraftError(n,s)}
const integer=(token,a,b,line,name)=>{
 if(!/^-?\d+$/.test(token)||Number(token)<a||Number(token)>b)fail(line,name+' must be an integer from '+a+' to '+b+'.')
 return Number(token)
}
function name(t,n){
 if(!/^[a-z][a-z0-9_]{0,19}$/.test(t||''))fail(n,'Use a lowercase yarn name of up to 20 characters.')
 return t
}
export function parse(source){
 if(typeof source!=='string'||source.length>12000)fail(1,'Source limit is 12,000 characters.')
 const lines=source.split(/\r\n?|\n/),tree={type:'draft',children:[]},stack=[tree]
 if(lines.length>256)fail(257,'Use at most 256 lines.')
 for(const [i,raw] of lines.entries()){
  const text=raw.split('//')[0].trim(),n=i+1
  if(!text)continue
  const [op,...args]=text.split(/\s+/),[a,b,c]=args
  const node={type:op,line:n}
  const syntax=(ok,example)=>{if(!ok)fail(n,'Expected '+example+'.')}
  if(!tree.children.length&&op!=='loom')fail(n,'Start with a loom declaration.')
  if(op==='end'){
   syntax(!args.length,'end on its own')
   if(stack.length===1)fail(n,'No repeat to close.')
   if(!stack.pop().children.length)fail(n,'A repeat needs a body.')
   continue
  }
  if(stack.length>1&&['loom','limit','yarn'].includes(op))fail(n,'Keep declarations outside repeats.')
  switch(op){
   case 'loom':
    syntax(args.length===1,'loom 4')
    if(tree.children.length)fail(n,'Declare the loom only once.')
    node.count=integer(a,2,16,n,'Shaft count')
    break
   case 'yarn':
    syntax(args.length===2&&/^#[0-9a-fA-F]{6}$/.test(b),'yarn brick #bb4c39')
    node.name=name(a,n);node.color=b
    break
   case 'thread':
   case 'pick':{
    const warp=op==='thread'
    syntax(args.length>=(warp?3:2),warp?'thread 4 brick 1 2 3 4':'pick oat 1 2')
    node.count=warp?integer(a,1,96,n,'Thread count'):1
    node.name=name(warp?b:a,n)
    node.shafts=args.slice(warp?2:1).map(x=>integer(x,1,tree.children[0].count,n,'Shaft'))
    if(!warp&&new Set(node.shafts).size!==node.shafts.length)fail(n,'List each raised shaft once.')
    if(!warp&&node.shafts.length===tree.children[0].count)fail(n,'Lower at least one shaft to make a shed.')
    break
   }
   case 'limit':
    syntax(args.length===1,'limit 3');node.max=integer(a,1,96,n,'Float limit')
    break
   case 'repeat':
    if(stack.length>4)fail(n,'Nest at most four repeats.')
    syntax(args.length===1||args.length===3&&b==='shift','repeat 8 or repeat 8 shift 1')
    node.count=integer(a,1,96,n,'Repeat count')
    node.shift=c===undefined?0:integer(c,-16,16,n,'Shift')
    node.children=[]
    break
   default:fail(n,'Unknown instruction. Open the language guide.')
  }
  stack.at(-1).children.push(node)
  if(op==='repeat')stack.push(node)
 }
 if(stack.length>1)fail(stack.at(-1).line,'Close this repeat with end.')
 if(!tree.children.length)fail(1,'Start with a loom declaration.')
 return tree
}
export function compile(source){
 const tree=parse(source),shafts=tree.children[0].count,yarns=new Map(),ends=[],picks=[]
 const rotate=(x,d)=>1+((x-1+d)%shafts+shafts)%shafts
 let max=null
 function emit(nodes,offset=0){
  for(const op of nodes){
   const {line,name,type}=op
   if(type==='loom')continue
   if(type==='yarn'){
    if(yarns.has(name))fail(line,'Yarn '+name+' already exists.')
    if(yarns.size>=12)fail(line,'Use at most twelve yarns.')
    yarns.set(name,op.color);continue
   }
   if(type==='limit'){
    if(max!==null)fail(line,'Declare the float limit once.')
    max=op.max;continue
   }
   if(type==='repeat'){
    for(let i=0;i<op.count;i++)emit(op.children,offset+i*op.shift)
    continue
   }
   if(!yarns.has(name))fail(line,'Declare yarn '+name+' before using it.')
   if(type==='thread'){
    if(picks.length)fail(line,'Finish the threading before the first pick.')
    if(ends.length+op.count*op.shafts.length>96)fail(line,'The swatch exceeds 96 ends.')
    for(let k=0;k<op.count;k++)for(const shaft of op.shafts)ends.push({shaft:rotate(shaft,offset),name,line})
   }else{
    if(!ends.length)fail(line,'Thread the loom before picking.')
    if(picks.length>=96)fail(line,'The swatch exceeds 96 picks.')
    const raised=op.shafts.map(x=>rotate(x,offset)).sort((a,b)=>a-b)
    picks.push({raised,name,line})
   }
  }
 }
 emit(tree.children)
 if(!ends.length||!picks.length)fail(tree.children.at(-1).line,'Include both thread and pick instructions.')
 const grid=picks.map(p=>ends.map(e=>p.raised.includes(e.shaft)))
 const floats=[]
 max??=4
 const check=(axis,k,len,over)=>{
   let a=0
   for(let b=1;b<=len;b++){
    if(b<len&&over(b)===over(a))continue
    if(b-a>max)floats.push({axis,index:k,start:a,length:b-a,face:over(a)?'front':'back'})
    a=b
   }
 }
 ends.forEach((_,x)=>check('warp',x,picks.length,i=>grid[i][x]))
 picks.forEach((_,y)=>check('weft',y,ends.length,i=>!grid[y][i]))
 floats.sort((a,b)=>b.length-a.length)
 return {tree,shafts,yarns,ends,picks,grid,floats,max}
}
export function csv(d){
 return ['pick,weft,hex,raised_shafts,source_line',...d.picks.map((p,i)=>
 [i+1,p.name,d.yarns.get(p.name),'"'+p.raised.join(' ')+'"',p.line].join(','))].join('\r\n')+'\r\n'
}
