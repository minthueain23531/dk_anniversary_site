const el=s=>document.querySelector(s), start=new Date(couple.start+'T00:00:00')
el('.logo').textContent=couple.names
el('#date').textContent='Together since  ·  '+start.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
function clock(){
 const t=Math.max(0,Math.floor((Date.now()-start)/1000))
 el('#timer').innerHTML=['Days','Hours','Minutes','Seconds'].map((unit,i)=>'<div>'+String([Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60][i]).padStart(2,'0')+'<small>'+unit+'</small></div>').join('')
}
clock()
setInterval(clock,1000)
const modal=el('dialog')
function show(title,body){
 el('#title').textContent=title
 el('#inside').replaceChildren(body)
 modal.showModal()
}
document.querySelectorAll('.letter').forEach(b=>b.onclick=()=>show('My love,',couple.letter))
const memories=window.albumPhotos?.length ? window.albumPhotos.map(({year,file})=>
 [year,'','images/'+year+'/'+encodeURIComponent(file)]
) : couple.memories
const book=el('#book'), cover=book.firstElementChild, total=memories.length
el('#names').textContent=couple.names
let page=0
function turn(target){
 const old=book.firstElementChild
 const backwards=target<page && target!==0 || (page===1 && target===0 && total>1)
 page=target
 let leaf=cover
 if(page){
  const [year,,url]=memories[page-1]
  leaf=document.createElement('span')
  leaf.className='leaf'
  const img=new Image(), label=document.createElement('small')
  img.alt='Memory '+page+' · '+year
  img.onload=()=>{
   if(book.firstElementChild!==leaf)return
   book.classList.toggle('wide',img.naturalWidth>img.naturalHeight)
   book.style.setProperty('--print-ratio','1 / '+(.19+.92*img.naturalHeight/img.naturalWidth))
  }
  img.onerror=()=>{ img.replaceWith('Photo unavailable ♡') }
  img.src=url
  label.textContent=year
  leaf.append(img,label)
 }
 if(!page)book.classList.remove("wide")
 book.replaceChildren(leaf)
 el('#controls').hidden=!page
 el('#number').textContent=page ? page+' / '+total : ''
 const action=page===total?'Close book':'Next page'
 book.setAttribute('aria-label',page?leaf.textContent+' — '+action:'Open our memories')
 el('#forward').setAttribute('aria-label',action)
 el('#forward').textContent=page===total?'×':'→'
 if(!page && old!==cover) book.focus({preventScroll:true})
 if(old!==leaf && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const moving=backwards?leaf:old
  if(!backwards) book.append(old)
  const flip=moving.animate([{transform:'rotateY(0)',filter:'brightness(1)'},{transform:'rotateY(-95deg)',filter:'brightness(.6)'}],{duration:440,easing:'ease-in-out',direction:backwards?'reverse':'normal'})
  if(!backwards) flip.onfinish=()=>{if(old.parentNode===book && old!==book.firstElementChild) old.remove()}
 }
}
book.onclick=el('#forward').onclick=()=>turn((page+1)%(total+1))
el('#prev').onclick=()=>turn(page-1)
el('#photos').onkeydown=e=>{
 if(e.key==='ArrowRight') book.click()
 if(e.key==='ArrowLeft' && page) turn(page-1)
}
if(total) turn(0)
else el('#gallery').hidden=true
let index=0
function reason(){
 el('#reason').textContent=(index+1)+' / '+couple.reasons.length+'   ·   '+couple.reasons[index]
 index=(index+1)%couple.reasons.length
}
reason()
el('#next').onclick=reason

el('#hint').textContent=couple.hint
const fields=[el('#yy'),el('#mm'),el('#dd')]
fields.forEach((field,i)=>field.oninput=()=>{
 field.value=field.value.replace(/[^0-9]/g,'')
 el('#notice').textContent=''
 if(field.value.length===field.maxLength && fields[i+1]) fields[i+1].focus()
})
el('#unlock').onsubmit=e=>{
 e.preventDefault()
 const [year,month,day]=fields.map(field=>field.value)
 const expected='20'+couple.pin
 const entered=(year.length===2?'20'+year:year)+month.padStart(2,'0')+day.padStart(2,'0')
 if(entered!==expected){
  el('#notice').textContent='That date didn’t match. Try again ♡'
  fields[0].select()
  return
 }
 startQuiz()
}
function openStory(){
 const button=el('#advance').getBoundingClientRect()
 el('#welcome').hidden=true
 el('#storyContent').hidden=false
 window.scrollTo({top:0,behavior:'instant'})
 el('#home').tabIndex=-1
 el('#home').focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  el('#storyContent').animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-out'})
  const y=button.top+button.height/2
  celebrate(button.left+button.width/2,y>0 && y<innerHeight ? y : innerHeight*.6)
 }
}

