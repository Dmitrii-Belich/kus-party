const ink='#201934',white='#fffae9',pink='#ff74a3',yellow='#ffdc47',orange='#ff9f3f',lime='#b5ed65',red='#ff534c'
const path=(d,c='none',s=3,b=ink)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${s}"/>`
const oval=(x,y,w,h,c,s=0)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${ink}" stroke-width="${s}"/>`
const g=(t,body)=>`<g transform="${t}">${body}</g>`
const svg=(v,b,cl='')=>`<svg class="${cl}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="${v}" fill="none" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`
const face=(x,y,z=1,mood=0)=>g(`translate(${x} ${y}) scale(${z})`,
  [-1,1].map((k,i)=>g(`scale(${k} 1)`,
    (mood===1&&i===1?path('M7 1Q15 -7 23 0', 'none',4):
    oval(12,0,10.5,13,white,2.4)+oval(10,1,5,8,ink)+oval(11,-3,1.7,2,white))+
    (mood===0?path('M2 -6L23 -14','none',4.6):'')+
    oval(25,11,6,3.8,'#ff746d')+path('M23 10l-1 2m5-2-1 2','none',1.2,'#ac3b54'))).join('')+
  (mood===2?path('M-8 16q8 11 16 0','none',3.3):path('M-17 14Q-1 18 18 12C16 39 -14 40 -17 14Z',ink,2.2)+path('M-13 16l5 8 4-7m9-1 6 6 3-7',white,0)+path('M-9 28Q-4 22 0 25Q6 21 11 26Q3 36-9 28',pink,1)))
const seeds=[[26,28,-27],[42,19,20],[56,25,-25],[73,22,32],[85,32,55],[64,14,-5],[36,35,20],[18,39,65]]
const burger=path('M10 72Q7 95 27 96L77 96Q96 95 93 71Z',orange,4)+path('M17 86Q30 92 66 90','none',3,'#ffcf66')+
 path('M7 67Q4 77 17 80Q57 86 90 77C103 74 97 61 88 61H13Z','#92452f',4)+
 path('M10 61L72 84L94 57Z',yellow,3)+
 path('M10 49Q0 53 7 62Q14 69 22 63Q31 72 43 65Q51 72 65 64Q74 70 82 62Q99 67 97 54L92 45Z',lime,3.5)+
 path('M11 45Q6 59 32 58L87 55Q99 53 91 40Z',red)+
 path('M6 45C6 -5 92 -10 96 41Q98 52 88 52Q55 56 13 54Q5 53 6 45Z','#ffb43f',4)+
 path('M11 46Q48 50 91 43Q92 49 83 49L16 52Q10 51 11 46','#f28734',0)+path('M17 32Q22 20 34 17','none',4,'#ffe795')+
 seeds.map(([x,y,a])=>g(`translate(${x} ${y}) rotate(${a})`,oval(0,0,3.3,1.7,'#fff1c1'))).join('')+face(51,42,1.02)
const donut=oval(50,53,45,43,orange,4)+path('M8 52C1 34 21 6 51 6C84 5 103 38 93 56Q91 62 86 62Q82 87 70 76Q67 70 61 81Q49 95 43 82Q40 73 32 76Q17 85 17 61Q7 62 8 52Z',pink,3)+
 path('M16 40Q22 21 40 17','none',5,'#ffbeda')+oval(50,34,11,9,orange,3)+path('M42 35Q47 27 59 32Q52 21 42 30',ink,1)+
 [[23,32,45],[55,14,-15],[75,26,52],[85,43,-17],[71,70,37],[34,67,48],[20,51,-42],[46,77,5],[34,22,-20],[66,38,-56]].map(([x,y,a],i)=>g(`translate(${x} ${y}) rotate(${a})`,path('M-3 0H3','none',3.5,[yellow,'#75fbdb',white,ink][i%4]))).join('')+face(50,53,.86,1)
const sushi=path('M8 32V71C9 102 91 104 92 71V32Z','#353556',4)+path('M15 49L15 70Q17 78 23 79','none',5,'#656284')+
 oval(50,32,42,26,white,4)+path('M25 29Q27 20 36 23Q44 13 58 22Q78 20 75 35Q65 47 37 44Q22 42 25 29Z',lime,2.6)+
 path('M28 34L43 21L71 28L57 43Z','#ff8061',2.4)+path('M40 26l12 13m0-14 10 11','none',2.5,'#ffe2a6')+
 path('M17 32l1-3m61 7 2-3M35 15l4-1m-8 33 4 1','none',2,'#e4be92')+face(52,64,.85)
