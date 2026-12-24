'use strict';
/* ========== BOSS: HÌNH VẼ, KHUNG HOẠT CẢNH VÀ CHIÊU THỨC ==========
   12 khung cho mỗi boss: 0-5 đi, 6-8 đánh, 9-11 gồng rồi tung chiêu. p.w: nhịp bước, p.cast: 0..1 mức gồng */
const BFR=[...Array.from({length:6},(_,i)=>{const a=i/6*PI*2;return{w:a,leg:sin(a),bob:abs(cos(a))*3,arm:sin(a)*.16,t:i}}),{w:0,leg:.4,bob:-2,arm:-1.1,t:1},{w:.6,leg:-.5,bob:4,arm:.7,t:2,hit:1},{w:1,leg:-.2,bob:2,arm:.25,t:3,hit:1},{w:0,leg:.2,bob:-3,arm:-.5,t:4,cast:.45},{w:.4,leg:.35,bob:3,arm:-1.35,t:5,cast:1,hit:1},{w:.9,leg:.3,bob:4,arm:-1.55,t:6,cast:.9,hit:1}];
const eye=(g,x,y,r,c='#ff3a2a')=>{El(g,x,y,r*1.9,r*1.9,c+'44',0);El(g,x,y,r*1.25,r*1.3,'#0c0b0d',0);El(g,x,y,r,r,c,0);El(g,x+r*.25,y-r*.25,r*.35,r*.35,'#fff',0)};
const teeth=(g,x0,y0,x1,y1,n,l,c='#e0d8b8')=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,w=hypot(x1-x0,y1-y0)/n*.42;S_(g,`M${x-w} ${y}L${x+w*.2} ${y+l*(i%2?.7:1)}L${x+w} ${y}Z`,c,1.2)}};
const skullS=(g,x,y,r,c='#cfc8b0')=>{El(g,x,y,r,r*1.05,c,1.6);El(g,x-r*.35,y,r*.26,r*.32,'#0c0b0d',0);El(g,x+r*.35,y,r*.26,r*.32,'#0c0b0d',0);S_(g,`M${x-r*.4} ${y+r*.75}h${r*.8}v${r*.45}h${-r*.8}Z`,c,1.2)};
Object.assign(FOEART,{
 /* Kẻ Bò: nhiều cái xác khâu vào nhau, bò bằng tám cánh tay */
 crawl:[(g,p)=>{const c=p.cast||0,b=p.bob+c*7;SHADOW(g,50,46);g.save();g.lineJoin=g.lineCap='round';const arm=(x,f,i,col)=>{const s=sin(p.w+i*1.9),lift=max(0,cos(p.w+i*1.9))*9,hx=x+f*(26+s*7),hy=110-lift-(f>0?0:3),ex=x+f*(17+s*3),ey=50-b*.6-lift*.5;limb(g,[[x,74-b],[ex,ey],[hx,hy]],f>0?8.5:7,col);claw(g,hx,hy,col)};
  arm(24,-1,0,'#5f4a4a');arm(44,-1,2,'#5f4a4a');arm(58,1,1,'#5f4a4a');arm(74,1,3,'#5f4a4a');
  g.translate(0,-b);const q=S_(g,'M2 78C-8 56 14 46 34 50C52 40 84 42 92 60C100 80 84 94 60 92C38 100 8 96 2 78Z','#9a7a74');shade(g,q,'M-14 40L26 44C10 62 18 84 40 100L-14 104Z');
  for(const d of['M22 54C18 66 20 80 26 90','M42 50C38 64 40 80 46 92','M62 47C60 62 62 78 66 90'])S_(g,d,0,1.8,'#4a2a2e');for(const[x,y]of[[22,62],[24,76],[41,58],[40,72],[62,56],[62,70]])S_(g,`M${x-4} ${y-2}l8 4M${x-4} ${y+2}l8 -4`,0,1.4,'#2a1418');
  for(const[x,y,r]of[[12,66,8],[32,84,7.5],[50,84,6]]){El(g,x,y,r,r*1.1,'#b8968c',2);El(g,x-r*.35,y-1,r*.24,r*.3,'#0c0b0d',0);El(g,x+r*.35,y-1,r*.24,r*.3,'#0c0b0d',0);El(g,x,y+r*.5,r*.3,r*.45,'#2a0408',0)}
  blood(g,[[20,90,6],[56,62,5],[74,86,6]]);
  g.save();g.translate(88,56);g.rotate(-c*.35);const j=(p.hit?13:5)+c*5;S_(g,'M-14 -4C-20 -28 4 -38 18 -28C32 -20 30 -2 20 2Z','#b8968c');S_(g,`M-10 2L20 0L${22-j*.3} ${j+6}C10 ${j+16} -6 ${j+12} -12 ${j}Z`,'#3a0a10');teeth(g,-9,1,20,0,7,8);teeth(g,-8,j+5,19,j+3,7,-7);S_(g,`M2 ${j}C10 ${j+4} 20 ${j-2} 27 ${j+6}`,0,5,'#a83a44');eye(g,2,-16,4);eye(g,14,-17,3.4);eye(g,-6,-10,2.4,'#ffd05a');eye(g,21,-9,2,'#ffd05a');S_(g,'M-12 -14C-22 -20 -20 -34 -8 -36M0 -32C-2 -42 8 -46 12 -38',0,2.4,'#1b1618');g.restore();g.restore();
  g.save();arm(30,-1,4,'#a88880');arm(38,1,5,'#a88880');arm(66,-1,6,'#a88880');arm(80,1,7,'#a88880');g.restore()}],
 /* Nữ Thét: bóng ma tóc dài, hàm rách tới ngực */
 scream:[(g,p)=>{const c=p.cast||0,f=sin(p.w)*3-8-c*8;El(g,50,112,26,5,'#00000055',0);g.save();g.lineJoin=g.lineCap='round';g.translate(0,f);
  const w=i=>sin(p.w+i)*4;for(let i=0;i<7;i++){const x=22+i*7;S_(g,`M${x} 66C${x-6+w(i)} 82 ${x+4-w(i)} 94 ${x-8+w(i*2)} ${108+(i%3)*7}L${x+7} 70Z`,i%2?'#a8a698cc':'#8a887ccc',1.4)}
  for(let i=0;i<5;i++)S_(g,`M46 ${4+i*2}C${26-i*4-c*12} ${8+w(i)} ${16-i*3-c*14} ${34+w(i+1)-c*22} ${10-i*2-c*10} ${60+i*6+w(i+2)-c*44}`,0,6,'#141014');
  limb(g,[[34,44],[20-c*4,60-c*22],[34-c*20,82-c*62]],6,'#8a8a80');claw(g,34-c*20,84-c*64,'#8a8a80');
  const t=S_(g,'M30 44C36 34 62 34 68 46L66 74C56 84 36 82 28 74Z','#c8c4b4');shade(g,t,'M20 32H44L40 90H16Z');S_(g,'M36 52C42 56 54 56 62 50M34 62C44 66 56 66 64 60',0,1.8,'#7a7668');blood(g,[[52,56,8],[46,68,6],[58,72,5]]);
  limb(g,[[62,46],[78,54-p.arm*8-c*16],[94+c*4,44-p.arm*16-c*34]],6.5,'#b0b0a4');claw(g,97+c*4,42-p.arm*16-c*34,'#b0b0a4');
  const j=8+(p.hit?12:3)+c*12;S_(g,'M40 22C36 -4 56 -14 72 -6C86 0 86 20 78 28L48 34Z','#c4c2b4');S_(g,`M52 24L80 21L${78-j*.2} ${24+j}C72 ${36+j} 58 ${36+j} 54 ${26+j}Z`,'#180408');teeth(g,53,24,79,21,7,6);teeth(g,55,25+j,77,23+j,6,-6);S_(g,'M52 24L50 40M80 21L82 36',0,2,'#7a1218');
  El(g,59,9,6,8,'#0c0b0d',0);El(g,74,8,5,7,'#0c0b0d',0);El(g,59.5,9,1.9,2.2,'#e8f8ff',0);El(g,74.5,8,1.7,2,'#e8f8ff',0);S_(g,'M57 17C56 26 58 32 56 40M73 15C74 24 72 30 75 38',0,2.4,'#141014');
  for(const d of['M44 26C32 10 42 -18 64 -16C82 -16 90 0 86 16C80 0 70 -6 58 -4C50 4 50 18 44 26Z'])S_(g,d,'#141014');S_(g,`M46 6C30 ${20+w(3)} 34 ${46+w(1)} 24 ${66+w(4)-c*20}M84 8C92 ${22+w(2)} 86 ${40+w(5)} 94 ${56+w(1)-c*24}`,0,5,'#141014');g.restore()}],
 /* Kẻ Gọi Hồn: áo choàng rách, sọ hươu, gậy treo đầu lâu */
 necro:[(g,p)=>{const c=p.cast||0,b=p.bob*.6;SHADOW(g,50,30);g.save();g.lineJoin=g.lineCap='round';g.translate(0,-b);const w=sin(p.w)*4;
  const q=S_(g,`M30 38C16 60 14 88 ${6+w} 110L18 104L${26+w*.5} 112L36 103L${48-w*.5} 112L58 104L${70+w*.4} 111L78 104L${90-w} 109C84 84 82 58 70 38Z`,'#23202a');shade(g,q,'M0 30H44C34 60 40 90 44 116H0Z');S_(g,'M40 50C36 70 36 88 40 102M58 50C62 70 62 88 58 102',0,1.6,'#0c0b0d');
  S_(g,'M44 46L56 46L58 100L50 108L42 100Z','#3a1a22',2);for(const y of[56,68,80])skullS(g,50,y,5);
  limb(g,[[34,46],[22,62],[30+c*2,72-c*26]],8,'#2e2a36');claw(g,33+c*2,73-c*28,'#a8a088');
  S_(g,'M28 44C24 20 36 4 52 2C70 2 80 18 74 42C62 50 40 52 28 44Z','#1a1720');S_(g,'M36 40C34 22 42 12 54 12C68 12 72 24 68 38C58 44 46 46 36 40Z','#08070a',0);
  const k=S_(g,'M44 18C50 10 66 10 70 20L68 30L80 44C80 50 72 52 68 48L56 38C46 34 42 26 44 18Z','#d8d0b4');shade(g,k,'M40 10H54L52 36H40Z');El(g,56,24,4.6,5,'#0c0b0d',0);eye(g,56.5,24,2.3,'#6aff9a');El(g,67,23,3.4,4.2,'#0c0b0d',0);eye(g,67,23,1.8,'#6aff9a');teeth(g,66,48,79,48,5,4);
  for(const f of[-1,1]){const d=f<0?'M46 14C36 4 32 -10 38 -26M37 -6L24 -14M35 -15L26 -26M37 -20L46 -30':'M66 12C76 2 82 -10 78 -26M79 -6L90 -12M80 -14L92 -24M79 -20L72 -30';S_(g,d,0,6.5);S_(g,d,0,3.4,'#b8ac8a')}
  g.save();g.translate(80,58-c*20);g.rotate(.06+p.arm*.12);S_(g,'M0 54L-2 -46',0,7);S_(g,'M0 54L-2 -46',0,3.8,'#5a4632');S_(g,'M-2 -44C-16 -48 -16 -66 -2 -70C12 -66 12 -48 -2 -44Z',0,3,'#5a4632');skullS(g,-2,-55,8);const G=6+c*10;El(g,-2,-58,G*2.2,G*2.2,'#4aff8a2a',0);S_(g,`M-10 -62C-12 -${76+c*12} -2 -${74+c*8} -3 -${88+c*16}C8 -${76+c*8} 8 -70 6 -62Z`,'#5aff9a',0);S_(g,`M-5 -63C-6 -${70+c*6} -1 -${70+c*6} -1 -${78+c*8}C4 -70 4 -67 3 -62Z`,'#e8ffe8',0);for(const[x,y]of[[-12,-34],[10,-30]]){S_(g,`M-2 -44L${x} ${y}`,0,1.4);skullS(g,x,y+5,4.4)}g.restore();
  limb(g,[[66,46],[76,56-c*8],[80,62-c*18]],9,'#2e2a36');claw(g,82,62-c*18,'#a8a088');g.restore()}],
 /* Mẫu Thử Số 0: nửa người nửa máy, thẻ tên phòng thí nghiệm trên ngực */
 zero:[(g,p)=>{const c=p.cast||0,L=p.leg,b=p.bob;SHADOW(g,50,34);g.save();g.lineJoin=g.lineCap='round';
  limb(g,[[40,74-b],[32-L*6,90],[34-L*13,106]],12,'#7a6a62');claw(g,38-L*13,108,'#7a6a62');
  g.save();g.translate(0,0);S_(g,`M58 ${74-b}L${66+L*7} 90`,0,15);S_(g,`M58 ${74-b}L${66+L*7} 90`,0,10,'#6a7278');S_(g,`M${66+L*7} 90L${62+L*14} 106`,0,12);S_(g,`M${66+L*7} 90L${62+L*14} 106`,0,7,'#8a9298');El(g,66+L*7,90,6,6,'#3a4046',2.4);S_(g,`M${50+L*14} 104H${78+L*14}L${82+L*14} 112H${50+L*14}Z`,'#5a6268');g.restore();
  g.translate(0,-b);limb(g,[[30,40],[16,56],[22-p.arm*6,76+p.arm*8]],11,'#9a8278');claw(g,24-p.arm*6,79+p.arm*8,'#9a8278');
  const t=S_(g,'M22 38C28 22 72 20 80 38L74 76C60 86 40 86 30 78Z','#a88c80');shade(g,t,'M10 16H40C32 44 36 66 46 90H10Z');const m=S_(g,'M52 24C66 22 78 28 80 38L74 76C66 82 58 83 52 83L56 62L48 50L55 38Z','#6a7278');shade(g,m,'M50 20H60L58 90H48Z','#0a081833');for(const[x,y]of[[62,32],[73,36],[64,74],[70,64]])El(g,x,y,1.8,1.8,'#2a2e32',0);
  S_(g,'M34 44C42 48 48 46 52 42M34 56C40 58 46 56 48 52',0,2,'#5a3a3a');El(g,60,54,9,11,'#1a0a0c',2.4);El(g,60,54,6+c*1.5,8+c*1.5,'#ff3a2a',0);El(g,59,51,2.6,3.6,'#ffd0a0',0);S_(g,'M52 50L46 36M68 48L76 34M56 64L50 78',0,3.4,'#a8242a');
  S_(g,'M29 60H45V71H29Z','#e8e4d4',2);S_(g,'M32 64H42M32 67.500H39',0,1.4,'#a01c24');S_(g,'M36 60V54',0,1.6,'#5a5a5a');
  S_(g,'M40 28C34 4 48 -8 62 -6C78 -4 82 10 78 26L62 34Z','#a88c80');S_(g,'M60 -6C78 -6 84 10 79 26L62 34L64 18L58 8Z','#7a848a');S_(g,`M56 24L78 20L${76} ${28+(p.hit?8:2)}L60 ${32+(p.hit?8:2)}Z`,'#200608');teeth(g,57,24,77,20,6,5);El(g,54,8,4.8,5.4,'#0c0b0d',0);El(g,54.500,8.500,2,2.2,'#ffe27a',0);El(g,72,8,6.5,6.5,'#1a1c1e',2);eye(g,72,8,3.4+c);for(const x of[44,49])S_(g,`M${x} -4L${x-3} -14`,0,2.6,'#5a6268');S_(g,'M42 24C30 26 26 34 26 44M46 28C38 34 36 40 38 46',0,3.6,'#2a2e32');
  g.save();g.translate(78,40);g.rotate(p.arm*.6-c*.5);S_(g,'M0 0L18 14',0,17);S_(g,'M0 0L18 14',0,12,'#5a6268');S_(g,'M18 14L40 4',0,14);S_(g,'M18 14L40 4',0,9,'#8a9298');El(g,18,14,6.5,6.5,'#3a4046',2.4);if(c){S_(g,'M36 -4L58 -8L60 6L40 12Z','#3a4046');El(g,59,-1,5+c*3,6+c*3,'#ff5a3a',0);El(g,59,-1,3,4,'#fff',0)}else{g.translate(48,1);g.rotate(p.t);El(g,0,0,14,14,'#b8c0c4',2.4);for(let i=0;i<10;i++){const a=i/10*PI*2;S_(g,`M${cos(a)*13} ${sin(a)*13}L${cos(a+.2)*19} ${sin(a+.2)*19}L${cos(a+.42)*13} ${sin(a+.42)*13}Z`,'#b8c0c4',1.4)}El(g,0,0,4,4,'#3a4046',2);blood(g,[[6,-5,4]])}g.restore();g.restore()}],
 /* Chúa Tể Dị Biến: núi xác người biết đi */
 over:[(g,p)=>{const c=p.cast||0,b=p.bob*1.2,L=p.leg;El(g,50,112,58,8,'#00000088',0);g.save();g.lineJoin=g.lineCap='round';
  limb(g,[[28,78-b],[18-L*6,94],[20-L*10,106]],19,'#54403e');limb(g,[[66,80-b],[74+L*6,94],[70+L*10,106]],20,'#6a504c');for(const x of[20-L*10,70+L*10])for(let i=-1;i<2;i++)S_(g,`M${x+i*7} 106L${x+i*9} 113`,0,5,'#c9c0a0');g.translate(0,-b);
  limb(g,[[14,30],[-12,52-c*20],[-8+p.arm*8,90-c*74]],17,'#54403e');for(let i=-1;i<2;i++)S_(g,`M${-8+p.arm*8+i*6} ${92-c*78}L${-8+p.arm*8+i*9} ${103-c*92}`,0,5,'#c9c0a0');
  const q=S_(g,'M0 44C-4 10 22 -14 52 -14C86 -14 104 14 100 46C100 74 84 94 52 94C20 94 2 74 0 44Z','#7a5a56');shade(g,q,'M-20 -20H34C8 12 10 66 40 98H-20Z');
  const cp=['#8a7a6a','#7a8a70','#9a7a78','#6a7a78'];let s=31;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<17;i++){const a=r()*PI*2,d=.35+r()*.58,x=50+cos(a)*44*d,y=42+sin(a)*44*d;if(abs(x-60)<20&&abs(y-58)<16)continue;const z=4.6+r()*2.8,k=cp[i%4];S_(g,`M${x} ${y}q${(r()-.5)*24} ${12+r()*8} ${(r()-.5)*30} ${14+sin(p.w+i)*3}`,0,5);S_(g,`M${x} ${y}q${(r()-.5)*14} ${10} ${(r()-.5)*22} ${13+sin(p.w+i)*3}`,0,3,k);El(g,x,y,z,z*1.1,k,1.6);El(g,x-z*.35,y-1,z*.24,z*.3,'#0c0b0d',0);El(g,x+z*.35,y-1,z*.24,z*.3,'#0c0b0d',0);El(g,x,y+z*.45,z*.28,z*.42+(p.hit?1:0),'#200608',0)}
  const j=(p.hit?10:3)+c*6;S_(g,`M34 52C44 44 76 44 86 52C88 ${66+j} 74 ${78+j} 60 ${78+j}C44 ${78+j} 32 ${66+j} 34 52Z`,'#240408',3);teeth(g,36,52,84,52,9,12);teeth(g,40,72+j,80,72+j,8,-11);El(g,60,62+j*.5,8+c*3,6+c*3,'#ff5a2a',0);El(g,60,62+j*.5,4,3,'#ffe27a',0);
  S_(g,'M44 6C38 -22 54 -34 70 -32C88 -30 94 -14 86 4L66 14Z','#8a6a64');S_(g,`M56 0L84 -4L${82} ${6+j*.6}L62 ${10+j*.6}Z`,'#240408',2);teeth(g,57,0,83,-4,7,6);eye(g,60,-14,4.6,'#ffb03a');eye(g,78,-15,4,'#ffb03a');eye(g,69,-22,2.6);S_(g,'M50 -4C46 -14 48 -22 54 -28',0,3,'#4a2a2e');
  for(const d of['M46 -18L34 -34L50 -28Z','M56 -29L50 -34L63 -32Z','M68 -31L70 -34L76 -31Z','M82 -26L95 -34L89 -18Z'])S_(g,d,'#d8d0b4',2.2);
  limb(g,[[88,30],[112,50-c*30],[108-p.arm*14,88-c*82-p.arm*4]],21,'#8a6a64');for(let i=-1;i<3;i++)S_(g,`M${108-p.arm*14+i*6} ${90-c*88}L${110-p.arm*14+i*10} ${106-c*108}`,0,6,'#d8d0b4');blood(g,[[24,60,8],[84,24,7],[50,20,6]]);g.restore()}]});
