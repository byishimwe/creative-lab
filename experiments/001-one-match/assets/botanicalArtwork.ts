import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from 'three'
import { ARTWORK_UNITS, STUDIES } from '../interaction/stageLayout'

const SIZE = 1280
type Pen = CanvasRenderingContext2D

function generator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function etch(pen: Pen, path: string, weight = 2, ink = 1) {
  pen.lineWidth = weight
  pen.globalAlpha = ink
  pen.stroke(new Path2D(path))
}

function roots(pen: Pen) {
  const random = generator(71)
  const [x, y] = STUDIES.root.pixel
  pen.translate(x, y)
  etch(pen, 'M 74 -252 C 66 -207 4 -173 -7 -121 C -19 -63 32 -29 12 18 C -15 82 -117 104 -94 220 C -109 135 -34 94 -13 31 C 6 -24 -48 -63 -37 -119 C -22 -194 52 -213 68 -255', 3.6)
  etch(pen, 'M 68 -235 C 29 -186 -21 -175 -24 -113 C -22 -53 21 -23 3 23 C -12 62 -66 87 -73 114', 1.9, 0.65)
  etch(pen, 'M 51 -199 C 28 -158 6 -152 0 -111 C -3 -83 15 -58 20 -41', 1.7, 0.6)

  const forks = [
    [-16, -147, -2.66, 140], [-32, -119, 2.85, 175], [-27, -95, 2.6, 164],
    [-13, -67, 0.28, 158], [2, -33, 0.5, 193], [6, -7, 0.87, 182],
    [5, 15, 0.94, 163], [-16, 38, 0.88, 130], [-29, 53, 2.54, 181],
    [-59, 87, 2.4, 155], [-82, 126, 1.4, 109], [-93, 162, 2.08, 78],
  ]

  function branch(bx: number, by: number, angle: number, length: number, depth: number) {
    const dx = Math.cos(angle) * length
    const dy = Math.sin(angle) * length
    const bend = (random() - 0.5) * length * 0.95
    const ex = bx + dx
    const ey = by + dy
    const cx = bx + dx * 0.49 + bend
    const cy = by + dy * 0.29 - Math.abs(bend) * 0.31
    etch(pen, `M ${bx} ${by} Q ${cx} ${cy} ${ex} ${ey}`, 0.7 + depth * 1.12, 0.45 + depth * 0.16)
    if (depth === 3) etch(pen, `M ${bx + 7} ${by - 2} Q ${cx + 9} ${cy - 4} ${ex} ${ey}`, 1.1, 0.58)
    if (depth < 1) return
    for (const t of [0.29, 0.49, 0.71, 0.86]) {
      const s = 1 - t
      const px = s * s * bx + 2 * s * t * cx + t * t * ex
      const py = s * s * by + 2 * s * t * cy + t * t * ey
      branch(px, py, angle + (random() - 0.35) * 2.15, length * (0.2 + random() * 0.36), depth - 1)
    }
  }

  for (const [bx, by, angle, length] of forks) branch(bx, by, angle, length, 3)
  for (let i = 0; i < 34; i++) {
    const yy = -151 + i * 5.7
    const xx = -33 + Math.sin(i * 0.14) * -8 + i * 0.94
    etch(pen, `M ${xx} ${yy} q 7 4 ${9 + random() * 13} ${10 + random() * 7}`, 1, 0.55)
  }
}

