// Coordinates refer to the actor's feet on the native district bitmap.
export const width=1536, height=1024
// Visible buildings have a door and a polygon for the demolition overlay.
// Trips outside this block return through the neighbor who arranged them.
const lots = [
  ['clinic','Aoi Clinic',3,['Surgery'],'gym'],
  ['shop','Kumo 24',5,['Counter'],'station'],
  ['kid','Little’s flat',8,['Flat'],[697,558],[[463,250],[624,205],[711,274],[710,378],[733,414],[706,438],[707,538],[604,581],[589,472],[552,439],[541,295]]],
  ['school','Old school',10,['Computer lab'],'books'],
  ['niama','Niama’s flat',12,['Apartment'],[832,549],[[650,120],[666,86],[799,55],[879,31],[978,70],[1000,113],[997,209],[938,234],[936,528],[772,518],[731,498],[732,410],[707,389],[708,274],[654,232]]],
  ['gym','Ayman’s gym',14,['Boxing ring'],[1037,575],[[939,233],[1083,187],[1169,190],[1227,218],[1227,281],[1161,307],[1159,431],[1139,449],[1137,578],[947,533]]],
  ['childhood','Sophia’s old house',16,['Hallway'],'sophia'],
  ['books','Laila’s books',19,['Bookshop','Study'],[531,657],[[267,293],[413,252],[539,296],[550,408],[587,482],[601,608],[410,679],[393,664],[390,363]]],
  ['roof','Lookout',21,['Rooftop'],'niama'],
  ['station','Station',24,['Platform','Ramen','Arcade','Server'],[290,829],[[61,401],[217,333],[291,330],[386,360],[387,581],[403,604],[392,756],[227,808],[181,753],[88,563],[60,562]]],
  ['sophia','Sophia’s records',26,['Records','Bedroom'],[1188,627],[[1164,308],[1230,287],[1230,213],[1288,141],[1463,174],[1523,212],[1514,321],[1530,332],[1518,498],[1460,554],[1463,640],[1423,652],[1344,573],[1247,613],[1143,596],[1142,444],[1164,417]]],
  ['home','Your house',28,['Living room','Bedroom','Workbench'],[1171,916],[[1075,683],[1344,577],[1421,646],[1410,828],[1207,899],[1124,876],[1078,738]]]
]
export const places=lots.map(([id,name,day,floors,door,site])=>{
  const [x,y]=site?door:lots.find(([other])=>other===door)[4]
  return {id,name,day,x,y,floors,site}
})
export const buildings=places.filter(p=>p.site)
export const plaza={id:'plaza',name:'Night market',x:752,y:783}
export const flowers={id:'flowers',name:'Flower corner',x:932,y:757}
export const gone=(id,day)=>day>places.find(p=>p.id===id)?.day

// Rasterize the plaza, steps and lower street once. Actor feet and automatic
// routes share this mask, including the gaps behind the two market stalls.
const floor=new Uint8Array(width*height)
function paint(value,...points){
  const ys=points.map(p=>p[1]),end=Math.max(...ys)
  for(let y=Math.min(...ys);y<end;y++){
    const cuts=[]
    for(let i=0;i<points.length;i++){
      const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length]
      if((y1>y)!==(y2>y))cuts.push(x1+(x2-x1)*(y-y1)/(y2-y1))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i<cuts.length;i+=2)floor.fill(value,y*width+Math.ceil(cuts[i]),y*width+Math.ceil(cuts[i+1]))
  }
}
paint(1,[169,846],[260,820],[398,771],[426,745],[435,705],[511,670],[512,643],
  [551,635],[559,647],[612,619],[603,598],[670,570],[681,556],[706,547],[767,530],
  [789,530],[876,535],[952,554],[993,565],[1024,557],[1103,584],[1147,611],
  [1199,624],[1199,638],[1064,684],[1058,727],[961,772],[887,839],[636,841],
  [573,800],[506,790],[442,787],[331,839],[268,881],[187,863])
// Arcade stairs, central stairs, street and the two short flights to the house.
paint(1,[45,580],[70,573],[208,826],[210,855],[173,852],[153,823])
paint(1,[697,830],[831,830],[858,941],[670,941])
paint(1,[353,1005],[515,950],[655,918],[878,925],[1059,972],[1126,974],
  [1198,1013],[1196,1019],[353,1019])
paint(1,[1037,986],[1072,935],[1148,893],[1194,909],[1193,925],[1140,993])
// Market counter, flower cart, lamp posts and shrubbery.
paint(0,[615,695],[636,665],[674,649],[670,607],[751,575],[787,579],[836,621],
  [838,737],[781,767],[631,730])
