'use strict'
const $ = id => document.getElementById(id)
const all = selector => [...document.querySelectorAll(selector)]
const money = n => n.toLocaleString('ko-KR')+'원'
const pressed = (selector, key, value) => all(selector).forEach(el=>el.setAttribute('aria-pressed',el.dataset[key]===value))

document.addEventListener('click',e=>{if(!e.target.closest('#projects summary')) $('projects').open=false})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('projects').open){$('projects').open=false;$('projects').querySelector('summary').focus()}
})
const nav=all('nav a').map(link=>({link,section:document.querySelector(link.hash)}))
function scrollProgress(){
  const total=Math.max(1,document.documentElement.scrollHeight-innerHeight)
  $('read').style.transform='scaleX('+Math.min(1,scrollY/total)+')'
  const current=scrollY>=total-3?nav.at(-1):nav.filter(item=>item.section.getBoundingClientRect().top<innerHeight*.36).pop()
  nav.forEach(item=>item===current?item.link.setAttribute('aria-current','location'):item.link.removeAttribute('aria-current'))
}
window.addEventListener('scroll',scrollProgress,{passive:true})
window.addEventListener('resize',scrollProgress)

// Synthesized examples. No account lookups or network requests.
const shops=[
  {reg:'DEMO-01',business:'필름상사',shop:'필름상점'},
  {reg:'DEMO-02',business:'이음스포츠',shop:'러닝마켓'},
  {reg:'DEMO-03',business:'초록서적',shop:'초록책방'},
  {reg:'DEMO-04',business:'도담리빙',shop:'도담마켓'}
]
const members=new Map([['DEMO-01','U-402'],['DEMO-02','U-863'],['DEMO-03','U-217'],['DEMO-04','U-596']])
const requests=[0,1,2,0,3,1].map((n,i)=>({...shops[n],no:i+1}))
const matches=requests.map(row=>({...row,id:members.get(row.reg)}))
const repeated=matches.filter((row,i)=>matches.findIndex(entry=>entry.id===row.id)<i).map(r=>r.no)
const uniqueRows=matches.filter(row=>!repeated.includes(row.no))
const isRepeat=row=>repeated.includes(row.no)
const sqlExample=`SELECT r.seq, r.store_name, m.user_id
FROM demo_requests AS r
JOIN demo_members AS m
  ON r.biz_no = m.biz_no
ORDER BY r.seq`
const formula='=IF(COUNTIF($E$2:E2,E2)>1,"중복","유지")'
const ops=[
  ['폼 접수','신청 정보를 모읍니다','사업자번호, 사업자명, 가게명이 담긴 응답 6건을 시트에 모아 보세요.','시트로 정리하기'],
  ['시트 정리','어떤 회원의 신청일까요?','신청 정보에 맞는 앱 회원 ID를 SQL로 조회하세요. 체험에서는 가상 사업자번호로 두 표를 연결합니다.','SQL로 ID 조회'],
  ['ID 조회','같은 ID로 두 번 신청한 회원을 찾으세요','처음 접수된 행은 남기고, 이후에 반복된 행만 선택하세요. 시트 수식으로 자동 표시할 수도 있습니다.','선택한 행 검수'],
  ['중복 검수','중복을 제외한 명단을 확인하세요','같은 회원의 두 번째 신청을 제외했습니다. 고유 ID만 남은 명단을 개발팀에 전달해 보세요.','개발팀에 모의 전달'],
  ['명단 전달','4명의 ID를 전달했습니다','기존에는 신청이 늘 때마다 이 과정을 반복했습니다. 앱에서 직접 신청할 때는 어떻게 달라졌을까요?','개선 방식 체험']
]
const app=[
  ['연동 메뉴','판매자가 직접 신청합니다','필름상점 판매자가 되어 앱에서 연동 메뉴를 열어 보세요.','연동 메뉴 열기'],
  ['신청 확인','신청할 가게를 확인합니다','카페 상품을 앱에 연결할 가게가 필름상점인지 확인하고 신청해 보세요.','연동 신청하기'],
  ['접수 완료','명단을 넘길 필요가 없습니다','판매자가 앱 안에서 직접 신청합니다. 운영자가 따로 폼을 받고 시트를 정리해 개발팀에 명단을 보내던 일이 사라졌습니다.','연동 상품 보기'],
  ['상품 확인','앱에서 상품을 확인합니다','신청 절차를 바꾼 뒤에는 판매자가 꾸준히 상품을 올리고 실제로 거래하는지 살폈습니다.','운영자 체험 다시 하기']
]
let mode='ops',stage=0,marks=new Set(),autoMark=false
const tableTitle=(title,note)=>'<div class="sheet-head row"><b>'+title+'</b><span>'+note+'</span></div>'
function sheet(){
  if(stage===0){
    return tableTitle('구글폼 응답','가상 신청 6건')+
      '<div class="formRows"><div><span>가게명</span><span>사업자명</span><span>사업자번호</span></div>'+
      requests.map(r=>'<div><b>'+r.shop+'</b><span>'+r.business+'</span><code>'+r.reg+'</code></div>').join('')+'</div>'
  }
  if(stage===4){
    return '<div class="sent"><div class="seal" aria-hidden="true">✓</div><h3>모의 전달 완료</h3><p>신청 6건 중 중복 2건을 제외했습니다.</p><div class="idlist">'+uniqueRows.map(r=>'<code>'+r.id+'</code>').join('')+'</div></div>'
  }
  const rows=stage===3?uniqueRows:matches
  const check=stage===2
  const tr=rows.map(r=>{
    const chosen=marks.has(r.no)
    const cb=check?'<label class="mark"><input type="checkbox" data-row="'+r.no+'" aria-label="'+r.no+'번 '+r.shop+' 중복 제외" '+(chosen?'checked':'')+'></label>':stage===3?'<span class="valid">유지</span>':''
    return '<tr '+(check&&chosen?'class="marked"':'')+'><td>'+r.no+'</td><td>'+r.shop+'<span class="mobileReg">'+r.reg+'</span></td><td class="business">'+r.business+'</td><td class="registration">'+r.reg+'</td><td><code>'+(stage===1?'—':r.id)+'</code></td>'+(stage>=2?'<td>'+cb+'</td>':'')+'</tr>'
  }).join('')
  return tableTitle(['','연동 신청 시트','회원 ID 조회 결과','개발팀 전달 명단'][stage],stage===3?'고유 회원 4명':'신청 6건')+
    '<table><thead><tr><th>순번</th><th>가게명</th><th class="business">사업자명</th><th class="registration">사업자번호</th><th>회원 ID</th>'+(stage>=2?'<th>'+(check?'제외':'검수')+'</th>':'')+'</tr></thead><tbody>'+tr+'</tbody></table>'+
    (check?'<div class="subtotal" id="selection"></div>':stage===3?'<div class="subtotal">중복 제외 &nbsp; 4번 필름상점 · 6번 러닝마켓</div>':'')
}
function appPanel(){
  return '<div class="appScreen">'+tableTitle('중고나라 앱','판매자 예시')+
    '<div class="appContent">'+[
      '<span class="shopLogo">필</span><h3>필름상점</h3><p>내 판매 상품</p><b>카페 상품 연동</b>',
      '<small>가게 정보 확인</small><h3>필름상점</h3><p>사업자명 &nbsp; 필름상사</p><p>사업자번호 &nbsp; DEMO-01</p>',
      '<div class="seal" aria-hidden="true">✓</div><h3>연동 신청 접수 완료</h3><p>필름상점 · 앱에서 신청</p>',
      '<img src="camera.svg" alt="필름 카메라 예시"><h3>필름 카메라</h3><p>필름상점 · 120,000원</p>'
    ][stage]+'</div></div>'
}
const isCheck=()=>mode==='ops'&&stage===2
function updateSelection(){
  if(!isCheck())return
  $('selection').textContent='제외 선택 '+marks.size+'건  ·  남은 신청 '+(requests.length-marks.size)+'건'
  $('notice').textContent=autoMark?'수식이 같은 ID의 두 번째 신청을 표시했습니다.':''
  $('advance').textContent=marks.size?'선택한 행 검수':'수식으로 중복 찾기'
  $('applyFormula').hidden=!marks.size
}
function applyFormula(){
  marks=new Set(repeated);autoMark=true
  all('[data-row]').forEach(cb=>{
    cb.checked=marks.has(+cb.dataset.row)
    cb.closest('tr').classList.toggle('marked',cb.checked)
  })
  updateSelection()
}
function renderSim(){
  const operator=mode==='ops'
  const route=operator?ops:app
  const [,title,help,cta]=route[stage]
  $('sim').classList.toggle('appMode',!operator)
  pressed('[data-mode]','mode',mode)
  $('stages').innerHTML=route.map(([name],i)=>'<li '+(i===stage?'aria-current="step"':i<stage?'class="done"':'')+'><span>'+(i<stage?'✓':i+1)+'</span>'+name+'</li>').join('')
  $('narrative').innerHTML='<small>'+(operator?'운영 담당자':'판매자')+' &nbsp; · &nbsp; '+(stage+1)+' / '+route.length+'</small><h3>'+title+'</h3><p>'+help+'</p>'
  $('workspace').innerHTML=operator?sheet():appPanel()
  $('notice').textContent=''
  $('extras').replaceChildren()
  if(operator&&stage===1){
    $('extras').innerHTML='<details class="codeBox"><summary>예시 SQL 보기</summary><pre></pre></details>'
    $('extras').querySelector('pre').textContent=sqlExample
  }
  if(isCheck()){
    $('extras').innerHTML='<details class="codeBox"><summary>중복 검수 수식 보기</summary><pre></pre><p>예시 시트의 E열은 회원 ID입니다. 현재 행까지 같은 ID가 두 번 이상 나오면 중복으로 표시합니다.</p></details><button id="applyFormula" class="plain">수식으로 다시 선택</button>'
    $('extras').querySelector('pre').textContent=formula
    $('applyFormula').onclick=applyFormula
  }
  $('advance').textContent=cta
  $('back').hidden=stage===0
  updateSelection()
}
function go(m,s=0){
  mode=m;stage=s
  if(stage<2||mode==='app'){marks.clear();autoMark=false}
  renderSim()
  const sim=$('sim').getBoundingClientRect()
  if(sim.top<52||sim.bottom>innerHeight+80) $('sim').scrollIntoView({block:'start',behavior:'instant'})
}
$('workspace').addEventListener('change',e=>{
  const cb=e.target
  if(!cb.matches('[data-row]'))return
  autoMark=false
  if(cb.checked)marks.add(+cb.dataset.row)
  else marks.delete(+cb.dataset.row)
  cb.closest('tr').classList.toggle('marked',cb.checked);updateSelection()
})
$('advance').onclick=()=>{
  if(isCheck()){
    if(!marks.size){applyFormula();return}
    if([...marks].some(i=>!repeated.includes(i))){
      $('notice').textContent='첫 신청이 선택됐습니다. 같은 ID 중 순번이 더 큰 행만 제외하세요.';return
    }
    if(marks.size<repeated.length){
      $('notice').textContent='아직 중복된 ID가 남아 있습니다. 회원 ID 열을 다시 확인하세요.';return
    }
  }
  if(mode==='ops'&&stage===ops.length-1)return go('app')
  if(mode==='app'&&stage===app.length-1)return go('ops')
  go(mode,stage+1)
}
$('back').onclick=()=>go(mode,Math.max(0,stage-1))
$('reset').onclick=()=>go(mode)
all('[data-mode]').forEach(b=>b.onclick=()=>go(b.dataset.mode))
renderSim()

