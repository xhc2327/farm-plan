import * as THREE from './three.module.min.js'
import {group,box,ball,tube,tau,rand,pick,bake,shade,vec,withSeed} from './model.js'
import {island,pond,pine,apple,path} from './land.js'
import {cottage,windmill,fence} from './buildings.js'
import {plot,sunflower,flowers,sheep,chicken,mailbox} from './garden.js'
import {state,openBed,openSeason,closePanel} from './play.js'

const canvas=document.querySelector('canvas')
const reset=document.querySelector('#reset')
const context=canvas.getContext('webgl2',{antialias:true,alpha:true}) || canvas.getContext('webgl',{antialias:true,alpha:true})
if(!context){
  const warning=document.createElement('p')
  warning.textContent='农庄需要 WebGL 才能显示。请开启浏览器的图形加速，再重新打开。'
  document.body.append(warning)
  throw Error('WebGL unavailable')
}
const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=THREE.PCFSoftShadowMap
const camera=new THREE.OrthographicCamera(-12,12,8,-8,.1,125)
const scene=new THREE.Scene()
const sun=new THREE.DirectionalLight(0xffebbf,2.21)
sun.position.set(-9,16,8)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:37})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00027
sun.shadow.normalBias=.019
sun.shadow.radius=2
scene.add(sun,new THREE.HemisphereLight(0xfffafa,0xffd4ce,1.79))
const fill=new THREE.DirectionalLight(0xcafaff,.58)
fill.position.set(6,8,-9)
scene.add(fill)
const world=group(scene),contact=group(scene),motion=group(scene)
island(world)
path(world,[[-1.32,7.96],[-1.61,5.52],[-1.56,2.57],[-1.68,.96],[-2.34,.13]],1.17)
path(world,[[-4.69,-.11],[-2.7,.16],[-.37,.026],[2.86,-.004],[4.26,-.99],[4.37,-2.34]],1.09,.008)
path(world,[[2.67,-.04],[3.12,.32],[3.46,1.33]],.72,.011)
const animations=[cottage(world,motion,contact),windmill(world,motion,contact),pond(world,motion)]
for(const point of [[-8.43,-2.92,1.12],[-7.18,-4.33,1.27],[-5.74,-5.67,.97],[-3.61,-6.64,1.22],[-2.23,-6.94,.86],[1.25,-6.59,1.07],[2.79,-6.24,.77],[6.15,-4.87,1.1],[7.54,-3.52,.91],[9.22,.31,.7]]){
  pine(world,contact,...point)
}
apple(world,contact,-8.08,.22,.971)
apple(world,contact,8.15,-1.5,.84)
apple(world,contact,.36,-3.77,.86)
const beds=[[-4.14,1.64],[.93,1.64],[-4.14,4.02],[.93,4.02]].map(([x,z],index)=>{
  const bed=group(scene,x,0,z)
  bed.userData.index=index
  return bed
})
function plantBed(index,animate=true){
  const bed=beds[index],{kind,level}=state.beds[index]
  if(bed.children.length)bed.children[0].children[0].geometry.dispose()
  bed.clear()
  const plants=group(bed),shadows=group(bed)
  withSeed(5432+index,()=>plot(plants,shadows,0,0,kind||'greens',kind?[.16,.32,.51,.76,1][level]:0))
  bake(plants)
  if(animate)bed.userData.start=performance.now()
}
beds.forEach((bed,index)=>plantBed(index,false))
window.addEventListener('grow',event=>plantBed(event.detail))
const garden=group(scene)
for(const [x,z] of [[-2.61,6.17],[-3.08,6.37],[.03,6.54],[.49,6.34]])flowers(garden,x,z,12,0xa898ff,.43)
bake(garden)
garden.visible=state.flowers
window.addEventListener('bloom',()=>garden.visible=true)
fence(world,[[-8.57,3.38],[-7.23,4.68],[-5.44,5.64],[-2.55,5.64]])
fence(world,[[-.61,5.64],[2.36,5.64],[3.78,5.28]])
fence(world,[[5.86,5.32],[7.81,4.13],[8.95,2.95]])
fence(world,[[-.71,-1.49],[1.87,-1.49],[2.91,-2.61]])
fence(world,[[-6.51,-1.11],[-7.35,-1.51],[-8.76,-1.63]])
mailbox(world,-.55,6.24)
sheep(world,contact,-7.25,2.476,1.02,.97)
sheep(world,contact,-8.38,1.993,.49,.67)
sheep(world,contact,4.59,4.62,-.74,.88)
chicken(world,contact,-1.49,3.14,.69)
chicken(world,contact,-2.12,5.92,-1.93)
chicken(world,contact,1.53,-.718,-.53)
chicken(world,contact,2.19,-.434,1.36)
for(const [x,z] of [[-6.37,1.1],[-6.63,1.65],[-6.27,2.14],[-5.98,-.446],[-.89,-.703],[-.21,-.73],[.46,-.861],[3.32,4.87],[3.92,5.35],[4.35,5.79]])sunflower(world,x,z)
for(let index=0;index<49;index++){
  const angle=rand(0,tau),radius=rand(.796,.944)
  const x=10.5*Math.cos(angle)*radius,z=8.1*Math.sin(angle)*radius
  if(z>0 && (Math.abs(x+1.43)<1.27 || (x>3 && x<8.62 && z<4.06)))continue
  const size=rand(.22,.61)
  ball(world,pick([0x86b931,0x599c41,0x77af29,0x68aa37]),x,.187,z,size*1.42,size,size*1.24)
  shade(contact,x,z,3.4*size,3*size)
}
for(const [x,z] of [[-5.24,-.53],[-4.35,-.476],[-.57,-.51],[1.21,-1.12],[3.36,-2.13],[6.57,-2.58],[-3.57,6.43],[.89,6.66],[2.45,6.27],[5.55,4.69],[7.65,4.29],[-7.1,3.83],[-6.24,4.36],[-9.1,-1.36],[9.21,1.59],[-5.38,5.94],[-6.36,.227],[-.38,7.13]]){
  flowers(world,x,z,9,pick([0xfffbea,0xff7648,0xffb919,0xff6674,0xfffbeb]),.52)
}
for(let index=0;index<1300;index++){
  const angle=rand(0,tau),radius=Math.sqrt(rand())*.961
  const x=10.5*radius*Math.cos(angle),z=8.1*radius*Math.sin(angle)
  if((z>-.61 && z<5.12 && x>-6.1 && x<3.04) || (z>0&&Math.abs(x+1.44)<.77) || ((x-5.92)/2.98)**2+((z-1.49)/2.62)**2<1.03 || (x>2 && x<5 && z>-2.51 && z<.5))continue
  if(index%3===0){
    const tuft=group(world,x,0,z,rand(0,tau))
    for(const side of [-1,0,1])tube(tuft,pick([0x80b62d,0x759e22,0xc8df48]),side*.046,.084,0,0,.042,rand(.14,.32),4).rotation.z=-.37*side
  }else ball(world,pick([0x98c13d,0xc0d953,0x95c843]),x,.002,z,rand(.041,.19),.012,rand(.04,.16))
}
bake(world)