/* hóa điên cho boss mới: da nứt lửa, mỗi con mọc thêm một thứ */
const boss2x=k=>(g,p)=>{g.lineJoin=g.lineCap='round';const w=sin(p.w)*5;
 if(k==='crawl')for(const[x,r]of[[16,-.5],[36,-.1],[56,.25]])S_(g,`M${x} 56C${x+r*20+w} 34 ${x+r*50-w} 20 ${x+r*46} 2L${x+r*46+6} 14Z`,'#c9c0a0',2.2);
 if(k==='over')for(const[x,y,a]of[[6,10,-.8],[20,-8,-.4],[92,0,.6]]){g.save();g.translate(x,y);g.rotate(a);S_(g,`M-8 0L${w*.5} -30L8 0Z`,'#d8d0b4',2.4);g.restore()}
 FOEART[k][0](g,p);g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#c0101a40';g.fillRect(-60,-60,260,240);g.restore();
 ({crawl(){crk(g,'M14 60L24 70L18 84M46 54L54 66L48 80M70 56L64 70')},scream(){crk(g,'M40 40L46 52L38 64M60 38L56 50');El(g,64,30,16,18,'#ff3a2a33',0)},necro(){crk(g,'M34 60L30 76L36 92M66 60L70 78L64 94');for(let i=0;i<4;i++){const a=p.w+i*PI/2;skullS(g,50+cos(a)*46,50+sin(a)*14,6,'#b8ffcc')}},zero(){crk(g,'M30 34L38 46L30 54M70 30L66 44');for(const d of['M26 34L6 14L-4 24','M34 26L20 2L8 4'])S_(g,d,0,5.5),S_(g,d,0,3,'#8a9298')},over(){crk(g,'M10 40L22 50L14 66L26 80M92 40L84 54L92 68M40 6L46 20');El(g,60,60,30,24,'#ff5a2a33',0)}})[k]?.()};