let calcMode='people'
const goals={people:1000,budget:500}
function calc(){
  const people=calcMode==='people'
  const n=$('goal').valueAsNumber,g=$('gift').valueAsNumber
  const estimate=$('estimate')
  if(!Number.isInteger(n)||n<1||n>10000){
    estimate.textContent=people?'목표 인원을 1~10,000명으로 입력하세요.':'예산을 1~10,000만 원으로 입력하세요.'
    return
  }
  goals[calcMode]=n
  $('slider').value=n
  $('slider').setAttribute('aria-valuetext',n.toLocaleString('ko-KR')+$('unit').textContent)
  if(!Number.isInteger(g)||g<1||g>1000000){
    estimate.textContent='쿠폰 비용을 1~1,000,000원 사이의 정수로 입력하세요.'
    return
  }
  const seats=people?n:Math.floor(n*10000/g)
  const cost=seats*g
  const number=seats.toLocaleString('ko-KR')
  const headline=people?'필요 예산<b>'+money(cost)+'</b>':'최대 지급 인원<b>'+number+'명</b>'
  const detail=people?number+'명 × '+money(g):'쿠폰 구매비 '+money(cost)+' · 잔액 '+money(n*10000-cost)
  estimate.innerHTML='<div class="diff">'+headline+'</div><div class="row">'+detail+'</div>'
}
function setCalc(m){
  calcMode=m
  pressed('[data-calc]','calc',m)
  $('goal').value=goals[m]
  $('goalName').textContent=m==='people'?'목표 인원':'보유 예산'
  $('unit').textContent=m==='people'?'명':'만 원'
  calc()
}
$('slider').oninput=()=>{$('goal').value=$('slider').value;calc()}
for(const id of ['goal','gift'])$(id).oninput=calc
all('[data-calc]').forEach(b=>b.onclick=()=>setCalc(b.dataset.calc))
$('restore').onclick=()=>{goals.people=1000;goals.budget=500;$('gift').value=4000;setCalc('people')}
calc()

