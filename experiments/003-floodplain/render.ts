import { GROVES, HEIGHT, SOURCE, WIDTH, type FloodplainSimulation, type Mode } from './simulation'

interface Cursor { x: number; y: number; inside: boolean; dragging: boolean }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const I = (x: number, y: number) => clamp(y, 0, HEIGHT - 1) * WIDTH + clamp(x, 0, WIDTH - 1)

export class FloodplainRenderer {
  private readonly earth = document.createElement('canvas')
  private readonly water = document.createElement('canvas')
  private readonly contours = document.createElement('canvas')
  private readonly groundPixels: ImageData
  private readonly waterPixels: ImageData
  private lastSculpt = -1
  private frame = 0
  readonly density = 3

  constructor() {
    for (const buffer of [this.earth, this.water, this.contours]) {
      buffer.width = WIDTH * this.density
      buffer.height = HEIGHT * this.density
    }
    const a = this.earth.getContext('2d')
    const b = this.water.getContext('2d')
    if (!a || !b) throw new Error('2D canvas unavailable')
    this.groundPixels = a.createImageData(this.earth.width, this.earth.height)
    this.waterPixels = b.createImageData(this.water.width, this.water.height)
  }

  private sample(grid: Float32Array, x: number, y: number): number {
    const ix = Math.floor(clamp(x, 0, WIDTH - 1))
    const iy = Math.floor(clamp(y, 0, HEIGHT - 1))
    const tx = clamp(x - ix, 0, 1); const ty = clamp(y - iy, 0, 1)
    const x1 = Math.min(ix + 1, WIDTH - 1); const y1 = Math.min(iy + 1, HEIGHT - 1)
    const a = lerp(grid[I(ix,iy)], grid[I(x1,iy)], tx)
    const b = lerp(grid[I(ix,y1)], grid[I(x1,y1)], tx)
    return lerp(a,b,ty)
  }

  private updateGround(sim: FloodplainSimulation): void {
    const { data } = this.groundPixels
    const { terrain, wet } = sim
    const size = WIDTH * this.density
    for (let py = 0; py < HEIGHT * this.density; py++) {
      const y = py / this.density
      for (let px = 0; px < size; px++) {
        const x = px / this.density
        const h = this.sample(terrain,x,y)
        const l = this.sample(terrain,x-1.6,y); const r = this.sample(terrain,x+1.6,y)
        const t = this.sample(terrain,x,y-1.6); const b = this.sample(terrain,x,y+1.6)
        const slope = clamp((l-r)*1.15 + (t-b)*1.45, -0.6, 0.6)
        const elevation = clamp((h-0.10)*1.52,0,1)
        const wetness = this.sample(wet,x,y)
        const noise = Math.sin(px*1.527+Math.cos(py*0.818))*2.5 + Math.sin((px+py)*.09)*2
        const dark = elevation*54 - slope*76 + wetness*21
        const o = (py*size+px)*4
        data[o] = clamp(220-dark+noise, 0, 255)
        data[o+1] = clamp(198-dark*0.91+noise*.77,0,255)
        data[o+2] = clamp(156-dark*0.77+noise*.62,0,255)
        data[o+3] = 255
      }
    }
    this.earth.getContext('2d')!.putImageData(this.groundPixels,0,0)
  }

  private updateWater(sim: FloodplainSimulation): void {
    const { data } = this.waterPixels
    const size = WIDTH * this.density
    for (let py=0;py<HEIGHT*this.density;py++) {
      const y=py/this.density
      for(let px=0;px<size;px++){
        const x=px/this.density
        const depth=this.sample(sim.water,x,y)
        const o=(py*size+px)*4
        if(depth<0.0035){data[o+3]=0;continue}
        const alpha=clamp((depth-0.0035)*940,0,0.91)
        const f=0.5+0.5*Math.sin((x*.26+y*.19-sim.time*3.5)+Math.sin(y*.18+x*.11)*1.3)
        const foam = clamp(depth*2.4,0,.7)
        data[o] = 25 + f*8 + foam*13
        data[o+1] = 99 + f*18 + foam*24
        data[o+2] = 107 + f*21 + foam*27
        data[o+3] = alpha*255
      }
    }
    this.water.getContext('2d')!.putImageData(this.waterPixels,0,0)
  }