Object.assign(HP_,{crawl:[94,24,1.05],scream:[64,-12,1],necro:[56,2,1],zero:[62,-8,1],over:[70,-30,1.1]});
for(const k of['crawl','scream','necro','zero','over'])FA[k]=[(g,p)=>{FOEART[k][0](g,p);const h=HP_[k];if(!LE)return;g.save();g.translate(h[0],h[1]-(p.bob||0));g.scale(h[2],h[2]);g.translate(-56,LE==='bi'?-14:-10);HAT[FEST[LE].hat](g,p);g.restore()}];
const BSZ={crawl:142,scream:150,necro:160,zero:160,over:205};
/* ---- chiêu: w = giây gồng (có vòng cảnh báo), p2 = chỉ khi hóa điên ---- */
const near=(x,y,r,f)=>{for(const u of B.units)if(u.hp>0&&hypot(u.x-x,(u.y-y)*DY)<r)f(u)},push=(u,d)=>{u.x=max(0,u.x-d)},crowd=()=>{let b=null,m=0;for(let i=0;i<14&&B.units.length;i++){const a=B.units[floor(random()*B.units.length)];if(a.x<20||a.hp<=0)continue;let c=0;for(const u of B.units)if(dist(a,u)<60)c++;if(c>m){m=c;b=a}}return b};
const tele=(x,y,r,w,line)=>ev('tele',x,y,{r,w,line:line?1:0});
const spawnN=(e,k,n,m=8,x)=>{for(let j=0;j<n;j++)addFoe(k,rnd(0,4),x??e.x+rnd(-24,24),max(1,B.q.pack/m))};
const SK_={
 birth:{w:.9,n:'Mẹ Bầy đẻ thêm xác sống!',f(e){spawnN(e,'walk',min(10,3+B.s*.6));if(B.s>4)spawnN(e,'run',2);ev('quake',e.x,e.y)}},
 wail:{w:.8,p2:1,n:'Tiếng thét của Mẹ Bầy!',aim(e){tele(e.x,e.y,180,.8)},f(e){near(e.x,e.y,180,u=>{u.st=1.5});spawnN(e,B.s>4?'run':'walk',min(8,2+B.s*.4),9);ev('scream',e.x,e.y)}},
 slam:{w:.7,n:'Đồ Tể bổ dao!',aim(e){tele(e.x-34,e.y,72,.7)},f(e,dm){near(e.x-34,e.y,72,u=>{wound(u,e.d*1.7*dm,'boom');push(u,30)});ev('quake',e.x-34,e.y)}},
 charge:{w:.6,p2:1,n:'Đồ Tể lao tới!',aim(e){tele(e.x-90,e.y,40,.6,1)},f(e){e.chg=.75;e.cn=(e.cn||0)+1;ev('scream',e.x,e.y)}},
 spew:{w:.7,n:'Chúa Dịch phun axit!',aim(e){tele(e.x-70,e.y,60,.7,1)},f(e,dm){for(const u of B.units)if(u.x<e.x&&e.x-u.x<140&&abs(u.y-e.y)<.9)wound(u,e.d*2.3*dm,'acid');B.zones.push({k:'acid',x:max(30,e.x-80),y:e.y,r:28,l:4,d:e.d*.4*dm});ev('acid',e.x-28,e.y)}},
 rain:{w:.9,p2:1,n:'Mưa axit!',f(e,dm){for(let j=0;j<5;j++){const u=crowd();B.zones.push({k:'acid',x:u?u.x+rnd(-20,20):rnd(40,max(60,e.x)),y:u?u.y:rnd(0,4),r:30,l:5,d:e.d*.5*dm})}ev('scream',e.x,e.y)}},
 leap:{w:.8,n:'Kẻ Bò nhảy bổ xuống!',aim(e){const u=crowd();e.tx=clamp(u?u.x:e.x-120,80,e.x);e.ty=u?u.y:e.y;tele(e.tx,e.ty,62,1.3)},f(e){e.lp=.55;e.fx=e.x;e.fy=e.y}},
 devour:{w:.5,n:'Kẻ Bò nuốt sống lính!',f(e){let n=0;const U=B.units.filter(u=>u.hp>0&&dist(u,e)<90).sort((a,b)=>dist(a,e)-dist(b,e));for(const u of U)if(n++<(e.p2?7:4)){wound(u,1e9,'melee');e.hp=min(e.p2?e.mx*.5:e.mx,e.hp+e.mx*.012)}if(n)ev('burst',e.x-20,e.y,20)}},
 shriek:{w:.8,n:'Nữ Thét gào lên!',aim(e){tele(e.x-100,e.y,100,.8,1)},f(e,dm){for(const u of B.units)if(u.x<e.x&&e.x-u.x<220&&abs(u.y-e.y)<1.3){u.st=1.3;wound(u,e.d*.7*dm,'thunder')}ev('wave',e.x,e.y,220)}},
 blink:{w:.4,n:'Nữ Thét biến mất...',f(e){ev('rise',e.x,e.y);e.y=clamp(e.y+(e.y>2.2?-1:1)*rnd(1,1.7),1.4,3.2);e.x=max(90,e.x-60);ev('rise',e.x,e.y);near(e.x,e.y,50,u=>{u.st=.8})}},
 swarm:{w:.8,p2:1,n:'Bầy quạ theo tiếng thét!',f(e){spawnN(e,'crow',min(12,5+B.s*.3),9);ev('scream',e.x,e.y)}},
 raise:{w:1,n:'Kẻ Gọi Hồn dựng xác chết dậy!',f(e){const D=B.dead.splice(-min(14,4+floor(B.s*.35)));for(const[x,y]of D){tele(x,y,14,.3);addFoe('walk',y,x,max(1,B.q.pack/8));ev('rise',x,y)}if(D.length<4)spawnN(e,'walk',5)}},
 ward:{w:.8,n:'Kẻ Gọi Hồn hồi máu cả bầy!',f(e){for(const o of B.foes)if(!o.boss&&dist(o,e)<170){o.hp=min(o.mx*1.4,o.hp+o.mx*.5);ev('heal',o.x,o.y)}ev('wave',e.x,e.y,170,1)}},
 bolts:{w:.8,p2:1,n:'Hồn ma truy sát!',f(e,dm){for(let j=0;j<7;j++){const u=crowd();if(u){ev('bolt2',e.x,e.y,{x:u.x,y:u.y});near(u.x,u.y,20,o=>wound(o,e.d*1.6*dm,'burn'))}}}},
 laser:{w:1,n:'Mẫu Thử nạp laser!',aim(e){const u=crowd();e.ty=u?u.y:e.y;tele(e.x/2,e.ty,e.x/2,1,1)},f(e,dm){for(const u of B.units)if(u.x<e.x&&abs(u.y-e.ty)<.42)wound(u,e.d*3*dm,'burn');ev('laser',e.x,e.y,{x:0,y:e.ty});gate(12*dm,{y:e.ty})}},
 missile:{w:.4,n:'Tên lửa!',f(e,dm){for(let j=0;j<(e.p2?6:4);j++){const u=crowd();if(u)B.bombs.push({x:u.x+rnd(-16,16),y:u.y,l:1,r:34,d:e.d*1.8*dm}),tele(u.x,u.y,34,1)}}},
 emp:{w:.9,p2:1,n:'Xung điện! Nhà tê liệt 4 giây',f(e){B.horn+=4;B.emp=4;ev('wave',e.x,e.y,260,2)}},
 stomp:{w:.9,n:'Chúa Tể giậm chân!',aim(e){tele(e.x-20,e.y,150,.9)},f(e,dm){near(e.x-20,e.y,150,u=>{wound(u,e.d*1.1*dm,'boom');push(u,54);u.st=.7});ev('quake',e.x,e.y)}},
 hurl:{w:.9,n:'Chúa Tể ném xác vào rào!',aim(){tele(16,2,50,.9)},f(e,dm){for(let j=0;j<3;j++){ev('bolt2',e.x,e.y-.8,{x:10,y:rnd(.6,3.4),k:1});addFoe('walk',rnd(.4,3.6),70+rnd(-10,20),max(1,B.q.pack/10))}gate(26*dm,{y:2})}},
 absorb:{w:.8,n:'Chúa Tể nuốt đồng loại để hồi máu!',f(e){let n=0;for(const o of B.foes)if(o!==e&&!o.boss&&o.hp>0&&dist(o,e)<150&&n<12){n++;o.hp=0;ev('burst',o.x,o.y,14)}e.hp=min(e.p2?e.mx*.5:e.mx,e.hp+e.mx*.008*n)}},
 horde:{w:1.1,p2:1,n:'Cả bầy dị biến kéo tới!',f(e){for(const k of['run','armor','crow','spit','bloat'])spawnN(e,k,2,10,FW+12);ev('scream',e.x,e.y)}}};
