import {group,ball,box,tube,beam,tau,rand,pick,shade} from './model.js'

function leaves(plant,height,count,length,width,palette,tilt){
  for(let index=0;index<count;index++){
    const stem=group(plant,0,height,0,index*tau/count)
    stem.rotation.order='YXZ'
    stem.rotation.x=tilt+rand(-.29,.29)
    ball(stem,pick(palette),0,length,0,width,length*1.19,width*.46)
  }
}
function carrot(plant) {
  tube(plant,0xf96913,0,.121,0,.18,.12,.25)
  ball(plant,0xff8614,0,.242,0,.197,.119,.197)
  leaves(plant,.284,6,.21,.1,[0x449633,0x5cbb2d,0x8ecb22],.59)
}
function greens(plant) {
  leaves(plant,.03,8,.156,.175,[0x409b56,0x51b241],1.08)
  leaves(plant,.052,6,.145,.152,[0x7bc52c,0x8fdc42],.56)
  ball(plant,0xc4ee5d,0,.256,0,.178,.16,.167)
}
function pumpkin(plant) {
  leaves(plant,.042,6,.188,.17,[0x2b893b,0x5dad2f],1.32)
  for(let index=0;index<8;index++){
    const angle=tau*index/8
    const lobe=ball(plant,index%2?0xff9312:0xff7c0a,.174*Math.sin(angle),.251,.174*Math.cos(angle),.161,.256,.18,1)
    lobe.rotation.y=angle
  }
  tube(plant,0x67842e,0,.493,0,.052,.077,.174).rotation.z=.3
}
function wheat(plant) {
  for(let stem=0;stem<4;stem++){
    const head=group(plant,rand(-.13,.13),0,rand(-.127,.127),rand(0,tau))
    const height=rand(.56,.87)
    head.rotation.x=rand(-.19,.19)
    tube(head,0xf0b42a,0,height/2,0,.024,.031,height,5)
    ball(head,pick([0xffc11a,0xffd343,0xffe662]),0,height,0,.074,.225,.074)
    ball(head,0xe8a11d,.069,height*.58,0,.039,.185,.05).rotation.z=-.46
  }
}
export function plot(world,contact,x,z,kind,progress=1) {
  const bed=group(world,x,0,z)
  const [crop,columns,rows]={carrot:[carrot,6,3],greens:[greens,5,3],pumpkin:[pumpkin,4,2],wheat:[wheat,9,5]}[kind]
  shade(contact,x,z,5.5,3.2)
  box(bed,0x81482b,0,.072,0,3.42,.18,1.93)
  for(const side of [-1,1]){
    box(bed,0xbb7640,0,.13,side*.955,3.55,.26,.124)
    box(bed,0x9f582c,side*1.721,.13,0,.124,.26,1.97)
    for(const face of [-1,1])box(bed,0xe0a360,side*1.72,.176,face*.95,.17,.36,.176)
  }
  for(let row=0;row<rows;row++){
    const depth=((row+.5)/rows-.5)*1.78
    box(bed,0x9a5732,0,.176,depth,3.29,.075,1.54/rows)
    for(let column=0;progress>0 && column<columns;column++){
      const offset=((column+.5)/columns-.5)*3.3
      const plant=group(bed,offset,.216,depth,rand(0,tau))
      const growth=rand(.83,1.055)*progress
      plant.scale.setScalar(growth)
      if(progress<.35)leaves(plant,0,3,.38,.28,[0x82cd36,0x58ac2a],.88)
      else crop(plant)
      if(kind!=='wheat')shade(contact,x+offset,z+depth,.91,.68,.218)
    }
  }
  for(let index=0;index<39;index++){
    ball(bed,pick([0xbc7441,0x78442a]),rand(-1.59,1.59),.205,rand(-.85,.85),.061,.039,.054)
  }
}
export function flowers(world,x,z,count,color,radius=.5) {
  for(let index=0;index<count;index++){
    const angle=rand(0,tau),distance=rand(0,radius)
    const blossom=group(world,x+distance*Math.cos(angle),.014,z+distance*Math.sin(angle),rand(0,tau))
    const height=rand(.21,.46)
    tube(blossom,0x509338,0,height/2,0,.019,.023,height,5)
    ball(blossom,0x679e26,.067,.113,0,.046,.162,.054).rotation.z=-.66
    const head=group(blossom,0,height,0)
    head.rotation.x=.62
    for(let petal=0;petal<5;petal++){
      ball(head,color,.078*Math.sin(petal*tau/5),0,.078*Math.cos(petal*tau/5),.073,.052,.073)
    }
    ball(head,0xffb525,0,.042,0,.061)
  }
}
export function sunflower(world,x,z) {
  const plant=group(world,x,0,z,rand(-.29,.81))
  plant.scale.setScalar(rand(.72,1.12))
  tube(plant,0x4f9635,0,.72,0,.033,.051,1.51,6)
  for(const side of [-1,1]){
    ball(plant,0x65a322,side*.168,.73+side*.158,0,.142,.285,.073).rotation.z=-side*.824
  }
  const head=group(plant,0,1.45,0)
  head.rotation.x=-.37
  for(let petal=0;petal<12;petal++){
    const angle=petal*tau/12
    ball(head,0xffcb12,.244*Math.sin(angle),.244*Math.cos(angle),0,.088,.151,.072).rotation.z=-angle
  }
  ball(head,0x723c21,0,0,.045,.207,.207,.105,1)
}

