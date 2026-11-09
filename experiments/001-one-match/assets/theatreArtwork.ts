import { CanvasTexture } from 'three'
import { ARTWORK, DEPTH } from '../interaction/stageLayout'
import { createDiscoveryField } from '../interaction/discoveryField'

type Pen = CanvasRenderingContext2D
type Paint = string | CanvasGradient

function seeded(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

function fill(p: Pen, path: string, color: Paint) {
  p.fillStyle = color
  p.fill(new Path2D(path), 'evenodd')
}

function stroke(p: Pen, path: string, color: Paint, width = 1.4) {
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke(new Path2D(path))
}

function shade(p: Pen, y0: number, y1: number, top: string, bottom: string) {
  const gradient = p.createLinearGradient(0, y0, 0, y1)
  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)
  return gradient
}

function disc(p: Pen, x: number, y: number, rx: number, ry: number, paint: Paint) {
  p.fillStyle = paint
  p.beginPath()
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  p.fill()
}

function backing(p: Pen) {
  p.fillStyle = shade(p, 0, 960, '#784122', '#d49554')
  p.fillRect(0, 0, 1200, 960)
  const light = p.createRadialGradient(700, 535, 18, 700, 477, 618)
  light.addColorStop(0, '#fff0c0')
  light.addColorStop(.29, '#ffd083')
  light.addColorStop(.62, '#c77839')
  light.addColorStop(1, '#572815')
  p.fillStyle = light
  p.fillRect(0, 0, 1200, 960)
  disc(p, 689, 261, 87, 87, '#ffe9b8')
  const haze = seeded(12)
  for (let i = 0; i < 70; i++) {
    const x = haze() * 1320 - 60
    const y = 174 + haze() * 565
    p.globalAlpha = .012 + haze() * .035
    disc(p, x, y, 32 + haze() * 187, 3 + haze() * 19, i % 2 ? '#ffe5b0' : '#9f5029')
  }
  p.globalAlpha = 1
}

function leaf(p: Pen, x: number, y: number, length: number, width: number, angle: number, paint: Paint, vein = '') {
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  fill(p, `M0 0 Q${length * .34} ${-width} ${length} 0 Q${length * .52} ${width * .78} 0 0Z`, paint)
  if (vein) stroke(p, `M1 0 Q${length * .57} ${-width * .07} ${length * .91} 0`, vein, .8)
  p.restore()
}

function canopy(p: Pen, x: number, y: number, rx: number, ry: number, size: number, seed: number, count: number, tones: string[]) {
  const rng = seeded(seed)
  for (let i = 0; i < count; i++) {
    const turn = rng() * Math.PI * 2
    const dist = Math.sqrt(rng())
    const px = x + Math.cos(turn) * rx * dist
    const py = y + Math.sin(turn) * ry * dist
    const len = size * (.52 + rng() * .93)
    leaf(p, px, py, len, len * (.38 + rng() * .37), turn + .65 * rng(), tones[i % tones.length])
  }
}

function cypress(p: Pen, x: number, y: number, height: number, width: number, color: Paint) {
  p.save()
  p.translate(x, y)
  fill(p, `M${-width * .18} 0 Q${-width} ${-height * .32} ${-width * .69} ${-height * .68}
    Q${-width * .43} ${-height * .86} 0 ${-height} Q${width * .56} ${-height * .87} ${width * .61} ${-height * .66}
    Q${width} ${-height * .28} ${width * .12} 0 Z`, color)
  p.restore()
}

