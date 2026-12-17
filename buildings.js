import {group,box,ball,tube,beam,triangles,tau,rand,pick,bake,shade} from './model.js'

const oak=0x99502c, dark=0x613527, cream=0xffe2a6, ivory=0xfff3cc, teal=0x287e76
const tiles=[0xcd4726,0xe75a30,0xf57340,0xd94d2a,0xe85b2b]
function gable(parent,width,depth,rise) {
  const half=width/2
  for(const sign of [-1,1]){
    const edge=sign*depth/2
    triangles(parent,cream,[[-half,0,edge],[half,0,edge],[0,rise,edge]])
    box(parent,oak,0,.03,edge,width,.13,.15)
    box(parent,oak,0,rise/2,edge,.13,rise,.12)
    for(const side of [-1,1]){
      beam(parent,oak,[side*.26*width,0,edge],[0,.7*rise,edge],.095)
    }
  }
  const run=half+.33, length=Math.hypot(run,rise*run/half)
  const rows=Math.ceil(length/.42), columns=Math.ceil((depth+.65)/.43)
  const step=length/rows, span=(depth+.65)/columns
  for(const side of [-1,1]){
    const slope=group(parent,0,rise,0)
    slope.rotation.z=-side*Math.atan2(rise,half)
    box(slope,dark,side*length/2,0,0,length,.19,depth+.72)
    for(let row=0;row<rows;row++){
      for(let column=0;column<columns;column++){
        const tile=box(slope,pick(tiles),side*(row+.54)*step,.14,(column-(columns-1)/2)*span,step+.09,.115,span-.008)
        tile.rotation.z=side*.112
      }
    }
    for(const sign of [-1,1]){
      box(slope,ivory,side*length/2,-.01,sign*(depth/2+.395),length+.13,.17,.095)
      box(slope,0xb53a22,side*length/2,.14,sign*(depth/2+.39),length+.22,.14,.15)
    }
  }
  for(let column=0;column<columns;column++){
    tube(parent,0xc34626,0,rise+.14,(column-(columns-1)/2)*span,.19,.18,span+.035).rotation.x=Math.PI/2
  }
}

function windowBox(parent,x,y,z,angle) {
  const frame=group(parent,x,y,z,angle)
  box(frame,dark,0,0,0,1.04,1.12,.14)
  box(frame,0x38586a,0,0,.08,.85,.94,.08)
  for(const side of [-1,1]){
    for(const level of [-1,1]){
      box(frame,level<0?0xffb750:0xffda78,side*.197,level*.225,.131,.34,.394,.04)
    }
    box(frame,teal,side*.67,0,0,.26,1.04,.125)
    for(let line=0;line<6;line++) box(frame,0x38968a,side*.67,.39-line*.15,.07,.23,.07,.05)
  }
  box(frame,ivory,0,0,.15,.055,.94,.045)
  box(frame,ivory,0,0,.15,.85,.06,.045)
  box(frame,oak,0,-.54,.18,1.18,.24,.37)
  for(let index=0;index<9;index++){
    const offset=rand(-.49,.49)
    ball(frame,0x5ca03d,offset,-.37,rand(.19,.34),.17,.16,.13)
    ball(frame,pick([0xfff4cf,0xff6449,0xf63942]),offset,rand(-.36,-.19),rand(.26,.39),.095)
  }
}

