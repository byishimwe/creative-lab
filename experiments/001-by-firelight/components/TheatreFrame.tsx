import { useEffect, useState } from 'react'
import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { THEATRE } from '../interaction/stageLayout'

const { width, height, lip, front } = THEATRE
const outerWidth = width + lip * 2
const outerHeight = height + lip * 2

function walnut() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 128
  const pen = canvas.getContext('2d')!
  const base = pen.createLinearGradient(0, 0, 0, 128)
  base.addColorStop(0, '#42271a')
  base.addColorStop(.17, '#674125')
  base.addColorStop(.57, '#382218')
  base.addColorStop(1, '#26160f')
  pen.fillStyle = base
  pen.fillRect(0,0,768,128)
  let seed = 42
  const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < 630; i++) {
    const x = rng()*780-20
    const y = rng()*128
    const span = 12 + rng()*395
    pen.strokeStyle = i%3 ? 'rgba(24,11,7,.24)' : 'rgba(166,99,53,.26)'
    pen.lineWidth = .2 + rng()*1.8
    pen.beginPath()
    pen.moveTo(x,y)
    pen.bezierCurveTo(x+span*.29, y+3*rng(), x+span*.69,y-3*rng(), x+span,y+(rng()-.5)*3.6)
    pen.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export default function TheatreFrame() {
  const [parts] = useState(() => {
    const wood = walnut()
    return {
      wood,
      casework: new MeshStandardMaterial({ map: wood, color: '#d4ad8b', roughness: .81, bumpMap: wood, bumpScale: .009, emissive: '#331809', emissiveIntensity: .33 }),
      bevel: new MeshStandardMaterial({ map: wood, color: '#f5c89b', roughness: .68, bumpMap: wood, bumpScale: .006, emissive: '#542b16', emissiveIntensity: .28 }),
      trim: new MeshStandardMaterial({ color: '#78502f', emissive: '#442511', emissiveIntensity: .4, roughness: .84 }),
      liner: new MeshStandardMaterial({ color: '#291910', roughness: .98 }),
      horizontal: new RoundedBoxGeometry(outerWidth, lip, .11, 2, .027),
      vertical: new RoundedBoxGeometry(height + .023, lip, .11, 2, .024),
      box: new RoundedBoxGeometry(outerWidth + .018, outerHeight + .018, .093, 2, .035),
    }
  })

  useEffect(() => () => {
    Object.values(parts).forEach(part => part.dispose())
  }, [parts])

  return (
    <>
      <mesh geometry={parts.box} material={parts.casework} position={[0,0,.029]} castShadow receiveShadow />
      {[-1,1].map(side => (
        <group key={side}>
          <mesh position={[0, side*(height+lip)/2, .284]} material={parts.casework} castShadow receiveShadow>
            <boxGeometry args={[outerWidth, lip-.012, .49]} />
          </mesh>
          <mesh position={[side*(width+lip)/2, 0, .284]} material={parts.casework} castShadow receiveShadow>
            <boxGeometry args={[lip-.012, height+.02, .49]} />
          </mesh>
          <mesh position={[0, side*(height/2+.008), .432]} material={parts.liner}>
            <boxGeometry args={[width,.042,.19]} />
          </mesh>
          <mesh position={[side*(width/2+.008),0,.432]} material={parts.liner}>
            <boxGeometry args={[.042,height,.19]} />
          </mesh>
          <mesh geometry={parts.horizontal} material={parts.bevel} position={[0, side*(height+lip)/2,front-.04]} receiveShadow />
          <mesh geometry={parts.vertical} material={parts.bevel} position={[side*(width+lip)/2,0,front-.04]} rotation-z={Math.PI/2} receiveShadow />
          <mesh position={[0,side*(height/2+.027),front-.024]} material={parts.trim}>
            <boxGeometry args={[width+.055,.021,.039]} />
          </mesh>
          <mesh position={[side*(width/2+.025),0,front-.024]} material={parts.trim}>
            <boxGeometry args={[.019,height+.045,.039]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0,-outerHeight/2-.001,.22]} material={parts.trim}>
        <boxGeometry args={[outerWidth-.052,.015,.032]} />
      </mesh>
      <mesh position={[0,-outerHeight/2-.003,.083]} material={parts.casework}>
        <boxGeometry args={[outerWidth-.036,.048,.055]} />
      </mesh>
      <group position={[0,-outerHeight/2-.005,.436]} rotation-x={.44}>
        <mesh>
          <boxGeometry args={[.30,.079,.045]} />
          <meshStandardMaterial color="#795031" metalness={.55} roughness={.48} emissive="#382216" emissiveIntensity={.48} />
        </mesh>
        <mesh position={[0,-.016,.032]}>
          <torusGeometry args={[.055,.016,8,22]} />
          <meshStandardMaterial color="#997048" metalness={.55} roughness={.46} emissive="#422c19" emissiveIntensity={.42} />
        </mesh>
        {[-1,1].map(side => (
          <mesh key={side} position={[side*.119,.004,.023]}>
            <sphereGeometry args={[.012,9,6]} />
            <meshStandardMaterial color="#9f7853" metalness={.42} roughness={.55} />
          </mesh>
        ))}
      </group>
    </>
  )
}
