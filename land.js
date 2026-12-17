import * as THREE from './three.module.min.js'
import {group,ball,box,tube,beam,triangles,tau,rand,pick,bake,shade} from './model.js'

const circle=(count,make)=>Array.from({length:count},(_,index)=>make(tau*index/count,index))
const point=(angle,radius,height)=>[10.5*radius*Math.cos(angle),height,8.1*radius*Math.sin(angle)]
export function pool(angle,scale=1,height=0) {
  const radius=scale*(1+.102*Math.cos(angle*3)+.054*Math.sin(angle*5))
  return [5.98+2.48*radius*Math.cos(angle),height,1.52+2.26*radius*Math.sin(angle)]
}
function band(parent,upper,lower,palette){
  upper.forEach((vertex,index)=>{
    const next=(index+1)%upper.length
    triangles(parent,pick(palette),[vertex,upper[next],lower[index],lower[index],upper[next],lower[next]])
  })
}
function surface(parent,color,boundary,holes=[]) {
  const flat=([x,y,z])=>new THREE.Vector2(x,z)
  const points=boundary.concat(...holes)
  const faces=THREE.ShapeUtils.triangulateShape(boundary.map(flat),holes.map(loop=>loop.map(flat)))
  triangles(parent,color,faces.flatMap(face=>face.map(index=>points[index])))
}

export function island(world) {
  const outline=circle(56,angle=>rand(.978,1.025)+.016*Math.sin(7*angle))
  const layer=(scale,height,roughness)=>outline.map((radius,index)=>point(tau*index/outline.length,scale*radius+rand(-roughness,roughness),height+rand(-roughness*4,roughness*4)))
  let previous=layer(1,0,0)
  const rim=circle(48,angle=>pool(angle))
  surface(world,0xa9cf52,previous,[rim])
  for(const [scale,height,roughness,palette] of [
    [1.012,-.17,.011,[0x99c83d,0x9cc843,0xa9cf52]],
    [1.003,-.55,.035,[0x79ad3d,0x80b941,0x88b735]],
    [.965,-.68,.034,[0x699937,0x699037]],
    [.964,-1.46,.068,[0xc07b4e,0xb97249,0xd58b54,0xc97a48]],
    [.847,-2.19,.081,[0x9c5c40,0xb56843,0x9f5e3c]],
    [.549,-2.87,.099,[0x794535,0x884e3c,0x9b5a3d]],
    [.04,-3.23,0,[0x693e33]]
  ]){
    const next=layer(scale,height,roughness)
    band(world,previous,next,palette)
    previous=next
  }
  surface(world,0x693e33,previous)
  for(let index=0;index<90;index++){
    const angle=rand(0,tau),radius=rand(.12,.52)
    const [x,y,z]=point(angle,.948,rand(-1.7,-.82))
    ball(world,pick([0x965a40,0xe5a46a,0xbd7651]),x,y,z,radius,radius*.64,radius)
  }
  for(let index=0;index<30;index++){
    const angle=rand(0,tau),size=rand(.6,1.45)
    const [x,,z]=point(angle,outline[Math.round(angle/tau*56)%56])
    const vine=group(world,x,0,z,Math.PI/2-angle)
    for(let stem=0;stem<3;stem++){
      const length=rand(.4,1.42)*size
      for(let level=0;level<length;level+=.15){
        const width=(.215-.135*level/length)*size
        ball(vine,pick([0x479441,0x5ca636,0x88be35]),stem*.21-.21+.08*Math.sin(level*18),.07-level,.06-level*.081,width,width*1.3,width)
      }
    }
  }
  let shore=rim
  for(const [scale,height,palette] of [[.968,-.115,[0x78a23b]],[.925,-.17,[0xf8da85]],[.826,-.18,[0x6fe1ce]],[.61,-.186,[0x45cfcb]]]){
    const inner=circle(48,angle=>pool(angle,scale,height))
    band(world,shore,inner,palette)
    shore=inner
  }
  surface(world,0x36bcd2,shore)
}