const deck=[
  ['story','프로젝트 배경','카페 판매자가 앱에서도 거래하려면?','회원 약 1,900만 명이 있는 카페에서 일부 판매자만 수기로 연동을 신청해 앱에 상품을 노출했습니다. 저는 신청 절차를 정리하고, 연동 뒤에도 상품을 계속 올릴 수 있도록 보상 기준을 설계했습니다.','2022년 3월 – 12월','중고나라 결제제휴사업팀 · 하윤택'],
  ['demo','수기 운영','신청 한 건이 명단에 오르기까지','구글폼으로 사업자번호와 사업자명, 가게명을 받았습니다. SQL로 회원 ID를 찾고 Google Sheets 수식으로 중복을 걸러 개발팀에 전달했습니다.','구글폼 · 시트 · SQL','개발에 앞서 연동 수요와 반복 업무 확인'],
  ['demo','신청 절차 개선','개발팀과 앱 직접 신청을 도입했습니다','판매자가 앱에서 직접 신청하면서 운영자가 일일이 ID를 추출하고 중복을 검수해 명단을 보내는 과정이 사라졌습니다.','앱에서 직접 신청','별도 신청서 접수와 수기 명단 전달 해소'],
  ['cost','회원 유입','카페에서 거래하던 회원에게 참여를 제안했습니다','기존 카페 회원이 앱에서도 거래할 수 있도록 연동에 참여한 회원에게 1인당 약 4,000원의 커피 쿠폰을 지급했습니다.','일 최대 900명 연동','참여가 가장 많았던 하루의 신규 연동 회원 수입니다.'],
  ['event','보상 정책','등록만 하면 받는 보상에 허점이 있었습니다','건당 500포인트를 지급해도 참여가 기대만큼 늘지 않았고 보상만 노린 등록이 생겼습니다. 신청자 중 이미지와 제목 조건을 지킨 판매자에게 등록 목표별로 보상했습니다.','100 · 300 · 600포인트','참여 신청자에게 목표별 차등 지급'],
  ['result','상품 공급','연동 회원이 하루에 올린 상품이 1만 건을 넘었습니다','연동 회원 전체의 일평균 상품 등록이 약 5,500건에서 10,400건으로 늘었습니다. 판매·구매 활성화 정책 운영 중에도 1만 건 이상을 유지했습니다.','약 89% 증가','고정 보상 기간과 목표 달성형 보상 기간 비교 · 연동 회원 수 변화 포함'],
  ['activity','회원 행동 분석','연동한 회원은 앱에서 얼마나 활동했을까요?','3개월간 연동 회원과 미연동 회원의 앱 접속, 상품 조회·등록, 페이 사용률 등을 비교했습니다. 신규와 기존 회원을 나눠서도 살펴봤습니다.','연동 회원의 주요 활동 지표 약 20% 높음','미연동 회원 대비 전체 비교 · 연동 자체의 효과로 단정할 수 없습니다.'],
  ['review','회고','크롤링 상품은 앱 채팅에서 거래가 끊겼습니다','카페와 앱을 양방향으로 연동한 상품은 채팅에 문제가 없었습니다. 카페에서 앱으로 크롤링한 상품은 판매자가 앱 채팅을 인지하지 못해 자동 댓글 도입 전 앱 거래가 0건이었습니다. 2023년 페이 프로젝트에서 이 문제를 해결했습니다.','앱 회원 1.6배 · 상품 등록 2배','2022년 앱 전체의 전년 대비 성장에 기여']
]
const slides=$('slides')
let deckOrder=[],index=0,quick=false,running=false,elapsed=0,clock=0,frame=0
const slideTime=10000
function progress(){
  $('elapsed').value=100*(index+(quick?Math.min(1,elapsed/slideTime):1))/deckOrder.length
}
function pause(){
  running=false;cancelAnimationFrame(frame);$('pause').textContent='계속 재생'
}
function showPage(){
  const [anchor,name,title,copy,fact,note]=deck[deckOrder[index]]
  $('counter').textContent=(quick?'60초 요약':'발표 모드')+'  ·  '+(index+1)+' / '+deckOrder.length
  $('topic').textContent=name
  $('headline').textContent=title
  $('explain').textContent=copy
  $('fact').innerHTML='<b>'+fact+'</b><span>'+note+'</span>'
  $('jump').href='#'+anchor
  $('jump').textContent=anchor==='demo'?'운영자 체험':'본문 보기'
  $('prev').disabled=index===0
  $('forward').textContent=index===deckOrder.length-1?'완료':'다음'
  $('slideBody').hidden=false;$('toc').hidden=true;$('list').setAttribute('aria-expanded','false')
  $('slideBody').scrollTop=0
  progress()
}
function tick(t){
  if(!running)return
  elapsed+=Math.max(0,t-clock);clock=t
  if(elapsed>=slideTime){
    if(index===deckOrder.length-1){progress();pause();slides.close();return}
    elapsed-=slideTime;index++;showPage()
  }
  progress();frame=requestAnimationFrame(tick)
}
function play(){
  if(!quick||running)return
  running=true;$('pause').textContent='일시정지';clock=performance.now();frame=requestAnimationFrame(tick)
}
function jump(n){
  if(n<0)return
  pause()
  if(n>=deckOrder.length){slides.close();return}
  index=n;elapsed=0;showPage()
}
function openDeck(isQuick){
  pause();quick=isQuick;index=elapsed=0
  deckOrder=quick?[0,1,2,4,5,6]:deck.map((_,i)=>i)
  $('pause').hidden=!quick;$('full').hidden=quick
  $('toc').replaceChildren()
  for(const [i,idx] of deckOrder.entries()){
    const b=document.createElement('button')
    b.textContent=(i+1)+'. '+deck[idx][2];b.onclick=()=>{jump(i);$('list').focus()}
    $('toc').appendChild(b)
  }
  showPage();slides.showModal();if(quick)play()
}
$('present').onclick=()=>openDeck(false)
$('brief').onclick=()=>openDeck(true)
$('list').onclick=()=>{
  pause()
  if(!$('toc').hidden){showPage();return}
  $('toc').hidden=false;$('slideBody').hidden=true;$('list').setAttribute('aria-expanded','true')
  all('#toc button').forEach((b,i)=>b.setAttribute('aria-current',String(i===index)))
  $('toc').children[index].focus()
}
$('forward').onclick=()=>jump(index+1)
$('prev').onclick=()=>jump(index-1)
$('pause').onclick=()=>{if(!$('toc').hidden)showPage();running?pause():play()}
$('close').onclick=()=>slides.close()
$('full').onclick=()=>{
  const full=slides.classList.toggle('expanded')
  $('full').textContent=full?'화면 축소':'전체 화면'
}
$('jump').onclick=()=>slides.close()
slides.onclose=()=>{pause();slides.classList.remove('expanded');$('full').textContent='전체 화면'}
slides.onkeydown=e=>{
  if(e.key==='Escape'&&!$('toc').hidden){e.preventDefault();showPage();$('list').focus();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(index+(e.key==='ArrowRight'?1:-1))}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&slides.open)pause()})