paint(0,[846,704],[856,661],[952,667],[981,692],[982,725],[948,746],[903,743])
paint(0,[790,585],[845,575],[881,603],[859,641],[821,654])
paint(0,[1043,723],[1064,676],[1086,667],[1099,703],[1054,756])
paint(0,[525,808],[525,755],[550,755],[550,808])
export function walkable(x,y){
  return x>=0&&x<width&&y>=0&&y<height&&floor[Math.floor(x)+Math.floor(y)*width]===1
}

const ink='#100f1e', light='#ffe2a2'
let c, seed
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function frame(x,y,w,h,col,border=ink){r(x-1,y-1,w+2,h+2,border);r(x,y,w,h,col)}
function glow(x,y,radius,color){
  const g=c.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  r(x-radius,y-radius,radius*2,radius*2,g)
}
function word(x,y,s,size,col=light){
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+size+'px Menlo, monospace';c.fillText(s,x,y+1)
}
function wire(x,y,X,Y,dip,color=ink){
  for(let i=x;i<X;i++){const u=(i-x)/(X-x);r(i,y+(Y-y)*u+4*dip*u*(1-u),1,1,color)}
}
const district=typeof Image==='undefined'?null:new Image()
export const cityReady=district?new Promise((resolve,reject)=>{
  district.onload=()=>resolve()
  district.onerror=()=>reject(new Error('Could not load the district artwork.'))
  district.src=new URL('../art/block.png',import.meta.url).href
}):Promise.resolve()

function buffer(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h;return el
}
let city,cityDay,lit,litKey

const ramp=(n,a,b)=>Math.max(0,Math.min(1,(n-a)/(b-a)))
// Strength of each kind of light, from 0 to 1, for a minute of the day.
export function sky(time){
  const tent=(a,b,c)=>Math.min(ramp(time,a,b),1-ramp(time,b,c))
  return {
    day:Math.min(ramp(time,360,570),1-ramp(time,960,1100)),
    glow:Math.max(tent(330,410,520),tent(1000,1085,1200)),
    night:Math.max(ramp(time,1170,1320),1-ramp(time,300,400))
  }
}
// The paintings are all lit for evening. Tint them toward the current hour,
// and drain color from the streets a little more every week.
export function grade(ctx,w,h,time,day=1,strength=1){
  const {day:sun,glow,night}=sky(time),late=Math.ceil(day/7)-1
  const tint=(mode,color,alpha)=>{
    if(alpha<=0)return
    ctx.globalCompositeOperation=mode
    ctx.globalAlpha=alpha*strength
    ctx.fillStyle=color
    ctx.fillRect(0,0,w,h)
  }
  ctx.save()
  tint('color-dodge','#8c8c84',sun*.62)
  tint('screen','#7d97a6',sun*.34)
  tint('soft-light','#ff7f50',glow*.7)
  tint('screen','#8a3d4c',glow*.26)
  tint('multiply','#53598f',night*.42)
  tint('saturation','#808080',late*.13)
  tint('multiply','#70748c',late*.1)
  ctx.restore()
}

function stripe(x,y,w){
  r(x,y-2,w,11,'#0e101b')
  r(x,y,w,7,'#d6923f')
  for(let j=0;j<7;j++)for(let i=x;i<x+w-10;i+=13)r(i+6-j,y+j,6,1,'#282133')
  r(x,y,w,1,'#fff3b760')
}