export function cottage(world,motion,contact) {
  const house=group(world,-3.55,.02,-2.66,.12)
  shade(contact,-3.55,-2.65,8,6)
  box(house,cream,0,1.26,0,4.55,2.44,3.26)
  box(house,dark,0,.18,0,4.74,.36,3.39)
  for(const side of [-1,1]){
    for(const face of [-1,1]){
      box(house,oak,side*2.22,1.35,face*1.6,.2,2.43,.2)
    }
    windowBox(house,side*2.29,1.43,0,side*Math.PI/2)
    box(house,oak,0,2.33,side*1.63,4.7,.18,.18)
    for(let index=0;index<10;index++)box(house,pick([0xb39078,0x957565,0xd2b398]),(index-4.5)*.46,.2,side*1.69,.438,.34,.14)
  }
  windowBox(house,-1.11,1.4,1.65,0)
  windowBox(house,.25,1.4,-1.65,Math.PI)
  gable(group(house,0,2.48,0,Math.PI/2),3.26,4.55,1.61)
  const porch=group(house,.89,0,1.91)
  box(porch,cream,0,1.24,-.2,1.87,2.46,1.13)
  gable(group(porch,0,2.46,-.46),1.87,1.66,1.15)
  const door=group(porch,0,0,.38)
  box(door,dark,0,1.14,0,1.28,2.15,.16)
  for(let index=0;index<6;index++)box(door,teal,(index-2.5)*.173,1.18,.102,.165,1.88,.1)
  for(const side of [-1,1])box(door,oak,side*.91,1.23,0,.15,2.5,.16)
  for(const [height,radius,color,depth] of [[2.93,.385,oak,.12],[2.93,.305,ivory,.17],[2.93,.26,0x325664,.21],[1.68,.29,ivory,.2],[1.68,.233,0xffcb69,.23]]){
    tube(door,color,0,height,depth,radius,radius,.08,20).rotation.x=Math.PI/2
  }
  box(door,ivory,0,2.93,.27,.055,.55,.06)
  box(door,ivory,0,2.93,.27,.55,.055,.06)
  ball(door,0xffbd43,.36,1,.21,.078)
  for(let index=0;index<2;index++)box(door,0xd4b897,0,.07+index*.122,.48-index*.285,1.66-index*.11,.15,.64)
  box(door,dark,.8,1.85,.19,.1,.09,.44)
  box(door,0xffc74f,.8,1.62,.33,.22,.31,.23)
  tube(door,dark,.8,1.81,.33,.09,.23,.16,4)
  box(door,dark,.8,1.44,.33,.26,.06,.26)
  const chimney=group(house,-1.43,0,-.49)
  box(chimney,0xb15a3e,0,4,0,.59,1.94,.62)
  for(let row=0;row<5;row++){
    box(chimney,0xdf8657,row%2?.13:-.13,3.89+row*.21,.31,.28,.14,.034)
  }
  box(chimney,0x883d2b,0,4.98,0,.79,.22,.8)
  box(chimney,0x492e2c,0,5.1,0,.53,.04,.54)
  const smoke=group(motion,-5.03,5.14,-2.98)
  const clouds=Array.from({length:6},()=>{
    const puff=group(smoke)
    ball(puff,0xfffbea,0,0,0,1,.85,1)
    bake(puff,false)
    const material=puff.children[0].material.clone()
    material.transparent=true
    material.depthWrite=false
    puff.children[0].material=material
    return {puff,material}
  })
  return time=>clouds.forEach(({puff,material},index)=>{
    const age=(time*.16+index/6)%1
    puff.position.set(age*age*1.64+.1*Math.sin(13*age),age*2.35,-age*.54)
    puff.scale.setScalar(.13+age*.375)
    material.opacity=.69*(1-age**2)
  })
}

export function windmill(world,motion,contact) {
  const mill=group(world,4.35,0,-3.67,.06)
  shade(contact,4.35,-3.67,4.8,4.5)
  tube(mill,ivory,0,2.27,0,.92,1.42,4.54,16)
  for(const height of [.19,2.74,4.47]){
    const radius=1.49-height*.11
    tube(mill,height<1?0xb88763:oak,0,height,0,radius,radius+.03,height<1?.38:.16,16)
  }
  for(let row=0;row<5;row++){
    tube(mill,tiles[row],0,4.68+row*.235,0,1.05-row*.229,1.34-row*.229,.31,16)
  }
  ball(mill,0xffbf45,0,5.85,0,.15)
  beam(mill,oak,[0,5.81,0],[0,6.48,0],.067)
  triangles(mill,0xf65131,[[0,6.48,0],[.91,6.24,0],[0,6.08,0]])
  for(let index=0;index<4;index++){
    const face=group(mill,0,0,0,index*Math.PI/2)
    box(face,oak,0,.76,1.32,.82,1.54,.22)
    box(face,teal,0,.71,1.45,.64,1.37,.09)
    ball(face,0xfeb334,.19,.74,1.52,.06)
    box(face,dark,0,2.12,1.19,.48,.67,.16)
    box(face,0xffc355,0,2.12,1.28,.31,.53,.04)
    box(face,ivory,0,2.12,1.31,.36,.06,.05)
  }
  const sails=group(motion,4.44,4.06,-2.09,.06)
  for(let index=0;index<4;index++){
    const vane=group(sails)
    vane.rotation.z=index*Math.PI/2
    box(vane,oak,0,1.41,0,.128,2.78,.14)
    box(vane,ivory,.322,1.85,-.022,.55,1.83,.059)
    box(vane,oak,.61,1.85,0,.06,1.97,.074)
    for(let rib=0;rib<6;rib++) box(vane,0xba703f,.32,.93+rib*.375,.023,.66,.058,.083)
  }
  tube(sails,dark,0,0,-.16,.256,.26,.88,12).rotation.x=Math.PI/2
  ball(sails,0xffb33d,0,0,.293,.155)
  bake(sails)
  return time=>sails.rotation.z=.52-time*.19
}

export function fence(world,points) {
  const post=(x,z)=>{
    box(world,oak,x,.48,z,.19,.96,.19)
    tube(world,0xe3a162,x,1,z,.083,.16,.137,4).rotation.y=Math.PI/4
  }
  post(...points[0])
  for(let index=1;index<points.length;index++){
    const [startX,startZ]=points[index-1], [endX,endZ]=points[index]
    const count=Math.ceil(Math.hypot(endX-startX,endZ-startZ)/1.6)
    for(let step=1;step<=count;step++){
      const x=startX+(endX-startX)*step/count,z=startZ+(endZ-startZ)*step/count
      post(x,z)
      for(const height of [.35,.74])beam(world,0xd99754,[x-(endX-startX)/count,height,z-(endZ-startZ)/count],[x,height,z],.135,.122)
    }
  }
}