function grove(p: Pen) {
  fill(p, 'M0 548 Q111 465 235 507 Q330 430 442 482 Q511 429 628 489 Q767 420 884 470 Q1018 432 1200 491V960H0Z',
    shade(p, 455, 843, '#d09255', '#754122'))
  const distant = shade(p, 380, 752, '#c4884f', '#80502d')
  for (const [x, y, h, w] of [[388,668,154,19],[430,640,128,15],[481,633,131,16],[638,641,165,16],[690,630,226,20],[729,647,253,23],[784,636,186,19],[1110,598,260,29]]) {
    cypress(p, x, y, h, w, distant)
  }
  for (const [x, y, scale] of [[137,618,.82],[320,594,.72],[501,627,.62],[824,557,.8],[1067,551,.83]]) {
    p.save()
    p.translate(x, y)
    p.scale(scale, scale)
    fill(p, 'M-19 24 Q-7-55-26-122 L-74-178-67-181-25-150 Q-3-128 2-88 Q10-142 38-170 L61-182 66-177 Q20-140 15-73 Q4-32 16 27Z', distant)
    canopy(p, -39, -187, 86, 38, 23, x, 115, ['#b57c46','#a9703c','#bc834a'])
    canopy(p, 46, -177, 74, 29, 21, y, 88, ['#ac713d','#b17a41','#c18a50'])
    p.restore()
  }
  fill(p, 'M0 678 Q187 574 367 635 Q473 650 521 718 Q593 747 679 720 Q744 624 886 638 Q1087 593 1200 643V960H0Z',
    shade(p, 580, 960, '#a46835', '#553119'))
}

function arch(x: number, y: number, w: number, h: number) {
  return `M${x} ${y+h}V${y+w*.5} A${w*.5} ${w*.5} 0 0 1 ${x+w} ${y+w*.5}V${y+h}Z`
}

function window(p: Pen, x: number, y: number, w: number, h: number) {
  fill(p, arch(x-8,y-9,w+16,h+15), '#6f482b')
  stroke(p, arch(x-6,y-7,w+12,h+10), '#d29d60', 3)
  fill(p, arch(x,y,w,h), shade(p, y, y+h, '#ffdd8a', '#ffd17a'))
  stroke(p, `M${x+w*.5} ${y+2}V${y+h} M${x+1} ${y+w*.72}H${x+w-1} M${x+1} ${y+h*.71}H${x+w-1}`, '#906038', 3.5)
  stroke(p, `M${x+w*.5} ${y+w*.76} Q${x+w*.32} ${y+w*.3} ${x+5} ${y+w*.38}
    M${x+w*.5} ${y+w*.76} Q${x+w*.68} ${y+w*.3} ${x+w-5} ${y+w*.38}`, '#a8733e', 2.3)
  fill(p, `M${x-10} ${y+h}h${w+20}v6h${-w-20}z`, '#d7a067')
}

function pavilion(p: Pen) {
  const wall = shade(p, 326, 706, '#c18c56', '#8e5732')
  fill(p, 'M720 704V552H759V365L783 346V309H928V347L955 362V395H1012V333L1086 298 1170 331V704Z', wall)
  fill(p, 'M947 365L1015 393V703H947Z M1075 332L1170 331V701H1075Z', '#976039')
  fill(p, 'M755 364Q847 338 955 360V374Q849 354 755 378Z M1004 328L1084 286 1179 322V338L1084 308 1004 341Z', '#b57d4a')
  stroke(p, 'M758 363Q847 337 953 358 M1007 327L1084 289 1175 322', '#e2ad73', 3)
  for (let i = 0; i < 12; i++) {
    const x = 781 + i * 13
    const y = 328 - Math.sin(i / 11 * Math.PI) * 11
    fill(p, `M${x} ${y}l5 0 1 29h-7Z`, i % 2 ? '#a16a3c' : '#c18b53')
  }
  stroke(p, 'M777 328Q845 306 934 328 M777 352Q845 333 934 351', '#89522e', 5)
  window(p, 791, 389, 42, 119)
  window(p, 851, 378, 47, 132)
  window(p, 1000, 439, 70, 184)
  window(p, 1090, 415, 55, 180)
  fill(p, 'M765 377h13v156h-13z M915 365h13v154h-13z M978 394h12v266h-12z M1074 338h12v353h-12z',
    shade(p, 347, 696, '#c99260', '#9b6035'))
  stroke(p, 'M768 383v146 M918 371v144 M982 400v258 M1078 344v342', '#e2ac72', 1.9)
  stroke(p, 'M757 522l164-16 25 8 M985 641l92-6 M1092 618l61-4', '#bd814e', 2.3)
  fill(p, 'M721 538L929 520 977 540V558L724 577Z', '#c08a55')
  stroke(p, 'M720 538L927 519 975 539 M721 551L927 534 974 550', '#db9f62', 2.5)
  for (const [x, y, w, h] of [[740,570,58,133],[821,556,65,146],[908,555,50,146]]) {
    fill(p, arch(x-5,y-7,w+10,h+8), '#a27146')
    fill(p, arch(x,y,w,h), shade(p,y,y+h,'#875232','#d68d46'))
    stroke(p, arch(x-5,y-6,w+10,h+6), '#d6a169', 2.5)
    fill(p, `M${x-13} ${y+34}h8v${h-34}h-8Z M${x+w+6} ${y+35}h7v${h-35}h-7Z`, '#b58352')
  }
  const rng = seeded(51)
  for (let i = 0; i < 63; i++) {
    const x = 766 + rng() * 399
    const y = 365 + rng() * 332
    if (x > 783 && x < 911 && y > 370 && y < 518 || x > 987 && y > 407 && y < 623) continue
    stroke(p, `M${x} ${y}h${4 + rng() * 16}`, '#996237', .9)
  }
  fill(p, 'M702 702L974 696 1177 687 1200 718V748L708 749Z', '#9d693c')
  stroke(p, 'M710 719L977 711 1200 703 M712 733L991 728 1200 720', '#c69358', 2)
}