function celebrate(x,y){
 const layer=document.createElement('div')
 layer.id='sparks'
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999'
 document.body.append(layer)
 const radius=Math.min(innerWidth*.64,innerHeight*.68)
 const colors=['#f09ab4','#ce8bdd','#ff719c','#ffbb81']
 for(let i=0;i<96;i++){
  const spark=document.createElement('i')
  const angle=i*2.4, distance=radius*(.22+Math.random()*.85)
  const dx=Math.cos(angle)*distance, dy=Math.sin(angle)*distance-65
  const size=2+Math.random()*4, color=colors[i%4]
  spark.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size+'px;background:'+color+';border-radius:50%;box-shadow:0 0 6px 2px '+color+',0 0 15px '+color
  layer.append(spark)
  spark.animate([
   {transform:'translate(0,0) scale(.25)',opacity:0},
   {transform:'translate('+dx*.6+'px,'+dy*.6+'px) scale(1)',opacity:1,offset:.26},
   {transform:'translate('+dx*.92+'px,'+(dy*.92+28)+'px) scale(.75)',opacity:.9,offset:.62},
   {transform:'translate('+dx+'px,'+(dy+110)+'px) scale(.1)',opacity:0}
  ],{duration:950+Math.random()*650,delay:Math.random()*150,fill:'both'})
 }
 setTimeout(()=>layer.remove(),1800)
}

for(const scene of document.querySelectorAll('#home')){
 const petals=document.createElement('div')
 petals.className='petals'
 petals.setAttribute('aria-hidden','true')
 for(let i=0;i<20;i++){
  const heart=document.createElement('span')
  heart.textContent='♥'
  heart.style.cssText='--x:'+(60+Math.random()*34)+'%;--y:'+(23+Math.random()*32)+'%;--size:'+(10+Math.random()*14)+'px;--time:'+(6+Math.random()*5)+'s;--delay:-'+Math.random()*11+'s'
  petals.append(heart)
 }
 scene.append(petals)
}

const snow=document.createElement('div')
snow.className='snow'
snow.setAttribute('aria-hidden','true')
for(let i=0;i<145;i++){
 const flake=document.createElement('i')
 const depth=Math.random()
 flake.style.cssText='left:'+Math.random()*100+'%;width:'+(2+depth*5)+'px;animation-duration:'+(22-depth*12)+'s;animation-delay:-'+Math.random()*24+'s;--drift:'+(12+Math.random()*32)+'px'
 snow.append(flake)
}
el('#welcome').append(snow)