const BK_={mother:['birth','wail'],butcher:['slam','charge'],plague:['spew','rain'],crawl:['leap','devour'],scream:['shriek','blink','swarm'],necro:['raise','ward','bolts'],zero:['laser','missile','emp'],over:['stomp','hurl','absorb','horde']};
const BNM={mother:'Mẹ Bầy',butcher:'Đồ Tể',plague:'Chúa Dịch',crawl:'Kẻ Bò',scream:'Nữ Thét',necro:'Kẻ Gọi Hồn',zero:'Mẫu Thử Số 0',over:'Chúa Tể Dị Biến'};if(LE==='noel')BNM.butcher='Đồ Tể Noel';
// boss của từng đêm theo cốt truyện; từ đêm 31 là các boss cũ mang hào quang đột biến
const BT='mother crawl scream mother scream crawl plague mother crawl butcher plague scream crawl plague mother necro scream butcher necro zero crawl mother zero plague butcher necro scream zero necro over'.split(' '),BALL=Object.keys(BNM),bossAt=s=>s<=30?BT[s-1]:s%10===0?['over','zero','butcher'][(s/10)%3]:BALL[(s*5+3)%7];
function bossAI(e,dt,v){const dm=1-.08*L('bweak');
 if(e.chg>0){e.chg-=dt;e.mv=1;e.x=max(70,e.x-210*dt);for(const u of B.units)if(u.hp>0&&u.ch!==e.cn&&dist(u,e)<e.r+20){u.ch=e.cn;push(u,46);u.st=.5;wound(u,e.d*2*dm,'boom')}return}
 if(e.lp>0){e.lp-=dt;const q=clamp(1-e.lp/.55,0,1);e.x=e.fx+(e.tx-e.fx)*q;e.y=clamp(e.fy+(e.ty-e.fy)*q,1,3.3);e.z=sin(q*PI)*90;if(e.lp<=0){e.z=0;e.atk=.4;near(e.x,e.y,62,u=>{wound(u,e.d*1.8*dm,'boom');push(u,24);u.st=.6});ev('quake',e.x,e.y)}return}
 if(e.wind>0){e.wind-=dt*v;if(e.wind<=0){e.wind=0;e.atk=.4;SK_[e.wk].f(e,dm)}return}
 if(e.x<FW-30&&(e.sk_-=dt*v)<=0){const P=BK_[e.k].filter(k=>!SK_[k].p2||e.p2);if(e.fresh2){e.si=P.length-1;e.fresh2=0}else e.si=((e.si??-1)+1)%P.length;e.wk=P[e.si];const S1=SK_[e.wk];e.wind=S1.w;e.sk_=e.p2?6.2:8.5;S1.aim?.(e);ev('say',0,0,S1.n);ev('cast',e.x,e.y);return}
 let nr=0;for(const u of B.units)if(u.hp>0&&dist(u,e)<e.r+16){nr=1;break}
 if(nr&&e.x<FW-14||e.x<=24){if((e.cd-=dt*v)<=0){e.cd=e.f.cd;e.atk=.4;if(nr){let c=0;for(const u of B.units)if(u.hp>0&&dist(u,e)<e.r+22&&c++<10)wound(u,e.d*dm,'bite',e)}else gate(25*dm,e)}if(nr&&e.x>24){e.x-=e.f.sp*.35*v*dt;e.mv=1}}else{e.x-=(e.x>FW-14?26:e.f.sp*v*e.sw)*dt;e.mv=1}}
function bombs_(dt){if(B.emp>0)B.emp-=dt;for(const b of B.bombs)if((b.l-=dt)<=0){near(b.x,b.y,b.r,u=>wound(u,b.d,'boom'));ev('boom',b.x,b.y,b.r,'rocket')}if(B.bombs.length)B.bombs=B.bombs.filter(b=>b.l>0)}