const sky=group(camera,0,0,-72)
scene.add(camera)
const clouds=[]
for(const [x,y,size] of [[-11.6,5.15,1.16],[11,4.74,.94],[-13,-3.74,1.32],[10.69,-5.51,1.05],[4.24,7.78,.83],[-18,.68,.9],[17,.046,.66],[-8.6,-8.85,.94]]){
  const cloud=group(sky,x,y,0)
  cloud.scale.setScalar(size)
  for(const [offset,height,radius] of [[0,0,1.93],[-1.49,.16,1.09],[1.54,.01,.868],[-.433,.646,1.067],[.66,.42,.737]]){
    ball(cloud,0xffffff,offset,height,rand(-.2,.2),radius,radius*.61,radius*.67,1)
  }
  bake(cloud,false)
  cloud.children[0].material=new THREE.MeshBasicMaterial({color:0xfffef6,transparent:true,opacity:.71,side:THREE.FrontSide})
  clouds.push({cloud,x,y,size})
}
const pollen=Array.from({length:46},()=>{
  const dust=group(motion,rand(-9,9),rand(.46,4),rand(-5.5,6.7))
  ball(dust,0xfffaad,0,0,0,rand(.014,.039))
  bake(dust,false)
  dust.children[0].material=new THREE.MeshBasicMaterial({color:0xfff9ba})
  return {dust,origin:dust.position.clone()}
})
animations.push(time=>{
  const skyWidth=camera.right/camera.top*7.85
  clouds.forEach(({cloud,x,y,size},index)=>{
    const spread=Math.min(1,skyWidth/11.6)
    cloud.position.x=(x+Math.sin(time*.054+index)*1.3)*spread
    cloud.position.y=y*(1+(1-spread)*.18)
    cloud.scale.setScalar(size*Math.max(.55,spread))
  })
  pollen.forEach(({dust,origin},index)=>{
    dust.position.x=origin.x+Math.sin(time*.49+index)*.56
    dust.position.y=origin.y+Math.sin(time*.85+index)*.28
    dust.scale.setScalar(.56+.44*Math.cos(index*2+time*1.62))
  })
})