  private updateContours(sim: FloodplainSimulation): void {
    const ctx=this.contours.getContext('2d')!
    const d=this.density
    ctx.clearRect(0,0,this.contours.width,this.contours.height)
    ctx.save();ctx.scale(d,d)
    const levels=[.12,.18,.24,.30,.36,.42,.48,.54,.60,.68,.78]
    for(const elevation of levels){
      ctx.beginPath()
      for(let y=0;y<HEIGHT-1;y++)for(let x=0;x<WIDTH-1;x++){
        const z=[sim.terrain[I(x,y)],sim.terrain[I(x+1,y)],sim.terrain[I(x+1,y+1)],sim.terrain[I(x,y+1)]]
        const crossings: [number,number][]=[]
        const pairs=[[0,1],[1,2],[2,3],[3,0]]
        const pts:[[number,number],[number,number],[number,number],[number,number]]=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]]
        for(const [a,b] of pairs){
          if ((z[a]>=elevation)===(z[b]>=elevation)) continue
          const q=clamp((elevation-z[a])/(z[b]-z[a]),0,1)
          crossings.push([lerp(pts[a][0],pts[b][0],q),lerp(pts[a][1],pts[b][1],q)])
        }
        if(crossings.length===2){ctx.moveTo(...crossings[0]);ctx.lineTo(...crossings[1])}
        else if(crossings.length===4){ctx.moveTo(...crossings[0]);ctx.lineTo(...crossings[1]);ctx.moveTo(...crossings[2]);ctx.lineTo(...crossings[3])}
      }
      ctx.strokeStyle='rgba(70,55,37,.22)';ctx.lineWidth=.16;ctx.stroke()
    }
    ctx.restore()
  }

  draw(ctx: CanvasRenderingContext2D, sim: FloodplainSimulation, cursor: Cursor, mode: Mode, brush: number): void {
    this.frame++
    if(sim.totalSculpt!==this.lastSculpt || this.frame%8===1){
      this.updateGround(sim)
      if(sim.totalSculpt!==this.lastSculpt){this.updateContours(sim);this.lastSculpt=sim.totalSculpt}
    }
    if(this.frame%2===0) this.updateWater(sim)
    const w=ctx.canvas.width,h=ctx.canvas.height
    ctx.clearRect(0,0,w,h)
    ctx.save();ctx.scale(w/WIDTH,h/HEIGHT)
    ctx.imageSmoothingEnabled=true
    ctx.drawImage(this.earth,0,0,WIDTH,HEIGHT)
    ctx.drawImage(this.contours,0,0,WIDTH,HEIGHT)
    ctx.drawImage(this.water,0,0,WIDTH,HEIGHT)

    // Thin grain field—physical surface, not a flat heatmap.
    ctx.fillStyle='rgba(63,57,39,.16)'
    for(let i=0;i<450;i++){
      const x=(i*53.137)%WIDTH; const y=(i*37.719)%HEIGHT
      const v=sim.waterAt(x,y)
      if(v>0.02)continue
      ctx.fillRect(x,y,.11,.11)
    }

    // Water obeys the simulation; streaks expose local velocity with no scripted route.
    this.drawCurrents(ctx,sim)
    this.drawSpring(ctx,sim)
    GROVES.forEach((p,i)=>this.drawGrove(ctx,p.x,p.y,sim.groves[i].growth,i,sim.time))

    if(cursor.inside){
      ctx.save()
      ctx.beginPath();ctx.arc(cursor.x,cursor.y,brush,0,Math.PI*2)
      ctx.fillStyle=mode==='carve'?'rgba(255,249,220,.115)':'rgba(32,82,67,.14)'
      ctx.fill()
      ctx.strokeStyle=mode==='carve'?'rgba(255,249,220,.9)':'rgba(22,79,63,.85)'
      ctx.lineWidth=.23;ctx.setLineDash([.8,.65]);ctx.stroke();ctx.setLineDash([])
      ctx.lineWidth=.17; ctx.beginPath();ctx.moveTo(cursor.x-1.1,cursor.y);ctx.lineTo(cursor.x+1.1,cursor.y)
      if(mode==='raise'){ctx.moveTo(cursor.x,cursor.y-1.1);ctx.lineTo(cursor.x,cursor.y+1.1)}
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
  }

  private drawCurrents(ctx:CanvasRenderingContext2D,sim:FloodplainSimulation):void{
    ctx.save();ctx.lineWidth=.13;ctx.lineCap='round'
    for(let y=3;y<HEIGHT-3;y+=3)for(let x=3;x<WIDTH-3;x+=3){
      const i=I(x,y);const depth=sim.water[i]
      if(depth<.012)continue
      const fx=(sim.flowX[i]-sim.flowX[I(x-1,y)])*.5
      const fy=(sim.flowY[i]-sim.flowY[I(x,y-1)])*.5
      const v=Math.hypot(fx,fy)
      if(v<.025)continue
      const angle=Math.atan2(fy,fx)
      const pulse=(Math.sin(sim.time*8+x*.8+y*.7)+1)/2
      ctx.strokeStyle=`rgba(203,246,227,${(0.10+Math.min(v/5,.24))*(.5+pulse*.5)})`
      ctx.beginPath();ctx.moveTo(x-Math.cos(angle)*.5,y-Math.sin(angle)*.5)
      ctx.lineTo(x+Math.cos(angle)*(.4+pulse*.7),y+Math.sin(angle)*(.4+pulse*.7))
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawSpring(ctx:CanvasRenderingContext2D,sim:FloodplainSimulation):void{
    const {x,y}=SOURCE
    ctx.save();ctx.translate(x,y)
    ctx.fillStyle='rgba(30,54,53,.42)';ctx.beginPath();ctx.ellipse(0,.25,5,3.4,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#394b40';ctx.beginPath();ctx.ellipse(0,0,4.4,2.9,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#5e6b58';ctx.beginPath();ctx.ellipse(0,-.2,3.5,2.1,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#68b7ad';ctx.beginPath();ctx.ellipse(0,-.2,2.8,1.5,0,0,Math.PI*2);ctx.fill()
    for(let j=0;j<2;j++){
      ctx.strokeStyle=`rgba(235,255,235,${.25-j*.1})`;ctx.lineWidth=.18
      ctx.beginPath();const rad=.8+((sim.time*4.2+j*2.7)%5)*.35
      ctx.ellipse(0,-.2,rad,rad*.58,0,0,Math.PI*2);ctx.stroke()
    }
    ctx.fillStyle='rgba(247,240,208,.78)';ctx.fillRect(-.4,-.2,.8,.25)
    ctx.restore()
  }

  private drawGrove(ctx:CanvasRenderingContext2D,x:number,y:number,growth:number,index:number,time:number):void{
    ctx.save();ctx.translate(x,y)
    ctx.beginPath();ctx.ellipse(0,1.0,5.9,4.2,0,0,Math.PI*2)
    ctx.fillStyle=growth>.15?`rgba(72,112,65,${.08+growth*.20})`:'rgba(106,75,48,.13)';ctx.fill()
    const leaves=[[0,0],[-2.6,-1.3],[2.5,-.7],[-.8,2.1],[2.4,2.5],[-3,1.9]]
    leaves.forEach(([lx,ly],j)=>{
      const stagger=clamp((growth - j*.07)*1.45,0,1)
      ctx.save();ctx.translate(lx,ly)
      ctx.strokeStyle=growth>.2?'#587c57':'#826f4e';ctx.lineWidth=.34
      ctx.beginPath();ctx.moveTo(0,1.3);ctx.lineTo(0,.12-stagger*.7);ctx.stroke()
      const width=.43+stagger*.6
      ctx.fillStyle=growth>.10?`rgb(${Math.round(109-stagger*55)},${Math.round(110+stagger*35)},${Math.round(74+stagger*5)})`:'#887953'
      ctx.beginPath();ctx.ellipse(-width*.6,-.2-stagger*.6,width,.56+stagger*.35,-.6,0,Math.PI*2);ctx.fill()
      ctx.beginPath();ctx.ellipse(width*.6,-.2-stagger*.5,width,.56+stagger*.35,.6,0,Math.PI*2);ctx.fill()
      if(stagger>.77){
        ctx.fillStyle=j%2===0?'#e9d89c':'#f4ede0'
        for(let p=0;p<5;p++){const a=p/5*Math.PI*2+time*.1;ctx.beginPath();ctx.ellipse(Math.cos(a)*.58,-1.1-stagger*.7+Math.sin(a)*.58,.34,.21,a,0,Math.PI*2);ctx.fill()}
        ctx.fillStyle='#c58e4b';ctx.beginPath();ctx.arc(0,-1.1-stagger*.7,.24,0,Math.PI*2);ctx.fill()
      }
      ctx.restore()
    })
    // Small inscribed tag on the tray, revealing how many micro-gardens remain.
    ctx.fillStyle='rgba(70,64,45,.72)';ctx.font='1.5px ui-monospace,monospace';ctx.textAlign='center'
    ctx.fillText(String(index+1).padStart(2,'0'),0,7.2)
    ctx.restore()
  }
}
