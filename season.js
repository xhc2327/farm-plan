export const crops={
  wheat:{name:'小麦',price:5,sale:18,water:30,sun:10},
  carrot:{name:'胡萝卜',price:3,sale:10,water:15,sun:5},
  greens:{name:'生菜',price:2,sale:6,water:9,sun:3},
  pumpkin:{name:'南瓜',price:8,sale:32,water:60,sun:20}
}
export function initial(){
  return {seasons:[],timer:null,water:0,sun:0,moon:0,coin:10,flowers:false,
    beds:Object.keys(crops).map(kind=>({kind,level:4})),
    stock:{wheat:0,carrot:0,greens:0,pumpkin:0}}
}
export function day(date=new Date()){
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
export function offset(date,count){
  return new Date(Date.parse(date)+count*86400000).toISOString().slice(0,10)
}
export const days=(start,end)=>(Date.parse(end)-Date.parse(start))/86400000
export const week=(season,date)=>Math.max(1,Math.min(10,1+Math.floor(days(season.start,date)/7)))
export const sum=(list,field)=>list.reduce((total,item)=>total+(item[field]||0),0)
export function status(tasks){
  const core=tasks.filter(task=>!task.goal)
  const complete=core.length>0&&core.every(task=>task.done)
  const percent=core.length?Math.floor(100*core.reduce((total,task)=>total+Math.min(1,task.amount/task.quantity),0)/core.length):0
  return {complete,percent,minutes:sum(tasks,'minutes'),planned:sum(tasks,'estimate')}
}
export function rewards(tasks,task){
  const core=tasks.filter(item=>!item.goal)
  const output=tasks.filter(item=>item.goal&&item.done)
  const saved=Math.min(480,sum(core,'baseline'))-sum(core,'minutes')
  const efficient=status(tasks).complete?Math.max(0,Math.floor(saved/10)):0
  const extra=Math.floor(sum(output,'minutes')/20)
  const moon=Math.max(0,efficient+extra-sum(tasks,'moon'))
  return {water:Math.max(task.minutes,task.baseline),sun:Math.ceil(task.baseline/3),moon}
}
export function tend(state,index,action,kind){
  const bed=state.beds[index]
  if(!bed)return false
  if(!bed.kind){
    if(action!=='plant'||!crops[kind]||state.coin<crops[kind].price)return false
    state.coin-=crops[kind].price
    state.beds[index]={kind,level:0}
    return true
  }
  if(bed.level===4){
    if(action!=='harvest')return false
    state.stock[bed.kind]++
    state.beds[index]={kind:null,level:0}
    return true
  }
  const resource=bed.level%2?'sun':'water'
  const cost=crops[bed.kind][resource]
  if(action!==resource||state[resource]<cost)return false
  state[resource]-=cost
  bed.level++
  return true
}