function bridge(p: Pen) {
  fill(p, 'M0 758Q162 684 314 700 Q423 702 489 746 Q535 775 586 795 Q636 818 584 857L401 960H0Z',
    shade(p, 668, 960, '#9f693b', '#674025'))
  fill(p, 'M1200 714Q1100 665 1011 685 Q911 694 827 737 Q763 769 743 805 Q707 831 773 873L987 960H1200Z',
    shade(p, 650, 960, '#895831', '#56331f'))
  fill(p, 'M621 704Q701 702 824 716 Q761 753 739 782 Q705 821 776 862L989 960H402L584 861 Q644 823 584 794 Q531 772 490 747Q543 717 621 704Z',
    shade(p, 701, 960, '#e2a152', '#754525'))
  const water = seeded(27)
  for (let i = 0; i < 47; i++) {
    const f = i / 47
    const y = 716 + f * 244
    const x = 642 + 27 * Math.sin(f * 8) + (water() - .5) * (38 + f * 202)
    const len = (11 + f * 90) * (.48 + water() * .84)
    p.globalAlpha = .19 + water() * .45
    fill(p, `M${x-len} ${y} Q${x-8} ${y-3.5} ${x+len} ${y+1}
      Q${x+17} ${y+3.6} ${x-len} ${y}Z`, i % 3 ? '#f7be6b' : '#ffe2a0')
  }
  p.globalAlpha = 1

  const deck = 'M371 687Q530 535 694 574 Q779 595 860 673L882 716 790 708Q742 625 675 638Q616 646 586 725L391 745Z'
  fill(p, deck, shade(p, 571, 746, '#c49762', '#805132'))
  stroke(p, 'M372 685Q530 533 695 573Q780 594 860 672 M379 698Q527 550 691 586Q772 607 863 687',
    '#efd098', 4)
  stroke(p, 'M587 727Q619 645 674 636Q743 623 791 708 M579 725Q616 638 674 628Q746 617 799 707', '#a47547', 3)
  p.save()
  p.clip(new Path2D(deck), 'evenodd')
  const masonry = seeded(85)
  for (let row = 0; row < 9; row++) {
    const y = 590 + row * 18
    stroke(p, `M363 ${y+20}Q605 ${y-20} 896 ${y+4}`, '#9c6941', 1.2)
    for (let x = 396 - (row % 2) * 19; x < 878; x += 39) {
      const offset = (masonry() - .5) * 9
      stroke(p, `M${x+offset} ${y-4}v17`, '#a26f45', 1)
    }
  }
  p.restore()
  // A small silhouette cut from a different tone of paper than the bridge.
  fill(p, 'M556 574 Q571 552 576 529 L579 501 586 489 Q581 477 588 465Q598 456 604 465L609 476 603 485 605 496 615 516 609 520 604 512Q604 536 619 565L624 574 602 576 589 571 578 578Z', '#573523')
  stroke(p, 'M589 494Q592 520 576 552L567 568 M598 487Q600 513 608 524', '#a26a3c', 1.9)
}

