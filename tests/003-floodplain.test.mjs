import test from 'node:test'
import assert from 'node:assert/strict'
import { FloodplainSimulation, WIDTH, HEIGHT, GROVES } from '../experiments/003-floodplain/simulation.ts'

function carvePath(sim, points) {
  for (let p = 0; p < points.length - 1; p++) {
    const [ax, ay] = points[p]
    const [bx, by] = points[p+1]
    const distance = Math.hypot(bx-ax,by-ay)
    for (let i=0; i<=distance; i+=1.2) {
      const t=i/distance
      sim.sculpt(ax+(bx-ax)*t,ay+(by-ay)*t,'carve',5,0.12)
    }
  }
}
function simulate(sim, seconds) { for(let i=0;i<seconds*50;i++)sim.step(1/50) }

test('the untouched levee holds back water from every grove', () => {
  const sim = new FloodplainSimulation()
  simulate(sim,50)
  assert.equal(sim.restoredGroves,0)
  assert.ok(sim.waterAt(24,45)>.02,'the spring must actually feed a pool')
})
test('a carved central channel sends water to the eastern grove', () => {
  const sim = new FloodplainSimulation()
  carvePath(sim,[[22,45],[136,45]])
  simulate(sim,25)
  assert.equal(sim.groves[1].active,true)
  assert.equal(sim.groves[0].active,false)
  assert.equal(sim.groves[2].active,false)
})
test('multiple independently authored channels can revive all three groves', () => {
  const sim = new FloodplainSimulation()
  carvePath(sim,[[18,45],[74,45],[90,45],[129,45]])
  carvePath(sim,[[84,45],[100,34],[124,19]])
  carvePath(sim,[[84,45],[102,57],[122,72]])
  simulate(sim,34)
  assert.equal(sim.restoredGroves,3)
  assert.equal(sim.isComplete,true)
})
test('the water mass is conserved across simulation and sculpting, accounting for east spillway', () => {
  const sim = new FloodplainSimulation()
  carvePath(sim,[[22,45],[136,45]])
  for(let step=0;step<1400;step++){
    if(step%43===0){const x=25+(step/43)%85;sim.sculpt(x,46,'raise',5,.09)}
    sim.step(.02)
  }
  const err=Math.abs(sim.waterTotal+sim.totalDrained-sim.totalIntroduced)
  assert.ok(err<.006,`mass drift ${err}`)
  assert.ok(sim.water.every(Number.isFinite))
  assert.ok(sim.water.every(n=>n>=0))
  assert.ok(sim.terrain.every(Number.isFinite))
})
test('terrain sculpting changes elevation directly, protects source, and clamps elevations', () => {
  const sim = new FloodplainSimulation()
  const original=sim.heightAt(73,45)
  sim.sculpt(73,45,'carve',5,.22)
  assert.ok(sim.heightAt(73,45)<original)
  sim.sculpt(73,45,'raise',5,.32)
  assert.ok(sim.heightAt(73,45)>original)
  const springHeight=sim.heightAt(15,45)
  for(let i=0;i<40;i++)sim.sculpt(15,45,'carve',5,5)
  assert.equal(sim.heightAt(15,45),springHeight)
  for(let i=0;i<70;i++)sim.sculpt(73,45,'carve',5,5)
  assert.ok(sim.heightAt(73,45)>=-.180001)
})
test('replay preserves land changes; reset restores land and all grove states', () => {
  const sim = new FloodplainSimulation()
  const before=sim.heightAt(73,45)
  sim.sculpt(73,45,'carve')
  simulate(sim,8)
  const edited=sim.heightAt(73,45)
  assert.notEqual(edited,before)
  assert.ok(sim.waterTotal>0)
  sim.restartWater()
  assert.equal(sim.heightAt(73,45),edited)
  assert.equal(sim.waterTotal,0)
  assert.equal(sim.restoredGroves,0)
  sim.resetLand()
  assert.equal(sim.heightAt(73,45),before)
  assert.equal(sim.waterTotal,0)
})
test('all groves fit within hydrology grid bounds', () => {
  assert.equal(WIDTH,144)
  assert.equal(HEIGHT,88)
  assert.equal(GROVES.length,3)
  for(const {x,y} of GROVES){assert.ok(x>6 && x<WIDTH-6);assert.ok(y>6&&y<HEIGHT-6)}
})