export function sheep(world,contact,x,z,angle,size=1){
  const pet=group(world,x,0,z,angle)
  shade(contact,x,z,1.76,1.61)
  pet.scale.setScalar(size)
  const fur=0xfffae1,face=0x674741
  for(const side of [-1,1]){
    for(const end of [-1,1])tube(pet,face,.222*side,.21,.296*end,.089,.068,.43)
    ball(pet,fur,.196*side,.656,0,.411,.451,.628)
    ball(pet,face,.327*side,.884,.54,.17,.095,.071).rotation.z=side*-.38
    ball(pet,face,0,.736,.563,.343,.326,.336,1)
    ball(pet,0x201926,side*.126,.747,.87,.044)
  }
  ball(pet,fur,0,.855,-.129,.53,.396,.59)
  ball(pet,fur,0,.977,.494,.367,.223,.317)
  ball(pet,fur,0,.712,-.61,.213)
}
export function chicken(world,contact,x,z,angle){
  const hen=group(world,x,0,z,angle)
  shade(contact,x,z,.85,.85)
  for(const side of [-1,1]){
    tube(hen,0xe78a0f,side*.08,.11,0,.022,.024,.2,5)
    ball(hen,0xf7e4b8,side*.18,.314,0,.082,.146,.197)
    ball(hen,0x41251d,side*.119,.568,.291,.031)
  }
  ball(hen,0xfffbdf,0,.324,0,.232,.225,.29,1)
  ball(hen,0xfffbdf,0,.531,.194,.17,.183,.174,1)
  ball(hen,0xffefc6,0,.416,-.227,.099,.196,.101).rotation.x=-.61
  ball(hen,0xed3521,0,.701,.158,.062,.095,.118)
  tube(hen,0xffad17,0,.499,.378,.009,.082,.168,5).rotation.x=Math.PI/2
}
export function mailbox(world,x,z){
  const post=group(world,x,0,z,-.36)
  box(post,0x90542a,0,.612,0,.159,1.22,.157)
  box(post,0xdc3921,0,1.203,0,.52,.365,.69)
  tube(post,0xf45131,0,1.372,0,.262,.262,.689,14).rotation.x=Math.PI/2
  box(post,0x743221,0,1.307,.347,.342,.074,.027)
  box(post,0xfff4d3,0,1.244,.382,.267,.126,.023).rotation.z=-.123
  beam(post,0x703c21,[.274,1.238,0],[.274,1.882,0],.048)
  box(post,0xffb921,.274,1.796,.113,.069,.18,.274)
}