export function pond(world,motion){
  const ripples=[]
  for(let index=0;index<28;index++){
    const [x,,z]=pool(rand(0,tau),rand(.13,.88))
    const wave=group(motion,x,-.155,z)
    box(wave,pick([0x9af6ea,0xedffec]),0,0,0,rand(.09,.42),.009,.034)
    bake(wave,false)
    ripples.push(wave)
  }
  for(let index=0;index<50;index++){
    const angle=rand(0,tau)
    if(angle>2 && angle<3.55)continue
    const [x,,z]=pool(angle,rand(.964,1.087)),size=rand(.13,.41)
    ball(world,pick([0x989991,0xb8b5a0,0xd4c8af,0x838d86]),x,-.027,z,size,size*rand(.64,1.2),size*.88).rotation.y=angle
  }
  for(const angle of [.34,1.13,2.47,3.94,5.46]){
    const [x,,z]=pool(angle,.942)
    for(let index=0;index<7;index++){
      const reed=group(world,x+rand(-.21,.21),-.21,z+rand(-.19,.19),rand(0,tau))
      const height=rand(.52,1.13)
      reed.rotation.z=rand(-.4,.4)
      tube(reed,0x689135,0,height/2,0,.016,.046,height,5)
      if(index%3===0)tube(reed,0x944824,0,height,0,.054,.061,.23)
    }
  }
  for(const angle of [.18,.52,1.61,3.85,4.14,5.7]){
    const [x,,z]=pool(angle,rand(.58,.79))
    tube(world,0x69b945,x,-.13,z,.26,.25,.035,10)
    if(angle>.3 && angle<3 || angle>5){
      for(let index=0;index<6;index++){
        ball(world,0xff95b6,x+.08*Math.sin(index),-.04,z+.08*Math.cos(index),.069,.082,.069)
      }
      ball(world,0xffe66a,x,-.012,z,.069)
    }
  }
  const pier=group(world,3.41,0,1.21,-.18)
  for(let index=0;index<6;index++)box(pier,pick([0xd39053,0xe5a064,0xcd8851]),index*.262,.104,0,.246,.162,rand(1.19,1.31))
  for(const side of [-1,1])for(const offset of [.04,1.24]){
    tube(pier,0x8d532c,offset,.03,side*.55,.093,.104,.65)
    tube(pier,0xf3bf78,offset,.36,side*.55,.071,.071,.012)
  }
  const ducks=[1,.58].map(scale=>{
    const bird=group(motion)
    bird.scale.setScalar(scale)
    ball(bird,0xfffcde,0,.108,0,.224,.214,.357,1)
    ball(bird,0xfffbdb,0,.351,.187,.182,.179,.175,1)
    ball(bird,0xff9a18,0,.31,.376,.113,.058,.118)
    ball(bird,0xfff7ca,0,.21,-.265,.115,.155,.171).rotation.x=-.61
    for(const side of [-1,1]){
      ball(bird,0x332c25,side*.108,.386,.317,.031)
      ball(bird,0xffe6a3,side*.174,.147,-.056,.087,.123,.201)
    }
    bake(bird)
    return bird
  })
  return time=>{
    ripples.forEach((wave,index)=>wave.scale.x=.59+.41*Math.sin(time*1.93+index))
    ducks.forEach((bird,index)=>{
      const angle=time*.32-index*.89
      bird.position.set(6.03+.84*Math.cos(angle),-.161+.018*Math.sin(time*3+index),1.58+.88*Math.sin(angle))
      bird.rotation.y=-angle
    })
  }
}

export function path(world,points,width,height=.005) {
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,height,z)))
  const sections=curve.getPoints(62)
  let last
  sections.forEach((center,index)=>{
    const normal=curve.getTangent(index/62).cross(new THREE.Vector3(0,1,0))
    const edge=offset=>center.clone().addScaledVector(normal,offset).toArray()
    const left=edge(-width*rand(.46,.53)),right=edge(width*rand(.47,.54))
    if(last)triangles(world,0xebbd73,[last[0],last[1],left,left,last[1],right])
    last=[left,right]
    if(index%2===0) {
      const [x,,z]=edge(rand(-.57,.57)*width)
      ball(world,pick([0xf9d594,0xd9a562,0xffdd91]),x,.008,z,rand(.06,.174),.013,rand(.056,.13))
    }
  })
}

export function pine(world,contact,x,z,size){
  const tree=group(world,x,0,z,rand(0,tau))
  tree.scale.setScalar(size)
  shade(contact,x,z,3*size,2.8*size)
  tube(tree,0x814426,0,.6,0,.136,.215,1.44)
  const leaves=pick([[0x24785a,0x329157,0x52a74d],[0x296e58,0x278460,0x429959],[0x467f39,0x659f39,0x8ebb3b]])
  for(let level=0;level<3;level++){
    const width=1-level*.163
    tube(tree,leaves[level],0,1.6+level*.68,0,.035,width,1.86,9).rotation.y=level*.6
  }
}
export function apple(world,contact,x,z,size){
  const tree=group(world,x,0,z)
  tree.scale.setScalar(size)
  shade(contact,x,z,4*size,3.7*size)
  tube(tree,0x804529,0,1.2,0,.15,.28,2.4)
  for(let index=0;index<5;index++){
    const branch=group(tree,0,0,0,index*tau/5)
    beam(branch,0x86462b,[0,1.06,0],[.93,2.19,0],.209)
    ball(branch,pick([0x79b428,0x82bf2e,0x63a636]),.824,2.48,0,.994,1,.993)
    for(let fruit=0;fruit<3;fruit++){
      const height=rand(1.89,2.98),offset=rand(-.51,.51)
      const radius=.823+Math.sqrt(.902-(height-2.48)**2-offset**2)
      ball(branch,0xf03a20,radius,height,offset,.173,.169,.172,1)
      tube(branch,0x63361c,radius,height+.167,offset,.021,.023,.113)
      ball(branch,0x377935,radius+.063,height+.21,offset,.096,.043,.064)
    }
  }
  ball(tree,0x94c735,0,3.23,0,1.21,1.09,1.19,1)
}