function leaves(pen: Pen) {
  const random = generator(416)
  const [x, y] = STUDIES.leaf.pixel
  pen.translate(x, y)
  etch(pen, 'M 129 289 C 96 188 -40 89 -31 -18 C -23 -103 16 -163 36 -244', 4.4)
  etch(pen, 'M 137 287 C 107 190 -33 87 -25 -17 C -20 -84 17 -160 37 -245', 2.1, 0.66)

  const blades = [
    [36, -244, -1.39, 168, 32], [13, -171, -2.23, 210, 45], [10, -148, -0.66, 225, 52],
    [-21, -97, -2.83, 252, 52], [-27, -58, -0.43, 282, 61], [-27, 11, 2.97, 265, 57],
    [-11, 75, -0.31, 258, 50], [23, 135, 2.72, 208, 42], [82, 205, -0.11, 194, 36],
  ]

  for (const [bx, by, angle, length, width] of blades) {
    pen.save()
    pen.translate(bx, by)
    pen.rotate(angle)
    const bow = (random() - 0.46) * 34
    const spine = (t: number) => Math.sin(t * Math.PI) * bow
    const edge = (t: number) => Math.pow(Math.sin(t * Math.PI), 0.89) * width * (1.28 - t * 0.59)
    const outline = new Path2D()
    outline.moveTo(0, 0)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 56; i++) {
        const t = (side === -1 ? i : 56 - i) / 56
        const serration = i % 2 === 0 ? 1 : 0.89
        outline.lineTo(t * length, spine(t) + side * edge(t) * serration * (side === -1 ? 1.02 : 0.84))
      }
    }
    outline.closePath()
    pen.globalAlpha = 0.08
    pen.fill(outline)
    pen.globalAlpha = 0.94
    pen.lineWidth = 2.35
    pen.stroke(outline)
    etch(pen, `M 0 0 Q ${length * 0.52} ${bow * 1.9} ${length} 0`, 2.6, 0.93)

    pen.save()
    pen.clip(outline)
    for (let i = 0; i < 31; i++) {
      const t = 0.068 + i * 0.026
      const tx = t * length
      const ty = spine(t)
      for (const side of [-1, 1]) {
        const to = t + (side > 0 ? 0.145 : 0.155)
        const ey = spine(to) + side * edge(to) * (side > 0 ? 0.81 : 0.98)
        etch(pen, `M ${tx} ${ty} Q ${tx + length * 0.052} ${ty + (ey - ty) * 0.61} ${to * length} ${ey}`,
          i % 3 === 0 ? 1.42 : 0.88, i % 3 === 0 ? 0.68 : 0.28 + random() * 0.25)
        if (i % 2 === 0) {
          const mx = tx + length * 0.082
          const my = ty + (ey - ty) * 0.69
          etch(pen, `M ${mx} ${my} q ${length * 0.026} ${side * -4} ${length * 0.08} ${side * 8}`, 0.75, 0.36)
        }
      }
    }
    pen.restore()
    pen.restore()
  }
}

