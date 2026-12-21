// Pose anchors use the midpoint beneath the shoes.
export const skins=['#f9d6c3','#e2ac89','#c38765','#955e49','#68403a']
export const outfits=['#96415a','#516683','#53776f','#996b5a','#62547d','#43465c']
export const hairStyles=['Side part','Curls','Bob','Long waves']

const cast={Sophia:0,Niama:2,Jawad:3,Hatim:4,Laila:5,Ayman:6,Hassan:7}
const sheets=[],poses=new Map()
const cell=(n,size,count)=>Math.round(n*size/count)

async function load(name,index){
  const image=new Image()
  image.src='/art/'+name+'.png'
  await image.decode()
  const canvas=document.createElement('canvas')
  canvas.width=image.naturalWidth
  canvas.height=image.naturalHeight
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(image,0,0)
  sheets[index]=ctx
}
export const spritesReady=typeof Image==='undefined'?Promise.resolve():Promise.all(['cast-a','cast-b','cast-c','miso'].map(load))

function rowFor(who,look){
  if(who==='Sophia'&&look.changed)return 1
  if(who in cast)return cast[who]
  const hair=look.hair??0
  if(who==='kid'&&hair<2)return hair===0?9:14
  if(who==='player'&&look.hair===undefined)return 8
  return 10+hair
}

function rgb(hex){
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
}

// Keep the ink and fabric lighting from the artwork. Only the warm skin
// swatches and red jacket dyes move with the character creator controls.
function palette(data,i,y,skin,coat){
  const r=data[i],g=data[i+1],b=data[i+2]
  if(y>.14&&y<.86&&r>128&&g>68&&r-g>14&&g-b>3&&r>b*1.16){
    const brightness=Math.min(1.14,r/247)
    data[i]=skin[0]*brightness
    data[i+1]=skin[1]*brightness+(g-r*.79)*.68
    data[i+2]=skin[2]*brightness+(b-r*.65)*.68
  }else if(y>.43&&y<.84&&r>35&&r>g*1.6&&r>b*1.2&&b>=g-5){
    const value=r/134
    data[i]=coat[0]*value;data[i+1]=coat[1]*value;data[i+2]=coat[2]*value
  }
}