scrollProgress()

// Keep the section list accessible on small screens, including in landscape.
;(() => {
  const menu = document.getElementById('menu')
  const chapters = document.getElementById('chapters')
  const toggle = open => {
    chapters.classList.toggle('open',open)
    menu.setAttribute('aria-expanded',String(open))
    menu.textContent = open ? '닫기' : '목차'
  }
  menu.addEventListener('click',()=>toggle(!chapters.classList.contains('open')))
  document.addEventListener('click',event=>{
    if(chapters.classList.contains('open') && !menu.contains(event.target)) toggle(false)
  })
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && chapters.classList.contains('open')){
      toggle(false)
      menu.focus()
    }
  })
})()

;(() => {
  const chapters = document.getElementById('chapters')
  const control = document.getElementById('menu')
  control.addEventListener('click',()=>{
    if(chapters.classList.contains('open')) chapters.querySelector('a').focus({preventScroll:true})
  })
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('#projects')) document.getElementById('projects').open=false
    if(e.target!==control && !chapters.contains(e.target) && chapters.classList.contains('open')){
      chapters.classList.remove('open')
      control.setAttribute('aria-expanded','false')
      control.textContent='목차'
    }
  })
})()

// Keep shared links aligned while web fonts and interactive panels settle.
document.addEventListener('toggle',scrollProgress,true)

