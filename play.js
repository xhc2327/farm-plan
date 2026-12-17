import {crops,initial,day,offset,days,week,sum,status,rewards,tend} from './season.js'
import {icon} from './icons.js'

const key='myfarm:v1'
const hud=document.querySelector('#hud')
const panel=document.querySelector('#panel')
const notice=document.querySelector('#notice')
const names={water:'水滴',sun:'阳光',moon:'月光',coin:'金币'}
const labels=['核心目标','额外目标 A','额外目标 B']
const steps=['萌芽','幼苗','成长','结果','成熟']
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(action,label,style='',disabled=false)=>`<button type="button" data-action="${action}" class="${style}" ${disabled?'disabled':''}>${label}</button>`
const primary=(action,label,disabled=false)=>button(action,label,'primary',disabled)
const form=(action,content,label)=>`<form data-save="${action}">${content}<button class="primary">${label}</button></form>`
const field=(title,name,value='',attrs='')=>`<label>${title}<input name="${name}" value="${escape(value)}" maxlength="65" ${attrs}></label>`
const number=(title,name,value,min=1,max=1000000,step=1)=>field(title,name,value,`type="number" required min="${min}" max="${max}" step="${step}"`)
const progress=(value,max=100)=>`<progress value="${Math.min(value,max)}" max="${max}"></progress>`
const row=(left,right)=>`<div class="row">${left}${right}</div>`
const dateLabel=date=>date.slice(5).replace('-','/')
const duration=minutes=>minutes<60?minutes+' 分钟':Math.floor(minutes/60)+' 小时'+(minutes%60?' '+minutes%60+' 分':'')
const compact=minutes=>minutes>0&&minutes<60?minutes+'m':Math.floor(minutes/60)+'h'+(minutes%60?String(minutes%60).padStart(2,'0')+'m':'')
const resource=(name,amount)=>`<span title="${names[name]}" aria-label="${names[name]}${amount}">${icon(name)}${amount}</span>`
const gains=items=>Object.entries(items).filter(([,amount])=>amount>0).map(([name,amount])=>resource(name,'+'+amount)).join('')
const id=()=>crypto.randomUUID()
let blocked=false
function read(){
  try{return JSON.parse(localStorage.getItem(key))||initial()}
  catch{blocked=true;return initial()}
}
export const state=read()
let date=day(),quiet=false,screen='',selected=0,timeout
const season=()=>state.seasons.at(-1)
const active=()=>season()&&days(season().start,date)<70
const tasks=()=>season()?.tasks||[]
const today=()=>tasks().filter(task=>task.date===date)
const taskFor=target=>tasks().find(task=>task.id===target)
const currentStage=()=>season()?.stages.find(stage=>!stage.done)
function message(html){
  clearTimeout(timeout)
  notice.innerHTML=html
  notice.hidden=false
  timeout=setTimeout(()=>notice.hidden=true,3000)
}
function save(){
  if(!blocked){
    try{localStorage.setItem(key,JSON.stringify(state))}
    catch{blocked=true}
  }
  if(blocked)setTimeout(()=>message('无法保存到此浏览器，请检查网站存储权限。'),100)
  drawHud()
}
function drawHud(){
  const seasonLabel=active()?'第 '+week(season(),date)+' 周 / 10 周':season()?'农季已结束':'开启 10 周农季'
  const {percent,minutes}=status(today())
  const eye=`<button class="surface round" data-action="quiet" title="${quiet?'显示界面':'隐藏界面'}" aria-label="${quiet?'显示界面':'隐藏界面'}">${icon('eye')}</button>`
  if(quiet){
    hud.innerHTML='<div></div>'+eye
    return
  }
  const running=taskFor(state.timer?.id)
  hud.innerHTML=`
    <button id="brand" class="surface" data-action="season">${icon('farm')}<span><strong>农场计划</strong><small>${seasonLabel}</small></span>${icon('next')}</button>
    <div id="purse">${button('wallet',Object.keys(names).map(name=>resource(name,state[name])).join(''),'wallet surface')}${eye}</div>
    ${running?`<button id="ongoing" class="surface" data-action="focus">${icon('focus')}<b>${escape(running.title)}</b><span data-clock></span></button>`:''}
    <nav id="dock" class="surface">
      <button id="summary" data-action="today">${row('<span>今日 '+percent+'%</span>','<b>'+compact(minutes)+' / 8h</b>')}${progress(percent)}</button>
      <div class="sep"></div>
      ${button('today',icon('today')+'今日计划')}${button('focus',icon('focus')+'专注')}${button('field',icon('field')+'农田')}${button('stats',icon('stats')+'成果')}
    </nav>`
  tick()
}
export function closePanel(){
  if(panel.hidden)return false
  panel.hidden=true
  screen=''
  return true
}
function show(view,title,body,symbol='leaf',back=''){
  screen=view
  panel.dataset.view=view
  panel.innerHTML=`<header>${back?button(back,icon('back')+'返回'):icon(symbol)}<h2>${title}</h2><button data-action="close" aria-label="关闭">${icon('close')}</button></header><div class="stack">${body}</div>`
  panel.hidden=false
  panel.scrollTop=0
  tick()
}
function setup(next='season',create=false){
  const prior=create?null:season()
  show('setup',prior?'编辑目标':'开启新农季',`
    <div class="card tint"><h3>10 周 · 50 个工作日</h3><p>每天预算 8 小时，每周 5 天。先定一个方向，阶段和日计划可以慢慢补上。</p></div>
    ${form('setup:'+next+':'+(create?'new':'edit'),
      labels.map((title,index)=>field(title+(index?'（选填）':''),'goal'+index,prior?.goals[index],`placeholder="例如：${['PhD 申请','经营账号','找工作'][index]}" ${!index||prior?.tasks.some(task=>task.goal===index)?'required':''}`)).join('')+
      (!prior?field('近期阶段产出（选填）','stage','','placeholder="例如：完成 RP 中文草稿"'):''),
      prior?'保存目标':'开始农季')}
    <p class="note">记录仅保存在本浏览器中。在「成果」里可以导出备份。</p>`,'farm',prior?'season':'')
}
function nextSeason(){
  if(state.timer)return focus()
  setup('season',true)
}
export function openSeason(){
  const info=season()
  if(!info)return setup('today')
  const stage=currentStage()
  show('season','农季计划',`
    <div class="card tint"><small>第 ${state.seasons.length} 季 · ${info.start} 至 ${offset(info.start,69)}</small>
    <h3 class="big">${escape(info.goals[0])}</h3>
    ${info.goals.slice(1).map((goal,index)=>goal?'<p>'+labels[index+1]+' · '+escape(goal)+'</p>':'').join('')}
    ${row('<b>第 '+week(info,date)+' / 10 周</b>',active()?button('editGoals','编辑目标','soft'):'已结束')}
    ${progress(Math.min(days(info.start,date)+1,70),70)}</div>
    ${!active()?primary('new','开启下一季 · 保留本季档案'):''}
    ${row('<h3>阶段产出</h3>',active()?button('stage',icon('add')+'添加阶段','soft'):'')}
    ${info.stages.map(item=>`<div class="card">${row('<h3>'+escape(item.title)+'</h3>','<small>'+(item.done?'✓ 已交付':item===stage?'当前阶段':'待开始')+'</small>')}
    <small>${item.due?'截止 '+item.due:'未定截止日'} · ${item.criteria?escape(item.criteria):'以交付为准'}</small>
    ${active()&&!item.done?`<div class="actions">${button('stage:'+item.id,'修改','soft')}${item===stage?primary('deliver:'+item.id,'确认交付'):''}</div>`:''}</div>`).join('')||'<p>先写下最近想交付的成果，不必一次排满 10 周。</p>'}
    ${button('today','查看今日计划','soft')}${button('stats','查看农季成果','soft')}`,'farm')
}
function stageForm(target){
  const stage=season().stages.find(item=>item.id===target)
  show('stage',stage?'编辑阶段':'添加阶段',form('stage:'+(target||''),
    field('阶段产出','title',stage?.title,'required placeholder="例如：完成 RP 英文稿"')+
    field('截止日期（选填）','due',stage?.due,`type="date" min="${season().start}" max="${offset(season().start,69)}"`)+
    field('验收标准（选填）','criteria',stage?.criteria,'placeholder="例如：完成 3000 字并发给导师"'),'保存阶段'),'farm','season')
}
function plan(){
  const list=today(),info=season()
  const {percent,minutes,planned,complete}=status(list)
  const core=list.filter(task=>!task.goal)
  const saved=Math.min(480,sum(core,'baseline'))-sum(core,'minutes')
  const start=info?offset(info.start,(week(info,date)-1)*7):date
  const weekly=sum(tasks().filter(task=>task.date>=start&&task.date<=offset(start,6)),'minutes')
  const backlog=tasks().filter(task=>!task.done&&task.date<date)
  const taskCard=task=>`<div class="card task ${task.done?'done':''}">
    ${row('<h3>'+escape(task.title)+'</h3>','<small>'+(task.done?'✓ 完成':escape(info.goals[task.goal]))+'</small>')}
    <p>${task.amount} / ${task.quantity} ${escape(task.unit)} · ${task.minutes} / ${task.estimate} 分钟</p>
    ${task.done?'<div class="reward">'+gains(task.reward)+'</div>':
      `<div class="tools">${button('edit:'+task.id,'编辑')}${button('focus:'+task.id,'专注')}${primary('log:'+task.id,'记录 / 完成')}</div>`}
  </div>`
  show('today','今日计划',`
    <div class="card tint">
      ${row('<h3>'+dateLabel(date)+' · 核心进度 '+percent+'%</h3>','<b>'+compact(minutes)+' / 8h</b>')}
      ${progress(percent)}
      <small>已计划 ${duration(planned)} · 本周投入 ${compact(weekly)} / 40h</small>
      ${complete?'<h3>核心任务已完成</h3><p>'+(saved>0?'比计划节省 '+duration(saved)+'。':'')+'可以休息，也可以继续额外目标。</p>':''}
    </div>
    ${info?button('season',icon('farm')+escape(currentStage()?.title||info.goals[0])+icon('next'),'soft'):''}
    ${active()?primary('add',icon('add')+'添加任务'):primary(info?'new':'start',info?'开始下一季':'设定核心目标')}
    ${list.map(taskCard).join('')||'<div class="card empty">'+icon('today')+'<h3>今天想完成什么？</h3><p>给任务定一个数量和预计用时。<br>完成后，去田里看看作物吧。</p></div>'}
    ${backlog.length&&active()?'<h3>待顺延</h3>'+backlog.map(task=>row('<p>'+dateLabel(task.date)+' · '+escape(task.title)+'</p>',button('move:'+task.id,'移到今天','soft'))).join(''):''}
    <details><summary>明日计划</summary>${tasks().filter(task=>task.date>date).map(task=>row('<p>'+dateLabel(task.date)+' · '+escape(task.title)+'</p>',button('move:'+task.id,'移到今天','soft'))).join('')||'<p>暂无顺延任务。</p>'}</details>`,'today')
}
function edit(target){
  if(!active())return openSeason()
  const task=taskFor(target)
  const extras=status(today()).complete||task?.goal
  const options=season().goals.map((goal,index)=>goal?`<option value="${index}" ${index===task?.goal?'selected':''} ${index&&!extras?'disabled':''}>${labels[index]} · ${escape(goal)}</option>`:'').join('')
  show('edit',task?'调整任务':'添加任务',form('edit:'+(target||''),
    field('任务名称','title',task?.title,'required placeholder="例如：阅读研究方法文献"')+
    `<label>所属目标<select name="goal" ${task?'disabled':''}>${options}</select></label>
    ${!task?'<small>'+(extras?'核心任务已完成，可选择额外目标。':'完成今日核心任务后，可添加额外目标。')+'</small>':''}
    ${number('预计用时（分钟）','estimate',task?.estimate??60,1,1440)}
    <div class="grid">${number('目标数量','quantity',task?.quantity??1,.01,1000000,.01)}${field('计量单位','unit',task?.unit,'required placeholder="篇、字、页、组…"')}</div>
    <small>${task?'原计划：'+task.original+' 分钟，'+task.originalQuantity+escape(task.unit)+'。调高预计用时不会增加效率奖励。':'任务会记录在当前阶段。日后可以编辑或顺延。'}</small>`,task?'保存调整':'加入今日计划')+
    (task?`<div class="row">${button('delete:'+target,'移除任务','danger')}${button('later:'+target,'顺延至明天','soft',days(season().start,date)>=69)}</div>`:''),'today','today')
}
function elapsed(){
  const timer=state.timer
  if(!timer)return 0
  const spent=timer.spent+(timer.start?Math.max(0,Date.now()-timer.start):0)
  return timer.limit?Math.min(spent,timer.limit):spent
}
function tick(){
  const timer=state.timer
  if(!timer)return
  const spent=elapsed()
  if(timer.start&&timer.limit&&spent>=timer.limit){
    timer.start=0
    timer.spent=timer.limit
    save()
    if(screen==='focus')focus()
    message('本轮专注结束，记得记录成果。')
  }
  const seconds=Math.floor((timer.limit?timer.limit-spent:spent)/1000)
  const clock=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(value=>String(value).padStart(2,'0')).join(':')
  document.querySelectorAll('[data-clock]').forEach(element=>element.textContent=clock)
}
function focus(target){
  const timer=state.timer
  const task=taskFor(timer?.id||target)
  const list=today().filter(item=>!item.done)
  if(!task){
    return show('focus','选择专注任务',list.map(item=>button('focus:'+item.id,escape(item.title)+' · '+duration(item.estimate),'soft')).join('')||'<p>先添加一个今日任务，再开始计时。</p>'+primary('today','查看今日计划'),'focus')
  }
  const finished=timer?.limit&&elapsed()>=timer.limit
  show('focus','专注',`<div class="card tint"><h3>${escape(task.title)}</h3><p>目标 ${task.quantity} ${escape(task.unit)} · 预计 ${duration(task.estimate)}</p></div>
  ${timer?`<div class="clock" data-clock></div>
  <div class="actions">${!finished?button('pause',timer.start?'暂停':'继续','soft'):''}${primary('log:'+task.id,'记录成果')}</div>
  ${button('close','回农场专注','soft')}${button('cancelTimer','放弃本轮计时','danger')}`:
  primary('begin:'+task.id,'开始正计时')+form('count:'+task.id,number('倒计时（分钟）','length',Math.max(1,task.estimate-task.minutes),1,1440),'开始倒计时')}
  <small>关闭面板不影响计时。结束后可以校正实际用时。</small>`,'focus','today')
}
function log(target){
  const task=taskFor(target)
  if(!task||task.done)return plan()
  const timed=state.timer?.id===target
  if(timed&&state.timer.start){
    state.timer.spent=elapsed()
    state.timer.start=0
    save()
  }
  const minutes=task.minutes+(timed?Math.ceil(elapsed()/60000):0)
  show('log','记录成果',`<div class="card tint"><h3>${escape(task.title)}</h3><p>预计 ${duration(task.estimate)} · 目标 ${task.quantity} ${escape(task.unit)}</p></div>`+
    form('log:'+target,number('累计实际用时（分钟）','minutes',minutes||'',1,1440)+
      number('累计完成数量（'+escape(task.unit)+'）','amount',task.amount||'',0,1000000,.01)+
      '<small>达到目标量后自动完成并发放奖励；未达标时保留进度。请填写累计值，不是本次增量。</small>','保存并结算'),'today','today')
}
function wallet(){
  show('wallet','我的资源',`
    <div class="grid">${Object.keys(names).map(name=>'<div class="card">'+names[name]+'<b class="big">'+resource(name,state[name])+'</b></div>').join('')}</div>
    <div class="card"><h3>完成任务，照料农田</h3>
    <p>水滴 · 每分钟 1 滴，高效完成时补足计划用量。</p>
    <p>阳光 · 完成后按计划每 3 分钟 1 点，向上取整。</p>
    <p>月光 · 核心任务全部完成，每节约 10 分钟得 1 点，最多按 8 小时计算。额外任务每完成 20 分钟另得 1 点。</p>
    <p>金币 · 出售作物获得，用来购买种子。</p></div>
    ${primary('field','去农田')}
    ${button('bloom',state.flowers?'紫色花丛已栽在入口':'在农场入口种紫色花丛 · 10 月光','soft',state.flowers||state.moon<10)}`,'field')
}
function bedName(bed){
  return bed.kind?crops[bed.kind].name+' · '+steps[bed.level]:'空地 · 待播种'
}
function inventory(){
  return '<div class="card"><h3>收获篮 · '+resource('coin',state.coin)+'</h3>'+
    Object.entries(state.stock).map(([kind,count])=>row('<span>'+crops[kind].name+' × '+count+'</span>',button('sell:'+kind,'出售一份 '+resource('coin','+'+crops[kind].sale),'soft',!count))).join('')+'</div>'
}
function fieldView(){
  show('field','我的农田',`<p>点选这里的地块，也可以直接点击场景里的菜畦。</p>
    <div class="grid">${state.beds.map((bed,index)=>button('bed:'+index,icon(bed.kind?'leaf':'add')+'田地 '+(index+1)+'<small>'+bedName(bed)+'</small>','bed')).join('')}</div>
    ${inventory()}${button('wallet','资源与花丛','soft')}`,'field')
}
export function openBed(index){
  selected=Number(index)
  const bed=state.beds[index],crop=crops[bed.kind]
  let body
  if(!crop){
    body=`<h3>选种播种 · ${resource('coin',state.coin)}</h3><div class="grid">${Object.entries(crops).map(([kind,item])=>button('plant:'+kind,item.name+resource('coin',item.price)+'<small>每轮 '+resource('water',item.water)+' '+resource('sun',item.sun)+'</small>','bed',state.coin<item.price)).join('')}</div>
    <small>浇水、晒太阳各两次即可采摘，休息不会枯萎。</small>${button('field','去收获篮出售作物','soft')}`
  }else if(bed.level===4){
    body='<div class="card tint"><h3>'+crop.name+'成熟了</h3><p>采摘后放入收获篮，出售可获得 '+crop.sale+' 金币。</p></div>'+primary('harvest',icon('field')+'采摘 '+crop.name)
  }else{
    const action=bed.level%2?'sun':'water'
    const cost=crop[action],enough=state[action]>=cost
    body=`<div class="card tint">${row('<h3>'+bedName(bed)+'</h3>','<b>'+bed.level+' / 4</b>')}${progress(bed.level,4)}<div class="reward">现有 ${resource('water',state.water)} ${resource('sun',state.sun)}</div></div>
    ${primary(action,(action==='water'?'浇水':'晒太阳')+' · '+resource(action,cost),!enough)}
    ${!enough?button('today','还差 '+(cost-state[action])+' 点'+names[action]+'，去做任务','soft'):''}`
  }
  show('bed','田地 '+(selected+1),body,'field','field')
}
function workBed(action,kind){
  const name=crops[state.beds[selected].kind||kind]?.name
  if(!tend(state,selected,action,kind))return
  if(action==='harvest'&&active())season().harvests++
  save()
  window.dispatchEvent(new CustomEvent('grow',{detail:selected}))
  closePanel()
  message(action==='harvest'?name+' × 1 已放入收获篮':action==='plant'?name+'已播种':bedName(state.beds[selected]))
}
function stats(index=state.seasons.length-1){
  const info=state.seasons[index]
  if(!info)return show('stats','农季成果','<p>开启农季后，这里会按目标记录工作时间、量化成果与收获。</p>'+primary('start','开启农季'),'stats')
  const completed=info.tasks.filter(task=>task.done)
  const sections=info.goals.map((goal,goalIndex)=>{
    if(!goal)return ''
    const list=info.tasks.filter(task=>task.goal===goalIndex)
    const units=new Map()
    for(const task of list)units.set(task.unit,(units.get(task.unit)||0)+task.amount)
    return `<div class="card"><h3>${escape(goal)}</h3><p>${labels[goalIndex]} · ${duration(sum(list,'minutes'))} · 已完成 ${list.filter(task=>task.done).length} 项</p>
    <b>${[...units].map(([unit,total])=>Number(total.toFixed(2))+' '+escape(unit)).join(' · ')||'暂无产出'}</b></div>`
  }).join('')
  show('stats','农季成果',`
    ${row(button('stats:'+(Number(index)-1),'上一季','soft',Number(index)===0),'<b>第 '+(Number(index)+1)+' 季</b>'+button('stats:'+(Number(index)+1),'下一季','soft',Number(index)===state.seasons.length-1))}
    <div class="card tint"><h3>${info.start} 至 ${offset(info.start,69)}</h3>
    <div class="grid metrics"><div>工作投入<strong>${compact(sum(info.tasks,'minutes'))} / 400h</strong></div><div>累计完成<strong>${completed.length} 项</strong></div>
    <div>获得月光<strong>${sum(info.tasks,'moon')} 点</strong></div><div>农田收获<strong>${info.harvests} 份</strong></div></div></div>
    ${sections}
    <div class="card"><h3>阶段交付</h3>${info.stages.map(stage=>'<p>'+(stage.done?'✓ '+stage.done:'待交付')+' · '+escape(stage.title)+'</p>').join('')||'<small>尚未添加阶段</small>'}</div>
    <div class="card"><h3>每周记录</h3>${Array.from({length:10},(_,position)=>{
      const list=info.tasks.filter(task=>week(info,task.date)===position+1)
      return `<details><summary>第 ${position+1} 周 · ${compact(sum(list,'minutes'))} / 40h</summary>${list.map(task=>'<p>'+dateLabel(task.date)+' '+escape(task.title)+' · '+task.amount+'/'+task.quantity+' '+escape(task.unit)+' · '+duration(task.minutes)+'</p>').join('')||'<small>暂无记录</small>'}</details>`
    }).join('')}</div>
    <small>仅保存在当前浏览器。清除网站数据前请导出记录。</small>${button('export','导出全部农季记录（JSON）','soft')}`,'stats')
}
function backup(){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  link.download='农场计划-'+date+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function startTimer(target,minutes=0){
  if(!state.timer)state.timer={id:target,spent:0,start:Date.now(),limit:minutes*60000}
  save()
  focus()
}
function updateTask(task,data){
  const quantity=Number(data.quantity),estimate=Number(data.estimate)
  if(task&&task.amount>=quantity)return message('新目标需高于已完成量，或直接记录成果。')
  if(!task){
    task={id:id(),date,goal:Number(data.goal),minutes:0,amount:0,done:false,original:estimate,originalQuantity:quantity,stage:Number(data.goal)?null:currentStage()?.id}
    tasks().push(task)
  }
  Object.assign(task,{title:data.title,quantity,estimate,unit:data.unit,baseline:Math.min(estimate,Math.floor(task.original*Math.min(1,quantity/task.originalQuantity)))})
  save()
  plan()
}
function finish(task,data){
  if(!task||task.done)return
  if(state.timer?.id===task.id)state.timer=null
  task.minutes=Number(data.minutes)
  task.amount=Number(data.amount)
  task.done=task.amount>=task.quantity
  if(task.done){
    task.reward=rewards(tasks().filter(item=>item.date===task.date),task)
    task.moon=task.reward.moon
    for(const [name,amount] of Object.entries(task.reward))state[name]+=amount
    message('完成任务！'+gains(task.reward))
  }else message('已保存进度')
  save()
  plan()
}
panel.addEventListener('submit',event=>{
  event.preventDefault()
  const [action,target,mode]=event.target.dataset.save.split(':')
  const data=Object.fromEntries([...new FormData(event.target)].map(([name,value])=>[name,value.trim()]))
  if([...event.target.querySelectorAll('input[required]')].some(input=>!input.value.trim()))return message('请填写必填内容')
  if(action==='setup'){
    const goals=labels.map((_,index)=>data['goal'+index])
    if(!season()||mode==='new'){
      const stages=data.stage?[{id:id(),title:data.stage}]:[]
      state.seasons.push({start:date,goals,stages,tasks:[],harvests:0})
    }else season().goals=goals
    save()
    return target==='today'?plan():openSeason()
  }
  if(action==='stage'){
    const stage=season().stages.find(item=>item.id===target)
    if(stage)Object.assign(stage,data)
    else season().stages.push({id:id(),...data})
    save()
    return openSeason()
  }
  if(action==='edit')updateTask(taskFor(target),data)
  if(action==='log')finish(taskFor(target),data)
  if(action==='count')startTimer(target,Number(data.length))
})
const views={close:closePanel,season:openSeason,today:plan,start:()=>setup('today'),new:nextSeason,editGoals:()=>setup(),stage:stageForm,add:()=>edit(),edit,focus,log,stats,field:fieldView,wallet,bed:openBed,export:backup}
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-action]')
  if(!control)return
  const [action,target]=control.dataset.action.split(':')
  if(views[action])return views[action](target)
  if(['water','sun','plant','harvest'].includes(action))return workBed(action,target)
  if(action==='quiet'){
    quiet=!quiet
    closePanel()
    return drawHud()
  }
  if(action==='deliver'){
    const stage=currentStage()
    if(!stage||stage.id!==target)return
    stage.done=date
    save()
    message('阶段成果已存入农季档案')
    return openSeason()
  }
  if(action==='begin')return startTimer(target)
  if(action==='pause'){
    state.timer.spent=elapsed()
    state.timer.start=state.timer.start?0:Date.now()
    save()
    return focus()
  }
  if(action==='cancelTimer'){
    if(!confirm('放弃本轮计时？已记录的任务进度不会改变。'))return
    state.timer=null
  }
  if(action==='sell'&&state.stock[target]>0){
    state.stock[target]--
    state.coin+=crops[target].sale
    save()
    message('出售'+crops[target].name+gains({coin:crops[target].sale}))
    return fieldView()
  }
  if(action==='bloom'&&!state.flowers&&state.moon>=10){
    state.flowers=true
    state.moon-=10
    save()
    window.dispatchEvent(new Event('bloom'))
    closePanel()
    return message('入口的花开了！')
  }
  if(['later','move','delete'].includes(action)){
    const task=taskFor(target)
    if(!task||task.done)return
    if(state.timer?.id===task.id)return message('请先结束本轮计时。')
    if(action==='delete'){
      if(!confirm('移除此任务及其未结算进度？'))return
      tasks().splice(tasks().indexOf(task),1)
    }else task.date=action==='move'?date:offset(date,1)
  }
  save()
  plan()
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&closePanel())event.stopImmediatePropagation()
})
window.addEventListener('storage',event=>{
  if(event.key===key)location.reload()
})
setInterval(()=>{
  if(day()!==date){
    date=day()
    closePanel()
    drawHud()
    message('新的一天开始了，未完成任务可在今日计划顺延。')
  }
  tick()
},500)
drawHud()
if(blocked)message('浏览器存储不可用，当前进度无法保存。')