function trees(p: Pen) {
  const left = 'M0 827Q94 797 139 687Q158 604 157 530 Q151 419 193 340Q210 301 266 251Q225 305 238 325Q255 338 298 316Q383 278 458 208Q404 285 318 325Q288 348 243 371Q222 386 209 442 Q194 494 206 559Q208 606 184 681Q167 753 122 807Z'
  const right = 'M1200 855Q1118 775 1095 713Q1057 618 1079 516Q1090 455 1068 406Q1028 340 985 310Q952 278 923 207Q975 276 1033 304 Q1084 332 1103 375 Q1101 318 1130 257L1187 209Q1142 284 1144 345Q1146 442 1131 516Q1109 633 1149 716Q1170 756 1200 779Z'
  fill(p, left, shade(p, 190, 808, '#643e24', '#442815'))
  fill(p, right, shade(p, 197, 815, '#633c23', '#412718'))
  for (const path of [
    'M181 469Q170 396 125 364Q87 345 47 291L49 274Q105 330 153 337Q186 351 197 405Z',
    'M250 365Q301 345 336 354Q368 360 423 338Q393 370 346 374Q297 366 268 396Z',
    'M322 314Q360 276 371 231L384 217Q377 261 365 287Z',
    'M1101 410Q1084 377 1010 371Q976 357 935 327Q966 369 1005 386Q1064 390 1100 438Z',
    'M1049 349Q1030 314 1035 259L1050 234Q1041 300 1070 351Z',
    'M241 301Q219 269 224 204L242 178Q239 246 255 284Z',
  ]) fill(p, path, '#674023')
  stroke(p, 'M128 767Q194 680 178 594Q185 461 195 410Q205 355 249 330 M1133 727Q1092 649 1102 552Q1127 469 1104 419Q1073 363 1024 341', '#885b35', 3)
  stroke(p, 'M113 781Q163 704 164 628 M205 460Q214 410 243 384 M1142 748Q1124 714 1118 686 M1116 522Q1130 474 1120 445', '#9a6839', 1.8)
  const clusters = [
    [78,230,112,83,41,1,183],[199,203,105,55,37,5,154],[317,187,125,55,37,8,151],[449,161,117,58,39,2,156],
    [530,203,91,39,31,7,102],[425,322,82,41,30,10,110],[116,338,81,39,31,4,96],
    [970,177,143,61,38,2,167],[1091,216,119,56,37,5,164],[1182,291,110,70,36,3,130],
    [920,295,95,49,34,11,115],[795,169,85,42,31,6,98],[713,167,78,33,29,12,88],
  ]
  for (const [x, y, rx, ry, size, seed, count] of clusters) {
    canopy(p, x, y, rx, ry, size, seed, count, ['#633b22','#784c2b','#704227','#8a552e','#58351e'])
  }
}

function sprig(p: Pen, x: number, y: number, height: number, lean: number, scale: number, color: string) {
  stroke(p, `M${x} ${y}Q${x+lean*.22} ${y-height*.58} ${x+lean} ${y-height}`, color, 3.6 * scale)
  for (let i = 0; i < 6; i++) {
    const t = (i + 1) / 7
    const dx = x + lean * (.44 * t + .56 * t*t)
    const dy = y - height * t
    const l = (1.04 - t*.37) * 58 * scale
    leaf(p, dx, dy, l, l*.68, i % 2 ? -2.61 : -.45, color, '#b0814c')
    leaf(p, dx, dy, l*.74, l*.44, i % 2 ? -.51 : -2.67, color, '#b0814c')
  }
  leaf(p, x+lean, y-height, 49*scale, 25*scale, -1.32, color, '#b0814c')
}

function blossom(p: Pen, x: number, y: number, scale: number, turn: number) {
  p.save()
  p.translate(x,y)
  p.rotate(turn)
  p.scale(scale,scale)
  for (let i = 0; i < 6; i++) {
    p.save()
    p.rotate(i * 1.047 + (i%2)*.13)
    fill(p, 'M-6 9Q-36-20-24-52 Q-16-78 6-88 Q31-66 30-46 Q31-16 6 10Z',
      shade(p,-88,9,i%2?'#e8c38b':'#eed2a1','#b27f46'))
    stroke(p, 'M0 0Q-10-46 6-80 M2-5Q12-43 18-55 M-4-7Q-23-41-15-60', '#c59962', 1.35)
    p.restore()
  }
  disc(p,0,0,13,12,'#8d532b')
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.39996
    const r = 2 + Math.sqrt(i) * 2.4
    disc(p, Math.cos(angle)*r, Math.sin(angle)*r, 2.3, 1.4, i%2?'#e5ae66':'#c18248')
  }
  p.restore()
}