const taco=path('M4 78Q4 41 22 40Q15 20 39 22Q54 3 65 25Q90 21 86 43Q102 51 92 73Z',lime,4)+oval(39,39,13,13,red,3)+oval(76,45,14,14,red,3)+path('M6 78Q18 19 63 32Q92 36 96 80Q98 87 87 86L13 87Q3 87 6 78Z',yellow,4)+oval(22,70,4,5,orange)+oval(81,57,3,3,orange)+face(53,53,.86,1)
const fries=[-2,-1,0,1,2].map((v,i)=>g(`translate(${50+v*15} ${15+5*Math.sin(i*4)})rotate(${v*7})`,path('M-7 0H7V63H-7Z',yellow,3)+path('M-3 6V21','none',3,white))).join('')+path('M9 39Q50 56 91 39L82 91Q49 98 18 90Z',red,4)+face(50,64,.82,2)
const pear=path('M50 30Q46 15 56 5M52 17Q76 -2 82 13Q75 29 52 17Z',lime,4)+path('M27 41C30 13 70 13 73 43C75 52 100 66 84 85C73 100 26 100 15 84C1 65 25 53 27 41Z',lime,4)+path('M24 70Q25 65 29 61','none',5,white)+face(50,54,.9,1)
const cake=path('M9 39L92 38V86L9 92Z','#ffbf6a',4)+path('M10 66L91 61V71L10 77Z',pink,2)+path('M9 34L69 17Q93 21 93 37V55Q84 65 78 52L37 54Q24 70 22 54Q8 61 9 50Z',white,4)+oval(62,23,12,11,red,3)+path('M62 20Q61 10 70 5','none',3)+face(51,56,.91)
const toast=path('M15 45C-5 29 10 8 32 11Q53 3 74 12Q105 16 87 45V85Q88 95 73 92H27Q12 93 15 79Z',orange,4)+path('M22 40Q6 14 43 19Q90 11 80 37L78 81L23 82Z','#ffe8aa',2.5)+face(50,47,1,2)
const art=[burger,donut,sushi,taco,fries,pear,cake,toast]
export const food=(i,c='food')=>svg('0 0 102 102',art[i],c)
const star=(x,y,z,c=yellow)=>g(`translate(${x} ${y}) scale(${z})`,path('M0-15Q3-3 14 0Q3 2 0 15Q-3 3-14 0Q-3-3 0-15Z',c,2.8))
const fist=path('M-13 5Q-25 -5 -17 -11Q-14 -22 -5 -18Q2 -25 9 -17Q21 -18 19 -3Q20 5 11 11Q-1 21-13 5Z',white,3.5)+path('M-9 2Q-8 -8 3 -6Q9 -5 9 -1L4 3M-5-17L-4-12M9-15L9-11','none',2.5)
const logo=svg('0 0 378 116',g('translate(188 54) rotate(-5) skewX(-5)',[ [0,10,ink,14],[0,4,ink,14],[0,0,ink,12],[0,6,'#fa634b',1],[0,0,white,1]].map(([x,y,c,s])=>`<text x="${x}" y="${y+32}" text-anchor="middle" fill="${c}" stroke="${c}" stroke-width="${s}" font-family="Russo" font-size="96" letter-spacing="1" textLength="328" lengthAdjust="spacingAndGlyphs">КУСЬ<tspan fill="${c===white?yellow:c}" stroke="${c===white?yellow:c}">!</tspan></text>`).join('')),'word')
export function cover(){
 const b=oval(186,226,125,10,'#422eb0')+
 path('M70 198L14 183L53 154L8 120L56 116L37 57L95 76L109 23L145 58L188 8L223 58L275 22L277 78L348 43L319 105L370 116L326 147L367 184L298 187L288 221L245 195L198 226L132 202L90 224Z',yellow,4)+
 path('M48 171L104 156L66 91L163 107L188 39L208 99L317 79L270 136L332 168L231 178L173 213Z',orange,0)+
 g('translate(3 104)rotate(-16 60 60)scale(1.24)',sushi)+g('translate(248 99)rotate(10 63 63)scale(1.24)',donut)+
 path('M118 137Q89 136 66 91M251 130Q286 130 310 81','none',16)+
 g('translate(66 89)rotate(-26)scale(1.25)',fist)+g('translate(309 78)rotate(24)scale(-1.25 1.25)',fist)+
 g('translate(94 23)rotate(-6 93 97) scale(1.88)',burger)+
 star(34,45,.85,white)+star(333,32,.92)+star(277,216,.84,white)+star(86,210,.67)+star(142,19,.58,white)+
 path('M8 67l22 17M355 75l15-10M342 201l12 9M24 211l-12 9','none',5,white)
 return '<div class="art">'+logo+svg('0 0 378 244',b,'cast')+'</div>'
}