// Shared links may point to a closed section, a nested control or a heading.
;(() => {
  function reveal(hash) {
    if (!hash || hash === '#') return
    let node
    try { node = document.getElementById(decodeURIComponent(hash.slice(1))) } catch { return }
    if (!node?.closest('main')) return
    for (let parent = node; parent; parent = parent.parentElement) {
      if (parent.matches('details')) parent.open = true
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return
    const link = event.target.closest('a[href^="#"]')
    if (link) reveal(link.hash)
  })
  window.addEventListener('hashchange', () => reveal(location.hash))
  reveal(location.hash)
})()
if (location.hash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  const target = document.getElementById(location.hash.slice(1))
  if (target) {
    const pending = new AbortController()
    const root = document.documentElement
    root.classList.add('opening-anchor')
    function align() {
      if (!pending.signal.aborted) target.scrollIntoView({block:'start',behavior:'instant'})
    }
    const layout = new ResizeObserver(align)
    function finish() {
      pending.abort()
      layout.disconnect()
      root.classList.remove('opening-anchor')
    }
    for (const event of ['pointerdown','wheel','keydown','touchstart','hashchange']) {
      window.addEventListener(event,finish,{once:true,passive:true,signal:pending.signal})
    }
    layout.observe(document.body)
    window.addEventListener('load',async () => {
      await document.fonts.ready
      requestAnimationFrame(align)
      setTimeout(() => { align(); finish() },350)
    },{once:true,signal:pending.signal})
  }
}