function flowers(p: Pen) {
  fill(p, 'M0 854Q73 803 131 855Q182 870 227 849Q308 867 365 910Q425 925 486 960H0Z', shade(p,819,960,'#b1804f','#6c472b'))
  fill(p, 'M1200 817Q1132 819 1088 853Q1033 864 985 883Q934 908 877 911Q828 940 786 960H1200Z', shade(p,799,960,'#bc8e59','#795135'))
  const stems = [
    [39,940,278,40,.83,'#be965f'],[100,949,316,92,1.05,'#c5a170'],
    [154,939,217,-57,.87,'#d3ad76'],[236,953,203,46,.79,'#b68b58'],[290,961,149,52,.61,'#d1a76f'],
    [1099,955,289,-60,1.05,'#c39b64'],[1167,943,319,7,.91,'#d2a76b'],[1006,954,210,-57,.84,'#d1aa70'],
    [938,960,139,-42,.72,'#ba925c'],
  ] as const
  for (const [x,y,h,d,s,color] of stems) sprig(p,x,y,h,d,s,color)
  for (const [x,y,bx,by,s,r] of [[147,919,223,746,.94,-.23],[274,952,306,838,.49,.25],[1044,955,1014,820,.83,.29],[1148,943,1119,710,.52,-.22]]) {
    stroke(p, `M${x} ${y}Q${x-14} ${(y+by)*.5} ${bx} ${by}`, '#d8b783', 4.3)
    blossom(p,bx,by,s,r)
  }
  const rng = seeded(533)
  for (let i = 0; i < 84; i++) {
    const side = i % 2
    const x = side ? rng()*400 : 845 + rng()*367
    const y = 876 + rng()*87
    const len = 19 + rng()*60
    leaf(p,x,y,len,len*.57,-.8-rng()*1.65, i%3 ? '#a2794d' : '#d8b47b', '#885f3d')
  }
}

function curtains(p: Pen) {
  const valance = 'M0 0H1200V228Q1138 113 1052 118Q991 125 947 113Q873 179 778 102Q680 182 595 69Q510 155 411 105Q331 177 246 112Q156 136 111 122Q52 151 0 228Z'
  const left = 'M0 38H178Q185 154 137 286Q103 382 48 446Q42 551 72 645Q39 692 0 710Z'
  const right = 'M1200 38H1023Q1015 162 1063 287Q1094 380 1153 448Q1162 547 1125 643Q1161 689 1200 710Z'
  fill(p, left, shade(p, 78, 714, '#673023', '#3d2119'))
  fill(p, right, shade(p, 72, 714, '#6d3426', '#3e2119'))
  for (let i = 0; i < 7; i++) {
    const f = i / 6
    const x = 19 + f * 154
    const ex = 46 + f * 6
    const color = i%2 ? '#84523b' : '#43241b'
    stroke(p, `M${x} 99Q${x-2} 304 ${ex} 449 Q${ex-19+f*24} 547 ${18+f*52} 655
      M${1200-x} 99Q${1202-x} 304 ${1200-ex} 449 Q${1219-ex-f*24} 547 ${1182-f*52} 655`, color, i%2?3:5)
  }
  stroke(p, 'M177 87Q166 285 47 446Q38 551 73 644 M1024 87Q1032 282 1154 449Q1163 546 1125 645', '#a56c42', 4)
  stroke(p, 'M0 425Q34 459 58 447 M0 440Q34 473 58 457 M1200 425Q1166 459 1144 447 M1200 440Q1166 473 1144 457', '#b48152', 5)
  fill(p, valance, shade(p, 0, 214, '#774428','#401e17'))
  stroke(p, 'M38 180Q104 89 187 75Q249 58 275 95 Q326 131 400 74Q519 119 595 38Q669 128 791 69Q870 131 943 76 Q1075 58 1167 179', '#805137', 5)
  stroke(p, 'M0 228Q53 138 111 122Q156 136 246 112Q331 177 411 105Q510 155 595 69Q680 182 778 102Q873 179 947 113Q991 125 1052 118Q1138 113 1200 228', '#c3935a', 4)
  stroke(p, 'M2 204Q72 110 142 107Q209 122 245 91Q333 154 412 84Q510 136 595 49Q684 159 776 81Q865 151 946 92Q997 110 1058 99Q1137 106 1197 201', '#a46b40', 2)
  const star: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    const r = i % 2 ? 8 : i % 4 ? 24 : 34
    star.push(`${i ? 'L' : 'M'}${595+Math.cos(a)*r} ${49+Math.sin(a)*r}`)
  }
  fill(p, star.join(' ')+'Z', '#d3a46e')
  for (const side of [-1, 1]) {
    p.save()
    p.translate(side < 0 ? 0 : 1200,0)
    p.scale(side < 0 ? 1 : -1,1)
    stroke(p, 'M7 177Q52 69 190 38 M12 101Q44 41 110 20', '#c89761', 3.3)
    for (let i = 0; i < 11; i++) {
      const x = 24 + i * 14
      const y = 143 - Math.sqrt(i) * 31
      leaf(p,x,y,27+i*1.2,16+i*.6,i%2?-1.78:-.6,'#c19665','#9e6e48')
    }
    p.restore()
  }
}