function demolition(p){
  const xs=p.site.map(v=>v[0]),ys=p.site.map(v=>v[1])
  const left=Math.min(...xs),top=Math.min(...ys)
  const w=Math.max(...xs)-left,h=Math.max(...ys)-top
  seed=p.day*721
  c.save()
  c.translate(left,top)
  c.beginPath()
  for(const [x,y] of p.site)c.lineTo(x-left,y-top)
  c.closePath()
  c.clip()
  // Mesh screen in front of the empty site. Narrow openings at its edges
  // keep the neighboring buildings and street lamps visible.
  r(0,0,w,h,'#0c0e1cf2')
  for(let i=0;i<w;i+=20){
    const roof=10+rnd(h/3)
    r(i,roof,20,h-roof,'#212139')
    for(let j=roof+6;j<h;j+=13)r(i+4,j,9,5,rnd(5)?'#121523':'#574257')
  }
  for(let j=0;j<h;j+=3)r(0,j,w,1,'#6179ad2f')
  for(let i=0;i<w;i+=4)r(i,0,1,h,'#73829022')
  for(let i=3;i<w;i+=50){
    r(i,0,5,h,ink);r(i+1,0,2,h,'#686b85');r(i+1,0,1,h,'#a592a8')
    for(let j=6;j<h;j+=48){
      r(i-2,j,50,5,ink);r(i-1,j,50,1,'#8d8ea7')
      wire(i,j+4,i+50,j+48,0,'#5e617a')
      wire(i,j+49,i+50,j+4,0,'#5e617a')
      r(i-2,j-1,8,5,'#777487');r(i,j,3,2,ink)
    }
  }
  // Sample dismantled bits of this specific facade for the rubble.
  for(let i=0;i<130;i++){
    const x=rnd(w),y=h-10-rnd(Math.floor(h*.38)),sw=6+rnd(24),sh=5+rnd(10)
    c.save();c.translate(x,y);c.rotate((rnd(12)-6)*.15)
    frame(-1,-1,sw+2,sh+2,'#131325')
    c.drawImage(district,left+rnd(w-sw),top+rnd(h-sh),sw,sh,0,0,sw,sh)
    r(0,0,sw,sh,'#24233ba6');r(0,0,sw,1,'#8c849a')
    c.restore()
  }
  for(let x=7;x<w;x+=46){r(x,h-45,6,45,ink);r(x+1,h-43,2,42,'#776a74')}
  stripe(0,h-36,w);stripe(0,h-15,w)
  c.translate(0,-Math.round(h*.20))
  const center=({kid:646,books:498,station:270,sophia:1347}[p.id]??Math.floor(left+w/2))-left
  frame(center-40,h-49,80,32,'#352333','#e59c57')
  word(center,h-39,'解体工事',13,'#ffc472')
  word(center,h-25,'D A Y   '+p.day,9,'#e6c6a6')
  for(const x of [center-50,center+50]){
    frame(x-4,h-47,9,8,'#d44a41')
    r(x-2,h-46,5,5,'#fff193')
    glow(x,h-43,28,'#ff582690')
  }
  c.restore()
}

export function drawCity(ctx,day,time,t){
  if(!district?.naturalWidth)return
  if(cityDay!==day){
    city??=buffer(width,height)
    c=city.getContext('2d')
    c.imageSmoothingEnabled=false
    c.drawImage(district,0,0)
    for(const p of buildings)if(day>p.day)demolition(p)
    cityDay=day
  }
  const key=day+':'+Math.floor(time/4)
  if(litKey!==key){
    lit??=buffer(width,height)
    const brush=lit.getContext('2d')
    brush.drawImage(city,0,0)
    grade(brush,width,height,time,day)
    litKey=key
  }
  c=ctx;c.drawImage(lit,0,0)
  c.save()
  c.globalAlpha=1-sky(time).day*.85
  for(const [x,y] of [[668,630],[702,638],[770,658],[1039,667],[570,747]]){
    glow(x,y,30+Math.sin(t*3+x)*6,'#ff932623')
  }
  if(day<=24)glow(238,469,100+Math.sin(t*2)*9,'#fb218418')
  if(day<=26)glow(1217,381,73+Math.sin(t*2)*6,'#fb21841c')
  c.restore()
}

// Every atlas holds a pair of complete paintings. The floor number selects
// an entry in this table, independently of its position in the atlas.
export const roomArt={
  home:[['home',1],['home',0],['work',0]],
  sophia:[['records',0],['records',1]],
  station:[['station',0],['games',1],['games',0],['work',1]],
  books:[['books',0],['books',1]],
  kid:[['flats',0]], niama:[['flats',1]],
  gym:[['ring',0]], river:[['ring',1]],
  clinic:[['memories',0]], school:[['memories',1]],
  shop:[['visit',0]], childhood:[['visit',1]], roof:[['station',1]]
}
const paintings=new Map()
function painting(name){
  if(!paintings.has(name)){
    const image=new Image()
    image.src=new URL('../art/rooms-'+name+'.png',import.meta.url).href
    paintings.set(name,image)
  }
  return paintings.get(name)
}
// The first conversation shows the bedroom immediately after character creation.
if(typeof Image!=='undefined')painting('home')

export function drawRoom(ctx,id,floor,time,t,day=1){
  const [name,panel]=roomArt[id][floor]
  const art=painting(name)
  if(!art.complete||!art.naturalWidth){
    ctx.fillStyle='#16111f'
    ctx.fillRect(0,0,480,270)
    return
  }
  const w=art.naturalWidth,h=art.naturalHeight/2
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(art,0,panel*h+2,w,h-4,0,0,480,270)
  // Open-air rooms take the full sky. Lamps soften it indoors, and the two
  // workshops have no windows.
  if(name!=='work'){
    const outdoors=id==='roof'||id==='river'||id==='station'&&floor===0
    grade(ctx,480,270,time,outdoors?day:1,outdoors?1:.45)
  }
  // Street light reaching the bedroom, just above the sill.
  if(id==='home'&&floor===1){
    c=ctx
    glow(235,72,82,Math.sin(t*.65)>.35?'#728ae814':'#728ae80f')
  }
}
