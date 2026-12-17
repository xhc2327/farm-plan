import * as THREE from './three.module.min.js'

export const tau = Math.PI * 2
let seed = 81209
export function withSeed(value,build){
  const previous=seed
  seed=value
  try{return build()}finally{seed=previous}
}
export function rand(min=0,max=1) {
  seed = seed * 16807 % 2147483647
  return min + (max-min)*seed/2147483647
}
export const pick = list => list[Math.floor(rand(0,list.length))]
export const vec = (x,y,z) => new THREE.Vector3(x,y,z)
export function group(parent,x=0,y=0,z=0,angle=0) {
  const object = new THREE.Group()
  parent.add(object)
  object.position.set(x,y,z)
  object.rotation.y=angle
  return object
}

const solid = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide})
const templates = new Map()
function shape(key,build) {
  if (!templates.has(key)) templates.set(key,build())
  return templates.get(key)
}
function part(parent,geometry,color,x,y,z,width,height,depth) {
  const mesh = new THREE.Mesh(geometry,solid)
  mesh.userData.tint = new THREE.Color(color)
  mesh.position.set(x,y,z)
  mesh.scale.set(width,height,depth)
  parent.add(mesh)
  return mesh
}
export function box(parent,color,x,y,z,width,height,depth) {
  return part(parent,shape('box',()=>new THREE.BoxGeometry()),color,x,y,z,width,height,depth)
}
export function ball(parent,color,x,y,z,width,height=width,depth=width,detail=0) {
  return part(parent,shape('ball'+detail,()=>new THREE.DodecahedronGeometry(1,detail)),color,x,y,z,width,height,depth)
}
export function tube(parent,color,x,y,z,top,bottom,height,sides=8) {
  const radius=Math.max(top,bottom)
  const ratioTop=+(top/radius).toFixed(2), ratioBottom=+(bottom/radius).toFixed(2)
  return part(parent,shape([sides,ratioTop,ratioBottom].join(),()=>new THREE.CylinderGeometry(ratioTop,ratioBottom,1,sides)),color,x,y,z,radius,height,radius)
}
export function beam(parent,color,start,end,width,depth=width) {
  const from=vec(...start), to=vec(...end), direction=to.clone().sub(from)
  const mid=from.lerp(to,.5)
  const plank=box(parent,color,mid.x,mid.y,mid.z,width,direction.length(),depth)
  plank.quaternion.setFromUnitVectors(vec(0,1,0),direction.normalize())
  return plank
}
export function triangles(parent,color,vertices) {
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(2),3))
  return part(parent,geo,color,0,0,0,1,1,1)
}
export function bake(root,shadows=true) {
  const positions=[], colors=[], point=vec(0,0,0)
  root.updateMatrixWorld(true)
  const inverse=root.matrixWorld.clone().invert()
  const matrix=new THREE.Matrix4()
  root.traverse(mesh=>{
    if (!mesh.isMesh) return
    matrix.multiplyMatrices(inverse,mesh.matrixWorld)
    const {index,attributes}=mesh.geometry, tint=mesh.userData.tint
    for(let vertex=0;vertex<(index?.count??attributes.position.count);vertex++){
      point.fromBufferAttribute(attributes.position,index?index.getX(vertex):vertex).applyMatrix4(matrix)
      positions.push(point.x,point.y,point.z)
      colors.push(tint.r,tint.g,tint.b)
    }
  })
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const batch=new THREE.Mesh(geo,solid)
  batch.castShadow=shadows
  batch.receiveShadow=shadows
  root.clear()
  root.add(batch)
}

const shadeCanvas=document.createElement('canvas')
shadeCanvas.width=shadeCanvas.height=64
const ctx=shadeCanvas.getContext('2d')
const gradient=ctx.createRadialGradient(32,32,1,32,32,32)
gradient.addColorStop(0,'#25151199')
gradient.addColorStop(.5,'#33220f50')
gradient.addColorStop(1,'#423b1000')
ctx.fillStyle=gradient
ctx.fillRect(0,0,64,64)
const shadeMap=new THREE.CanvasTexture(shadeCanvas)
const shadeMat=new THREE.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false})
const plane=new THREE.PlaneGeometry()
export function shade(parent,x,z,width,depth,y=.013) {
  const spot=new THREE.Mesh(plane,shadeMat)
  spot.rotation.x=-Math.PI/2
  spot.position.set(x,y,z)
  spot.scale.set(width,depth,1)
  parent.add(spot)
  return spot
}