function bloom(pen: Pen) {
  const random = generator(302)
  const [x, y] = STUDIES.bloom.pixel
  pen.translate(x, y)
  etch(pen, 'M -116 351 C -72 260 -72 189 -57 128 C -50 84 -18 41 0 12 M -104 352 C -64 260 -63 189 -49 128 C -39 86 -16 54 9 14', 3.05)
  etch(pen, 'M -57 147 Q -34 81 31 50 Q -17 51 -54 120 M -51 121 Q -86 78 -91 38 Q -55 52 -28 65', 2.6, 0.83)

  etch(pen, 'M -81 258 C -127 236 -157 199 -169 149 C -198 141 -222 112 -215 77 Q -170 87 -157 139 C -143 195 -110 223 -78 250 M -212 84 Q -187 114 -168 145 M -214 103 Q -186 116 -176 138', 2.9, .83)

  // Taller petals turn away from the viewer, with shorter folds in front.
  const petals = [
    [-1.65, 207, 57, -53], [-1.1, 284, 67, -38], [-0.67, 312, 72, -6],
    [-0.26, 289, 68, 13], [0.20, 274, 60, 39], [0.58, 243, 58, 42],
    [0.97, 236, 49, 38], [1.38, 211, 57, 46], [1.84, 151, 50, 22],
    [-2.07, 160, 42, -42], [2.44, 129, 36, 29],
  ]

  for (const [angle, length, width, curl] of petals) {
    pen.save()
    pen.rotate(angle)
    const shape = new Path2D(`M 0 20 C ${-width * 0.51} ${-length * 0.18} ${-width * 1.46} ${-length * 0.55} ${curl - width * 0.45} ${-length * 0.9} Q ${curl + width * 0.07} ${-length * 1.09} ${curl + width * 0.39} ${-length * 0.95} C ${width * 1.18} ${-length * 0.71} ${width * 0.92} ${-length * 0.22} 0 20 Z`)
    pen.globalCompositeOperation = 'destination-out'
    pen.globalAlpha = 0.87
    pen.fill(shape)
    pen.globalCompositeOperation = 'source-over'
    pen.globalAlpha = 0.15
    pen.fill(shape)
    pen.lineWidth = 2.35
    pen.globalAlpha = 0.94
    pen.stroke(shape)
    pen.save()
    pen.clip(shape)
    for (let i = -10; i <= 10; i++) {
      const spread = i / 10
      const tip = length * (0.84 + random() * 0.155)
      etch(pen, `M ${spread * 12} 24 C ${spread * width * 0.51} ${-length * 0.22} ${curl * 0.42 + spread * width * 1.25} ${-length * 0.69} ${curl + spread * width * 0.4} ${-tip}`,
        i % 5 === 0 ? 1.7 : 0.88, i % 5 === 0 ? 0.71 : 0.34 + random() * 0.26)
    }
    for (let i = 0; i < 17; i++) {
      const t = i / 17
      etch(pen, `M ${width * (0.31 + t * 0.81)} ${-length * (0.19 + t * 0.67)} l ${-14 - random() * 22} 12`, 1, 0.4)
    }
    pen.restore()
    pen.restore()
  }

  for (let i = 0; i < 41; i++) {
    const angle = i * 2.39996
    const r = 12 + Math.sqrt(i / 41) * 71
    const bx = Math.cos(angle) * r
    const by = Math.sin(angle) * r * 0.48 - 22
    etch(pen, `M ${bx * 0.13} 10 Q ${bx * 0.85} ${by * 0.41} ${bx} ${by}`, 1.5, 0.87)
    pen.globalAlpha = 0.95
    pen.beginPath()
    pen.ellipse(bx, by, 3.8, 2.6, angle, 0, Math.PI * 2)
    pen.fill()
  }
}

function connections(pen: Pen) {
  etch(pen, 'M 648 1197 C 736 1166 848 1215 932 1136 C 963 1107 976 1091 979 1069 M 654 1200 C 748 1177 849 1223 938 1140 C 970 1111 983 1094 987 1065', 3.5)
  etch(pen, 'M 822 1182 C 966 1182 1061 1272 1181 1236 C 1318 1195 1367 1153 1404 1091 M 825 1189 C 971 1192 1065 1280 1185 1242 C 1320 1199 1373 1157 1417 1089', 3.4)
  etch(pen, 'M 1198 1232 C 1166 1190 1152 1151 1190 1104 C 1205 1161 1231 1202 1198 1232 M 1198 1232 Q 1186 1181 1190 1108 M 1327 1169 C 1356 1168 1386 1166 1427 1119 C 1385 1111 1345 1136 1327 1169 M 1327 1169 Q 1373 1131 1418 1122', 2.6, 0.86)
  etch(pen, 'M 885 1190 C 913 1235 966 1267 1001 1255 C 979 1206 921 1183 885 1190 M 892 1192 Q 958 1218 993 1250', 2.7, 0.83)
}