const prompts=[
 'ငယ်၊ ကို့ကို ဘာကြောင့် ချစ်ခဲ့တာလဲ။',
 'ကို့ကို ပြင်စေချင်တာလေး သုံးချက်လောက် ပြောပြပေးပါလား။',
 'လွန်ခဲ့တဲ့ သုံးနှစ်ကနဲ့ အခု ယှဉ်ကြည့်ရင် ငယ့်အပေါ် ကိုကို့ရဲ့ ဆက်ဆံပုံ ဘာတွေ ပြောင်းလဲလာတယ်လို့ ထင်လဲ။',
 'ကိုကိုက ငယ့်အပေါ်မှာ အချစ်တတ်ဆုံး ကောင်လေးတစ်ယောက်လို့ မြင်လား။',
 'ငယ် စိတ်ကောက်နေတဲ့အချိန် ကိုကို တစ်ခါချော့ရင် စိတ်ပြေပေးနိုင်မလား။',
 'ကိုကိုက ဘီယာ၊ အရက် သိပ်မသောက်တတ်တော့ တစ်ခါတလေ အပေါင်းအသင်းစုံလို့ သောက်ချင်တယ်လို့ ပြောရင် နားလည်လက်ခံပေးမှာလား။',
 'နောက်ပိုင်း ကိုကို့ရဲ့ ဘယ်အပြုအမူလေးကို ချစ်မိနေလဲ။',
 'ငယ် စိတ်ကောက်နေရင် စိတ်ကောက်နေတယ်လို့ ပွင့်ပွင့်လင်းလင်း တစ်ခါတည်း ပြောပေးနိုင်မလား။',
 'ရှေ့လျှောက် ငယ် ကို့ဆီက ဘယ်အရာကို အလိုချင်ဆုံးလဲ။',
 'ငယ့်ဘက်ကရော ကို့ကို ဘယ်အရာ အပေးချင်ဆုံးလဲ။',
 'ဒီသုံးနှစ်အတွင်း ကိုကိုနဲ့ ငယ် နှစ်ယောက်ကြားက ဘယ်အခိုက်အတန့်လေးတွေကို အမှတ်ရဆုံးနဲ့ ပြန်ပြီး အလွမ်းဆုံးလဲ။',
 'ကိုကို့ဘေးမှာ အေးအတူ ပူအမျှ အမြဲတမ်း ထာဝရ ရှိနေပေးမှာလား။',
 'ငယ့်စိတ်ကူးထဲက သတို့သားနဲ့ ကိုကိုက ကိုက်ညီမှုရှိရဲ့လား။',
 'ကိုကိုနဲ့ ငယ် နှစ်ယောက်အတူ ဖြတ်သန်းမယ့် အနာဂတ်အတွက် ဘာတွေ စီစဉ်တွေးထားလဲ။'
]
const choices=new Set([4,5,6,8,13])
const replies=prompts.map(()=>'')
let step=0
const quiz=el('#quiz'), note=el('#feedback'), answer=el('#answer'), summary=el('#summary')
function renderStep(){
 journey.walk(step)
 const done=step===prompts.length, binary=choices.has(step+1)
 el('#progressText').textContent=done?'♡  Just one more step':'Question '+(step+1)+' / '+prompts.length
 el('#meter').value=Math.min(step+1,prompts.length)
 el('#prompt').textContent=done?'ငယ့်အဖြေလေးတွေ ကိုကို့ဆီ ပို့ပေးပါဦး ♡':prompts[step]
 el('#options').hidden=!binary
 answer.hidden=done||binary
 answer.value=replies[step]||''
 el('#review').hidden=!done
 el('#back').hidden=step===0
 el('#advance').textContent=done?'Open our story ♡':step===13?'အဖြေတွေ ပြန်ကြည့်မယ် →':'နောက်တစ်ခု →'
 el('#advance').disabled=binary&&replies[step]!=='A. Yes'
 quiz.querySelectorAll('[name=choice]').forEach(input=>input.checked=input.value===replies[step])
 note.textContent=''
 el('#copyStatus').textContent=''
 el('#key').value=''
 if(done) summary.value=prompts.map((q,i)=>'Q-'+(i+1)+'. '+q+'\nဖြေ — '+replies[i]).join('\n\n')
 window.scrollTo({top:0,behavior:'instant'})
 el('#prompt').focus({preventScroll:true})
}
function startQuiz(){
 el('#unlock').hidden=true
 quiz.hidden=false
 renderStep()
}
answer.oninput=()=>{replies[step]=answer.value;note.textContent=''}
el('#options').onchange=e=>{
 replies[step]=e.target.value
 const blocked=e.target.value!=='A. Yes'
 el('#advance').disabled=blocked
 note.textContent=blocked?'ဒီမေးခွန်းမှာ A. Yes ကို ရွေးမှ ဆက်သွားနိုင်မယ်နော်။':''
}
el('#back').onclick=()=>{step--;renderStep()}
el('#copyAll').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(summary.value)
  el('#copyStatus').textContent='ကူးပြီးပြီ ♡ ကိုကို့ဆီ ပို့လို့ရပြီနော်။'
 }catch{
  summary.focus()
  summary.select()
  el('#copyStatus').textContent='စာအားလုံး ရွေးထားပါတယ်။ Copy သို့မဟုတ် Ctrl+C နှိပ်ပါ။'
 }
}
quiz.onsubmit=e=>{
 e.preventDefault()
 if(step===prompts.length){
  if(el('#key').value!=='iloveyouforever'){
   note.textContent='Password မမှန်သေးဘူးနော်။ ပြန်စမ်းကြည့်ပါ။'
   el('#key').select()
   return
  }
  el('#key').value=''
  journey.hug()
  return
 }
 if(choices.has(step+1)){
  if(replies[step]!=='A. Yes')return
 }else if(!replies[step].trim()){
  note.textContent='ငယ့်အဖြေလေး ရေးပေးပါဦး။'
  answer.focus()
  return
 }
 step++
 renderStep()
}

