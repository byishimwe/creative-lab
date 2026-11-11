import { FloodplainSimulation, HEIGHT, WIDTH, type Mode } from './simulation'
import { FloodplainRenderer } from './render'

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b,n))

/** DOM shell deliberately keeps the real-time simulation outside reactive UI state. */
export function mountFloodplain(root: HTMLElement): () => void {
  root.innerHTML = `
  <main class="floodplain" aria-label="Floodplain interactive landscape">
    <div class="grain-overlay" aria-hidden="true"></div>
    <header class="masthead">
      <div class="wordmark">FLOODPLAIN<span class="wordmark-period">.</span></div>
      <div class="header-meta"><span class="live-pulse" aria-hidden="true"></span><span>AN INTERACTIVE LANDSCAPE</span></div>
      <button class="quiet-link" id="about-button" aria-expanded="false" type="button">THE IDEA <span>↗</span></button>
    </header>
    <section class="workspace" aria-label="Sculpting landscape">
      <div class="narrative">
        <p class="eyebrow">AN EXERCISE IN CONSEQUENCE</p>
        <h1>Water finds<br><em>a way.</em></h1>
        <p class="intro">A spring. A broken landscape.<br>Three gardens waiting for rain.<br>Change the earth, change the current.</p>
        <div class="instrument-panel">
          <div class="group-title"><span>01 / YOUR HAND</span><span class="line"></span></div>
          <p class="panel-instruction" id="active-instruction">Drag on the landscape to carve a riverbed.</p>
          <div class="mode-switch" role="group" aria-label="Sculpting tool">
            <button class="mode-button is-selected" type="button" data-tool="carve" aria-pressed="true"><span class="tool-glyph">−</span> CARVE <span class="keycap">D</span></button>
            <button class="mode-button" type="button" data-tool="raise" aria-pressed="false"><span class="tool-glyph">+</span> RAISE <span class="keycap">E</span></button>
          </div>
          <label class="brush-label" for="brush-size"><span>BRUSH SIZE</span><span id="brush-value">MEDIUM</span></label>
          <input type="range" id="brush-size" min="2" max="11" step="1" value="5" aria-label="Brush radius" />
          <p class="microcopy">Hold Shift to invert your tool.<br>Scroll over land to resize the brush.</p>
        </div>
        <div class="bottom-note"><span class="tiny-mark">✳</span><p>Nothing here is preordained.<br>Every channel changes the water.</p></div>
      </div>
      <div class="landscape-section">
        <div class="board-caption"><div><span class="caption-number">LANDSCAPE / 01</span><span class="caption-name">THE DRY VALLEY</span></div><div class="flow-indicator"><span class="flow-dot"></span> <span id="flow-status">THE SPRING IS FLOWING</span></div></div>
        <div class="map-frame">
          <div class="map-inner"><canvas id="terrain-canvas" aria-label="Interactive terrain: drag to carve or raise earth and divert flowing water" tabindex="0"></canvas></div>
          <div class="map-stamp" aria-hidden="true">N <span>↑</span></div>
        </div>
        <div class="board-footer"><span>EVERY CHANNEL CHANGES THE CURRENT.</span><span class="coordinates">WEST SPRING / EASTERN GROVES</span></div>
        <div class="transport">
          <div class="grove-progress"><span class="grove-count" id="grove-count">00<span class="of-three"> / 03</span></span><span class="grove-caption">GARDENS<br>AWAKENED</span></div>
          <div class="garden-list" id="garden-list"><div class="garden-row"><span>01</span><span>NORTHERN GROVE</span><span class="garden-state">DRY</span></div><div class="garden-row"><span>02</span><span>EASTERN GROVE</span><span class="garden-state">DRY</span></div><div class="garden-row"><span>03</span><span>SOUTHERN GROVE</span><span class="garden-state">DRY</span></div></div>
          <div class="transport-buttons"><button id="pause-button" type="button">Ⅱ &nbsp;PAUSE WATER</button><button id="water-button" type="button">↶ &nbsp;REPLAY WATER</button><button id="reset-button" type="button">✳ &nbsp;RESET LAND</button></div>
        </div>
      </div>
    </section>
    <div class="notification" id="notification" role="status" aria-live="polite"></div>
    <section class="about-sheet" id="about-sheet" hidden>
      <div class="about-content"><p class="eyebrow">WHY THIS EXISTS</p><h2>Every gesture has<br><em>a consequence.</em></h2><p>There is no correct shape to this landscape. A spring flows from the west; an old levee interrupts its journey. You can carve through it, build around it, or invent a completely different watershed. Watch the water move, pool, split, and find three thirsty groves.</p><p>The water is simulated cell by cell, using pressure from the water surface, gravity, and constrained volume transfers. Every grove grows only if water reaches its roots.</p><button id="close-about" type="button">BACK TO THE LANDSCAPE ↗</button></div>
    </section>
  </main>`

  const canvas = root.querySelector<HTMLCanvasElement>('#terrain-canvas')!
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas 2D is required')
  const sim = new FloodplainSimulation()
  const renderer = new FloodplainRenderer()
  const message = root.querySelector<HTMLElement>('#notification')!
  const modes = [...root.querySelectorAll<HTMLButtonElement>('[data-tool]')]
  const brushInput = root.querySelector<HTMLInputElement>('#brush-size')!
  const brushLabel = root.querySelector<HTMLElement>('#brush-value')!
  const instruction = root.querySelector<HTMLElement>('#active-instruction')!
  const progress = root.querySelector<HTMLElement>('#grove-count')!
  const list = root.querySelector<HTMLElement>('#garden-list')!
  const status = root.querySelector<HTMLElement>('#flow-status')!
  const pauseBtn = root.querySelector<HTMLButtonElement>('#pause-button')!
  const about = root.querySelector<HTMLElement>('#about-sheet')!
  const aboutBtn = root.querySelector<HTMLButtonElement>('#about-button')!
  const cursor = { x: 0, y: 0, inside: false, dragging: false }
  let mode: Mode = 'carve'
  let shiftDown = false
  let brush = 5
  let pointerId: number | null = null
  let previous: { x:number; y:number } | null = null
  let frame = 0
  let last = 0
  let accumulator = 0
  let previousProgress = 0
  let notifyTimeout = 0
  let resizeObserver: ResizeObserver | null = null
  const fixedDt = 1/50
  const simulationSpeed = 2.55
  const groves = ['NORTHERN GROVE','EASTERN GROVE','SOUTHERN GROVE']

  function setMode(next: Mode): void {
    mode = next
    modes.forEach(btn=>{const on=btn.dataset.tool===next;btn.classList.toggle('is-selected',on);btn.setAttribute('aria-pressed',String(on))})
    instruction.textContent = next==='carve'?'Drag on the landscape to carve a riverbed.':'Drag on the landscape to build ridges and banks.'
  }
  function effectiveMode(): Mode { return shiftDown ? mode==='carve'?'raise':'carve' : mode }
  function setBrush(n: number):void {
    brush=clamp(n,2,11);brushInput.value=String(brush)
    brushLabel.textContent=brush<4?'FINE':brush<7?'MEDIUM':'BROAD'
  }
  function notify(text: string):void {
    message.textContent=text; message.classList.add('show')
    window.clearTimeout(notifyTimeout)
    notifyTimeout=window.setTimeout(()=>message.classList.remove('show'),2800)
  }
  function resize():void {
    const rect=canvas.getBoundingClientRect()
    const dpr=Math.min(window.devicePixelRatio||1,2)
    const w=Math.max(1,Math.round(rect.width*dpr));const h=Math.max(1,Math.round(rect.height*dpr))
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  function point(event: PointerEvent):{x:number;y:number}{
    const rect=canvas.getBoundingClientRect()
    return {x:clamp((event.clientX-rect.left)/rect.width*WIDTH,0,WIDTH-1),y:clamp((event.clientY-rect.top)/rect.height*HEIGHT,0,HEIGHT-1)}
  }
  function stroke(target:{x:number;y:number}):void{
    if(!previous){sim.sculpt(target.x,target.y,effectiveMode(),brush,.19);previous=target;return}
    const distance=Math.hypot(target.x-previous.x,target.y-previous.y)
    // Continuous strokes prevent gaps when pointers move rapidly.
    const spacing=Math.max(1.1,brush*.21)
    const count=Math.max(1,Math.ceil(distance/spacing))
    for(let n=1;n<=count;n++){
      const t=n/count
      sim.sculpt(previous.x+(target.x-previous.x)*t,previous.y+(target.y-previous.y)*t,effectiveMode(),brush,.12)
    }
    previous=target
  }
  function pointerDown(event:PointerEvent):void{
    if(event.button!==0 && event.pointerType==='mouse')return
    if(pointerId!==null)return
    pointerId=event.pointerId;canvas.setPointerCapture(event.pointerId)
    cursor.dragging=true;cursor.inside=true
    const p=point(event);cursor.x=p.x;cursor.y=p.y
    previous=null;stroke(p)
    event.preventDefault()
  }
  function pointerMove(event:PointerEvent):void{
    const p=point(event)
    cursor.x=p.x;cursor.y=p.y;cursor.inside=true
    if(cursor.dragging && pointerId===event.pointerId)stroke(p)
  }
  function pointerUp(event:PointerEvent):void{
    if(pointerId!==event.pointerId)return
    cursor.dragging=false;previous=null;pointerId=null
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId)
  }
  function keyDown(event:KeyboardEvent):void{
    if(event.key==='Shift'){shiftDown=true;return}
    if(['INPUT','TEXTAREA','SELECT'].includes((event.target as HTMLElement)?.tagName||''))return
    if(event.ctrlKey||event.metaKey||event.altKey)return
    const k=event.key.toLowerCase()
    if(k==='d')setMode('carve')
    else if(k==='e')setMode('raise')
    else if(k==='r'){sim.resetLand();notify('The landscape begins again.')}
    else if(event.code==='Space'){event.preventDefault();togglePause()}
    else if(k==='[')setBrush(brush-1)
    else if(k===']')setBrush(brush+1)
  }
  function togglePause():void{
    sim.isRunning=!sim.isRunning
    pauseBtn.textContent=sim.isRunning?'Ⅱ  PAUSE WATER':'▶  RESUME WATER'
    status.textContent=sim.isRunning?'THE SPRING IS FLOWING':'WATER PAUSED'
  }
  function refreshProgress():void{
    const total=sim.restoredGroves
    progress.innerHTML=String(total).padStart(2,'0')+'<span class="of-three"> / 03</span>'
    list.innerHTML=groves.map((name,i)=>{
      const g=sim.groves[i]
      const state=g.active?'ALIVE':g.growth>.12?'AWAKENING':'DRY'
      return `<div class="garden-row ${g.active?'is-alive':''}"><span>${String(i+1).padStart(2,'0')}</span><span>${name}</span><span class="garden-state">${state}</span></div>`
    }).join('')
    if(total>previousProgress){
      if(total===3) notify('All three groves are alive. The valley is yours.')
      else notify(`Another grove has come to life.`)
    }
    previousProgress=total
  }
  // One animation loop. The render layer reads simulation state but never drives it.
  function animate(now:number):void{
    const dt=last?Math.min(.055,(now-last)/1000):0
    last=now
    if(sim.isRunning){
      accumulator=Math.min(.12,accumulator+dt*simulationSpeed)
      let steps=0
      while(accumulator>=fixedDt && steps<7){sim.step(fixedDt);accumulator-=fixedDt;steps++}
    } else accumulator=0
    renderer.draw(ctx!,sim,cursor,effectiveMode(),brush)
    frame++
    if(frame%12===0)refreshProgress()
    raf=window.requestAnimationFrame(animate)
  }
  let raf=0
  const onKeyUp=(event:KeyboardEvent)=>{if(event.key==='Shift')shiftDown=false}
  const onLeave=()=>{if(!cursor.dragging)cursor.inside=false}
  const onWheel=(event:WheelEvent)=>{event.preventDefault();setBrush(brush+(event.deltaY>0?1:-1))}
  const onVisibility=()=>{last=0;accumulator=0}
  canvas.addEventListener('pointerdown',pointerDown)
  canvas.addEventListener('pointermove',pointerMove)
  canvas.addEventListener('pointerup',pointerUp)
  canvas.addEventListener('pointercancel',pointerUp)
  canvas.addEventListener('pointerleave',onLeave)
  canvas.addEventListener('wheel',onWheel,{passive:false})
  window.addEventListener('keydown',keyDown)
  window.addEventListener('keyup',onKeyUp)
  document.addEventListener('visibilitychange',onVisibility)
  modes.forEach(btn=>btn.addEventListener('click',()=>setMode(btn.dataset.tool as Mode)))
  brushInput.addEventListener('input',()=>setBrush(Number(brushInput.value)))
  pauseBtn.addEventListener('click',togglePause)
  root.querySelector('#water-button')!.addEventListener('click',()=>{sim.restartWater();previousProgress=0;accumulator=0;refreshProgress();notify('The spring begins again. Your terrain remains.')})
  root.querySelector('#reset-button')!.addEventListener('click',()=>{sim.resetLand();previousProgress=0;accumulator=0;refreshProgress();notify('The land returns to its original shape.')})
  const toggleAbout=(open:boolean)=>{about.hidden=!open;aboutBtn.setAttribute('aria-expanded',String(open))}
  aboutBtn.addEventListener('click',()=>toggleAbout(about.hidden))
  root.querySelector('#close-about')!.addEventListener('click',()=>toggleAbout(false))
  const onEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')toggleAbout(false)}
  window.addEventListener('keydown',onEscape)
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas)
  resize();refreshProgress();raf=window.requestAnimationFrame(animate)
  return ()=>{
    window.cancelAnimationFrame(raf);window.clearTimeout(notifyTimeout)
    resizeObserver?.disconnect()
    window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',onKeyUp);window.removeEventListener('keydown',onEscape)
    document.removeEventListener('visibilitychange',onVisibility)
    root.innerHTML=''
  }
}