// Eye centers in each painted row, before cropping. Only a narrow region
// inside each frame of the glasses closes, keeping the rims visible.
const eyes=[
  [130,165,82,669,83],[130,165,332,667,334],[129,166,588,664,587],
  [130,165,838,665,839],[130,165,1077,657,1078],[127,167,92,664,92],
  [130,165,333,664,332],[128,164,575,651,575],[128,165,837,658,837],
  [128,165,1091,657,1088],[120,165,103,654,101],[120,165,347,655,346],
  [120,165,597,655,597],[120,165,846,655,845],[120,165,1094,655,1095]
]
function eyelids(ctx,row,side,left,top,skin){
  const [x1,x2,y,x3,y3]=eyes[row]
  const specs=[2,3,5,6].includes(row)
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  const face=row>=8?skin:row===0||row===1?'#ffcfb8':'#f5b58f'
  for(const center of side?[x3]:[x1,x2]){
    const x=center-left,cy=(side?y3:y)-top
    const w=side?7:specs?9:11,h=specs?5:8
    ctx.fillStyle=face
    ctx.beginPath();ctx.ellipse(x,cy,w+1,h,0,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#301923';ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(x-w,cy);ctx.quadraticCurveTo(x,cy+5,x+w,cy);ctx.stroke()
  }
  ctx.restore()
}

function frame(row,column,{skin,coat,blink,cat=false}){
  const key=cat?'cat:'+row+':'+column:[row,column,skin,coat,blink].join(':')
  if(poses.has(key))return poses.get(key)
  const sheet=sheets[cat?3:Math.floor(row/5)]
  if(!sheet)return null
  const sw=sheet.canvas.width,sh=sheet.canvas.height,count=cat?2:5
  const x=cell(column,sw,count),y=cell(row%count,sh,count)
  const w=cell(column+1,sw,count)-x,h=cell(row%count+1,sh,count)-y
  const image=sheet.getImageData(x,y,w,h),data=image.data
  let minX=w,minY=h,maxX=-1,maxY=-1
  const complexion=skin&&rgb(skin),jacket=coat&&rgb(coat)
  for(let py=0;py<h;py++){
    for(let px=0;px<w;px++){
      const i=4*(py*w+px)
      const green=data[i+1],base=Math.max(data[i],data[i+2])
      // Remove saturated backing and suppress green spill on antialiased ink.
      if(green>base+82){data[i+3]=0;continue}
      if(green>base){
        data[i+1]=base
        if(green>base+24)data[i+3]=255-(green-base-24)*4
      }
      if(row>=8)palette(data,i,py/h,complexion,jacket)
      minX=Math.min(minX,px);maxX=Math.max(maxX,px)
      minY=Math.min(minY,py);maxY=Math.max(maxY,py)
    }
  }
  const tile=document.createElement('canvas')
  tile.width=maxX-minX+1;tile.height=maxY-minY+1
  const ctx=tile.getContext('2d')
  ctx.putImageData(image,-minX,-minY)
  if(blink)eyelids(ctx,row,column===2,x+minX,y+minY,skin)
  if(poses.size>=160)poses.clear()
  poses.set(key,tile)
  return tile
}

function cat(ctx,pose,height,blink){
  const sleeping=pose==='sleep',looking=pose==='look'
  const row=sleeping||looking?1:0
  const column=sleeping||(!looking&&blink)?1:0
  const tile=frame(row,column,{cat:true})
  if(!tile)return
  const h=Math.round(height*(sleeping?.32:.52))
  const w=Math.round(h*tile.width/tile.height)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(tile,-Math.floor(w/2),-h,w,h)
}

export function drawActor(ctx,who,look={},x,y,dir,t,moving=false,height=36){
  const blink=(t+who.length*.41+who.charCodeAt(0)*.13)%4.3<.13
  const child=who==='kid',side=dir===1||dir===2,back=dir===3
  const phase=moving?Math.floor(t*8)%4:0
  const step=phase%2
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  const size=Math.round(height*(child?.76:1))
  ctx.fillStyle='#0b081675'
  ctx.beginPath();ctx.ellipse(0,-1,size*(who==='cat'?.19:.25),size*.052,0,0,2*Math.PI);ctx.fill()
  if(who==='cat'){
    cat(ctx,look.catPose,height,blink)
  }else{
    const row=rowFor(who,look)
    const column=back?1:side?2+step:step?4:0
    const tile=frame(row,column,{
      skin:row>=8?look.skin??skins[1]:skins[0],
      coat:row>=8?look.outfit??outfits[0]:outfits[0],
      blink:blink&&!back&&!step
    })
    if(tile){
      if(dir===1||(!side&&phase===3))ctx.scale(-1,1)
      const w=Math.round(tile.width*size/tile.height)
      ctx.imageSmoothingEnabled=true
      ctx.imageSmoothingQuality='high'
      const rise=step?Math.max(1,Math.round(size*.025)):0
      if(back&&step){
        // The sheet only has one rear pose. Raise alternate heels independently.
        const cut=Math.floor(tile.height*.8),legs=Math.round(size*.2)
        ctx.drawImage(tile,0,0,tile.width,cut,-Math.floor(w/2),-size-rise,w,size-legs+rise)
        for(let i=0;i<2;i++){
          const foot=i===Number(phase===3)?rise*2:0
          ctx.drawImage(tile,i*tile.width/2,cut,tile.width/2,tile.height-cut,
            -Math.floor(w/2)+i*w/2,-legs,w/2,legs-foot)
        }
      }else ctx.drawImage(tile,-Math.floor(w/2),-size-rise,w,size)
    }
  }
  ctx.restore()
}
