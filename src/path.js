import {walkable,width,height} from './city.js'

// Demolition changes the facade but leaves the same streets open. Reuse
// buffers between taps, including a one-byte breadcrumb per pavement pixel.
const back=new Uint8Array(width*height)
const steps=[1,-1,width,-width]
// Leave a margin at building corners so paths do not follow the stair-step
// edges of a diagonal pavement. Use only as much queue space as the map needs.
const interior=new Uint8Array(width*height)
let size=0
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(!walkable(x,y))continue
  let radius=1
  while(radius<=4&&walkable(x-radius,y)&&walkable(x+radius,y)&&walkable(x,y-radius)&&walkable(x,y+radius))radius++
  if(radius>4){
    interior[x+y*width]=1
    size++
  }
}
const queue=new Int32Array(size)

function anchor(p){
  const x=Math.floor(p.x),y=Math.floor(p.y)
  for(let r=0;r<=10;r++)for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++){
    if(interior[i+j*width]&&clear(p,{x:i+.5,y:j+.5}))return i+j*width
  }
  return -1
}

function snap(x,y){
  if(walkable(x,y))return {x,y}
  let best=55**2,point
  for(let j=Math.ceil(y-55);j<=y+55;j++)for(let i=Math.ceil(x-55);i<=x+55;i++){
    const d=(x-i)**2+(y-j)**2
    if(d<=best&&walkable(i,j)){point={x:i,y:j};best=d}
  }
  return point
}

// Traverse every pixel crossed by the segment, including diagonal corners.
// Never smooth a route through a narrow building corner.
function clear(a,b){
  let i=Math.floor(a.x),j=Math.floor(a.y)
  const u=Math.floor(b.x),v=Math.floor(b.y)
  const dx=b.x-a.x,dy=b.y-a.y,sx=Math.sign(dx),sy=Math.sign(dy)
  let tx=dx?(i+(sx>0?1:0)-a.x)/dx:Infinity
  let ty=dy?(j+(sy>0?1:0)-a.y)/dy:Infinity
  while(i!==u||j!==v){
    if(i===u||ty<tx&&j!==v){
      j+=sy;ty+=Math.abs(1/dy)
    }else{
      if(Math.abs(ty-tx)<1e-9&&j!==v&&!walkable(i,j+sy))return false
      i+=sx;tx+=Math.abs(1/dx)
    }
    if(!walkable(i,j))return false
  }
  return true
}

export function route(x,y,tx,ty){
  if(!walkable(x,y)||!Number.isFinite(tx)||!Number.isFinite(ty))return []
  if(tx< -55||ty< -55||tx>width+55||ty>height+55)return []
  const goal=snap(tx,ty)
  if(!goal)return []
  const start={x,y}
  if(clear(start,goal))return [goal]
  const source=anchor(start),end=anchor(goal)
  if(source<0||end<0)return []
  back.fill(0)
  queue[0]=end;back[end]=5
  let count=1
  for(let k=0;k<count&&!back[source];k++){
    const current=queue[k]
    for(let j=0;j<4;j++){
      const next=current+steps[j]
      if(!back[next]&&interior[next]){
        queue[count++]=next
        back[next]=j+1
      }
    }
  }
  if(!back[source])return []
  const path=[start]
  for(let i=source;;i-=steps[back[i]-1]){
    path.push({x:i%width+.5,y:Math.floor(i/width)+.5})
    if(i===end)break
  }
  path.push(goal)
  const result=[]
  for(let i=0;i<path.length-1;){
    let j=i+1
    // Extend the sight line in short strides, then refine its last few pixels.
    while(j+16<path.length&&clear(path[i],path[j+16]))j+=16
    while(j+1<path.length&&clear(path[i],path[j+1]))j++
    result.push(path[j])
    i=j
  }
  return result
}