function printing(pen: Pen) {
  const random = generator(135)
  const vellum = pen.createRadialGradient(760, 780, 100, 990, 950, 1450)
  vellum.addColorStop(0, '#f1ddbd')
  vellum.addColorStop(.71, '#dfc8a1')
  vellum.addColorStop(1, '#ad885f')
  pen.fillStyle = vellum
  pen.fillRect(0, 0, ARTWORK_UNITS, ARTWORK_UNITS)

  const gutter = pen.createLinearGradient(0, 0, 180, 0)
  gutter.addColorStop(0, '#4a322c9b')
  gutter.addColorStop(.34, '#8c5d434b')
  gutter.addColorStop(1, '#795c3a00')
  pen.fillStyle = gutter
  pen.fillRect(0, 0, 190, ARTWORK_UNITS)

  for (let i = 0; i < 25000; i++) {
    pen.fillStyle = i % 3 === 0 ? '#483424' : '#fff1cc'
    pen.globalAlpha = 0.03 + random() * 0.13
    pen.fillRect(random() * ARTWORK_UNITS, random() * ARTWORK_UNITS, 1 + random() * 9, 1 + random() * 2.4)
  }
  for (let i = 0; i < 66; i++) {
    const x = random() * ARTWORK_UNITS
    const y = random() * ARTWORK_UNITS
    pen.beginPath()
    pen.ellipse(x, y, 1 + random() * 3, 1 + random() * 3, .25, 0, Math.PI * 2)
    pen.fillStyle = '#735039'
    pen.globalAlpha = .22 + random() * .22
    pen.fill()
  }

  pen.fillStyle = '#39261d'
  pen.strokeStyle = '#604631'
  pen.globalAlpha = .94
  pen.font = 'italic 104px Georgia, serif'
  pen.fillText('The Night Garden', 223, 206)
  pen.globalAlpha = .73
  pen.font = 'italic 43px Georgia, serif'
  pen.fillText('Drawn in the last light.', 231, 277)
  etch(pen, 'M 226 221 Q 596 230 1058 214', 3.2, .44)

  pen.globalAlpha = .83
  pen.font = 'italic 54px Georgia, serif'
  pen.fillText('Leaves', 162, 482)
  pen.fillText('Flowers', 1617, 449)
  pen.fillText('Roots', 174, 1603)
  etch(pen, 'M 162 507 Q 282 514 382 502 l 88 68 M 1618 471 q 86 13 177 5 M 176 1624 q 70 12 136 6 l 65 -73', 2.35, .53)

  pen.save()
  pen.translate(1441, 1560)
  pen.rotate(-.064)
  pen.font = 'italic 41px Georgia, serif'
  pen.globalAlpha = .75
  pen.fillText('Opens after dusk.', -78, 36)
  pen.font = 'italic 34px Georgia, serif'
  pen.fillText('Look again tomorrow.', -70, 99)
  etch(pen, 'M -75 114 Q 110 126 288 111', 2, .42)
  pen.restore()

  etch(pen, 'M 221 1847 Q 285 1840 340 1853 M 221 1864 Q 261 1859 306 1865', 2.6, .36)
}

export function generateBotanicalPlate() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  const scale = SIZE / ARTWORK_UNITS
  const layers = new Uint8Array(SIZE * SIZE * 4)

  // Each study is drawn once. The same ink coverage drives the live light,
  // the persistent copper trace, and the final print.
  for (const [channel, draw] of [roots, leaves, bloom, connections].entries()) {
    pen.clearRect(0, 0, SIZE, SIZE)
    pen.save()
    pen.scale(scale, scale)
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    pen.strokeStyle = pen.fillStyle = '#fff'
    draw(pen)
    pen.restore()

    const pixels = pen.getImageData(0, 0, SIZE, SIZE).data
    for (let i = 0; i < pixels.length; i += 4) layers[i + channel] = pixels[i + 3]
  }

  const paper = document.createElement('canvas')
  paper.width = paper.height = SIZE
  const paperPen = paper.getContext('2d')!
  paperPen.scale(scale, scale)
  printing(paperPen)

  const engraving = new DataTexture(layers, SIZE, SIZE, RGBAFormat)
  engraving.flipY = true
  engraving.generateMipmaps = true
  engraving.minFilter = LinearMipmapLinearFilter
  engraving.magFilter = LinearFilter
  engraving.needsUpdate = true
  return { paper: new CanvasTexture(paper), engraving }
}