export const LAYERS = [
  { id: 'backing', z: DEPTH.backing, delay: .12, draw: backing },
  { id: 'grove', z: DEPTH.grove, delay: .21, draw: grove },
  { id: 'pavilion', z: DEPTH.pavilion, delay: .26, draw: pavilion },
  { id: 'bridge', z: DEPTH.bridge, delay: .37, draw: bridge },
  { id: 'trees', z: DEPTH.trees, delay: .46, draw: trees },
  { id: 'flowers', z: DEPTH.flowers, delay: .53, draw: flowers },
  { id: 'curtains', z: DEPTH.curtains, delay: .56, draw: curtains },
] as const

export function generateTheatreArtwork() {
  const resolution = 192
  const atlas = new Uint8Array(resolution * resolution * 4)
  const textures = LAYERS.map(({ draw, id }, index) => {
    const canvas = document.createElement('canvas')
    canvas.width = index === 0 ? 640 : 1024
    canvas.height = Math.round(canvas.width * ARTWORK.height / ARTWORK.width)
    const pen = canvas.getContext('2d', { willReadFrequently: true })!
    pen.scale(canvas.width / ARTWORK.width, canvas.height / ARTWORK.height)
    pen.lineJoin = 'round'
    pen.lineCap = 'round'
    draw(pen)

    const image = pen.getImageData(0, 0, canvas.width, canvas.height)
    const rng = seeded(149 + index)
    const pixels = image.data
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i+3]) continue
      const pore = (rng()-.5)*13 + (rng() < .027 ? -13 : 0)
      pixels[i] += pore
      pixels[i+1] += pore*.86
      pixels[i+2] += pore*.65
    }
    pen.putImageData(image, 0, 0)

    const channel = id === 'flowers' ? 0 : id === 'bridge' ? 1 : id === 'pavilion' ? 2 : -1
    if (channel >= 0) {
      const mask = document.createElement('canvas')
      mask.width = mask.height = resolution
      const sampler = mask.getContext('2d', { willReadFrequently: true })!
      sampler.drawImage(canvas, 0, 0, resolution, resolution)
      const alpha = sampler.getImageData(0, 0, resolution, resolution).data
      for (let y = 0; y < resolution; y++) {
        for (let x = 0; x < resolution; x++) {
          // Sample the object, excluding the banks, river and edges of the aperture.
          const u = x / resolution
          const v = y / resolution
          const inLandmark = id === 'flowers' ? u > .09 && u < .34 && v > .65 && v < .91
            : id === 'bridge' ? u > .36 && u < .68 && v > .47 && v < .74
              : u > .64 && u < .92 && v > .32 && v < .66
          const at = (y * resolution + x) * 4
          if (inLandmark) atlas[at + channel] = alpha[at + 3]
        }
      }
    }
    const texture = new CanvasTexture(canvas)
    texture.anisotropy = 2
    return texture
  })
  return { textures, field: createDiscoveryField(atlas, resolution) }
}