const home={yaw:.276,pitch:.554,zoom:1,x:0,z:0}
const current={...home},target={...home}
const clamp=THREE.MathUtils.clamp
const pointers=new Map()
let previousTap=0,drag=0
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2900000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  const aspect=innerWidth/innerHeight
  const height=Math.max(15.9*innerHeight/Math.max(innerHeight-164,innerHeight*.79),23.4/aspect)
  camera.top=height/2
  camera.bottom=-camera.top
  camera.right=height*aspect/2
  camera.left=-camera.right
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize',resize)
function aim(){
  const center=vec(current.x,.12,current.z)
  const offset=vec(0,0,0).setFromSphericalCoords(34,Math.PI/2-current.pitch,current.yaw)
  camera.position.copy(center).add(offset)
  camera.lookAt(center)
  camera.zoom=current.zoom
  camera.updateProjectionMatrix()
  sky.scale.setScalar(camera.top/7.85/camera.zoom)
}
function restore(){
  const yaw=current.yaw+Math.atan2(Math.sin(home.yaw-current.yaw),Math.cos(home.yaw-current.yaw))
  Object.assign(target,home,{yaw})
  reset.hidden=true
}
reset.addEventListener('click',restore)
function zoom(factor){
  target.zoom=clamp(target.zoom*factor,.79,Math.max(3.3,camera.top/2.58))
  reset.hidden=false
}
function focus(event){
  const ray=new THREE.Raycaster()
  ray.setFromCamera({x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2},camera)
  const hit=ray.intersectObjects([world,...beds],true)[0]
  if(!hit||current.zoom>1.77) return restore()
  target.x=hit.point.x
  target.z=hit.point.z
  target.zoom=Math.max(2.12,camera.top/3.9)
  reset.hidden=false
}
canvas.addEventListener('wheel',event=>{
  event.preventDefault()
  zoom(Math.exp(-clamp(event.deltaY,-140,140)*.00184))
},{passive:false})
let tapDelay
function select(event){
  if(closePanel())return
  const ray=new THREE.Raycaster()
  ray.setFromCamera({x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2},camera)
  const hit=ray.intersectObjects([...beds,world],true)[0]
  if(!hit)return
  const index=hit.object.parent.parent.userData.index
  if(index!=null)return openBed(index)
  const {x,y,z}=hit.point
  if(y>.18&&x>-6.5&&x<-.96&&z<.25&&z>-4.8)openSeason()
}
canvas.addEventListener('pointerdown',event=>{
  clearTimeout(tapDelay)
  canvas.setPointerCapture(event.pointerId)
  pointers.set(event.pointerId,event)
  drag=pointers.size>1?100:0
})
const distance=(first,second)=>Math.hypot(first.clientX-second.clientX,first.clientY-second.clientY)
canvas.addEventListener('pointermove',event=>{
  const last=pointers.get(event.pointerId)
  if(!last)return
  drag+=distance(event,last)
  pointers.set(event.pointerId,event)
  if(pointers.size===2){
    const other=[...pointers.values()].find(pointer=>pointer!==event)
    zoom(distance(event,other)/Math.max(1,distance(last,other)))
  }else if(drag>3){
    target.yaw-=(event.clientX-last.clientX)*.006
    target.pitch=clamp(target.pitch+(event.clientY-last.clientY)*.005,.135,1.43)
    reset.hidden=false
  }
})
canvas.addEventListener('pointerup',event=>{
  pointers.delete(event.pointerId)
  if(drag<5){
    if(previousTap && event.timeStamp-previousTap.timeStamp<360 && distance(event,previousTap)<32){
      focus(event)
      previousTap=null
    }else{
      previousTap=event
      tapDelay=setTimeout(()=>select(event),310)
    }
  }
})
canvas.addEventListener('lostpointercapture',event=>pointers.delete(event.pointerId))
window.addEventListener('keydown',event=>{
  if(!document.querySelector('#panel').hidden||event.target.closest('input,select,textarea,button'))return
  if(event.key===' '||event.key==='Escape') return restore()
  if(event.key==='+'||event.key==='=')return zoom(1.15)
  if(event.key==='-')return zoom(1/1.15)
  if(!event.key.startsWith('Arrow'))return
  event.preventDefault()
  reset.hidden=false
  if(event.key==='ArrowLeft')target.yaw+=.16
  if(event.key==='ArrowRight')target.yaw-=.16
  target.pitch=clamp(target.pitch+(event.key==='ArrowUp'?.1:event.key==='ArrowDown'?-.1:0),.135,1.43)
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let previous=0,time=0,lastShadow=-Infinity
function draw(now){
  if(now-previous<30)return
  if(now-lastShadow>=100){
    renderer.shadowMap.needsUpdate=true
    lastShadow=now
  }
  for(const bed of beds){
    if(!bed.userData.start)continue
    const phase=Math.min(1,(now-bed.userData.start)/510)
    bed.scale.y=reduced.matches?1:1+.32*Math.sin(Math.PI*phase)
    if(phase>=1)delete bed.userData.start
  }
  const delta=Math.min(.06,(now-previous)*.001)
  previous=now
  if(!reduced.matches)time+=delta
  for(const key in target)current[key]=THREE.MathUtils.lerp(current[key],target[key],reduced.matches?1:1-Math.exp(-delta*14))
  aim()
  animations.forEach(animate=>animate(time))
  renderer.render(scene,camera)
}
renderer.setAnimationLoop(draw)