function makeJourney(){
 const scene=document.createElement('div')
 scene.id='journey'
 scene.hidden=true
 scene.setAttribute('aria-hidden','true')
 scene.innerHTML='<svg class="hill" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="#e4d4ef" d="M0 100Q50 59 100 58V100Z"/></svg>'
 el('#welcome').append(scene)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function sprite(file,frames,base,height){
  const node=document.createElement('div')
  node.className='portrait'
  const img=new Image()
  img.alt=''
  img.src=file+'.png'
  node.append(img)
  scene.append(node)
  let active=-1
  function show(i){
   if(active===i)return
   active=i
   const [left,right,center]=frames[i]
   node.style.width=(right-left)/height+'em'
   node.style.marginLeft=(left-center)/height+'em'
   img.style.left=-left/height+'em'
   img.style.bottom=-((887-base)/height)+'em'
   img.style.width=1774/height+'em'
  }
  show(0)
  return {node,show}
 }
 const ko=sprite('ko',[[0,466,193],[475,875,652],[885,1360,1074],[1380,1774,1520]],792,720)
 const nge=sprite('nge',[[0,435,228],[451,906,673],[920,1342,1117],[1350,1774,1555]],870,905)
 const pair=sprite('together-final',[[0,729,367],[733,1250,970],[1260,1774,1524]],857,825)
 pair.node.hidden=true
 let current=0,frame,wave,ending=false
 function paint(){
  const mobile=innerWidth<=800
  const w=scene.clientWidth,h=scene.clientHeight
  const unit=ko.node.offsetHeight
  const end=w*(mobile?.82:.731)
  const start=w*(mobile?.13:.54)
  const x=start+(end-unit*.64-start)*current
  function place(node,pos){
   const u=pos/w
   const y=mobile?1-.82*u+.4*u*u:1-.177*(1-Math.pow((.81-u)/.35,2))
   node.style.left=pos+'px'
   node.style.top=h*y+'px'
  }
  place(ko.node,x)
  place(nge.node,end)
  place(pair.node,end-unit*.27)
 }
 new ResizeObserver(paint).observe(scene)
 function walk(n){
  scene.hidden=false
  cancelAnimationFrame(frame)
  clearInterval(wave)
  const waving=n>=4&&n<8
  nge.show(n>=12?3:waving?1:0)
  let raised=false
  if(waving&&!reduced.matches)wave=setInterval(()=>nge.show((raised=!raised)?2:1),420)
  const start=current,target=n/prompts.length,begin=performance.now()
  const duration=n>=9&&n<=12?560:1120
  function tick(now){
   const t=reduced.matches||target===start?1:Math.max(0,Math.min(1,(now-begin)/duration))
   current=start+(target-start)*t
   ko.show(t===1?3:[1,0,1,2,3][Math.floor(t*5)])
   paint()
   if(t<1)frame=requestAnimationFrame(tick)
  }
  tick(begin)
 }
 function hearts(){
  if(reduced.matches)return
  for(let i=0;i<28;i++){
   const heart=document.createElement('b')
   heart.textContent='♥'
   heart.style.cssText='position:absolute;color:'+['#e95484','#ff98b1','#b96995'][i%3]+';font-size:'+(10+Math.random()*16)+'px;left:'+pair.node.style.left+';top:'+pair.node.style.top
   scene.append(heart)
   const dx=(Math.random()-.5)*220
   const up=pair.node.offsetHeight
   heart.animate([{opacity:0,transform:'translate(0,-'+up*.6+'px)'},{opacity:1,offset:.25},{opacity:0,transform:'translate('+dx+'px,-'+(up+40+Math.random()*115)+'px)'}],{delay:i*18,duration:1300,fill:'both'}).onfinish=()=>heart.remove()
  }
 }
 function hug(){
  if(ending)return
  ending=true
  cancelAnimationFrame(frame)
  clearInterval(wave)
  note.textContent=''
  quiz.inert=true
  document.activeElement.blur()
  quiz.style.transition='opacity .45s'
  quiz.style.opacity='0'
  scene.scrollIntoView({block:'end',behavior:'instant'})
  ko.node.hidden=nge.node.hidden=true
  pair.node.hidden=false
  paint()
  const delay=reduced.matches?0:780
  setTimeout(()=>pair.show(1),delay)
  setTimeout(()=>{
   pair.show(2)
   scene.classList.add('hug')
   hearts()
   const keepsake=pair.node.cloneNode(true)
   keepsake.classList.add('keepsake')
   keepsake.querySelector('img').alt='Ko and Nge embracing with the pink tulip'
   el('#home').append(keepsake)
   setTimeout(openStory,reduced.matches?650:1850)
  },delay*2)
 }
 return {walk,hug}
}
const journey=makeJourney()
