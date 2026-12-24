'use strict';
const $=i=>document.getElementById(i),rnd=(a,b)=>a+random()*(b-a),clamp=(x,a,b)=>max(a,min(b,x));
const fmt=n=>{if(n<10000)return String(floor(n));const e=min(8,floor(Math.log10(n)/3+1e-9)),m=n/pow(1000,e);return m.toFixed(m<10?2:m<100?1:0)+['','K','M','B','T','aa','ab','ac','ad'][e]};
const vn=x=>String(round(x*100)/100).replace('.',',');

/* ========== 1. SỐ LIỆU GAME (chỉnh cân bằng ở đây) ========== */
const H_={ // m: số người mỗi đợt ở cấp 1 (mỗi cấp thêm 1), ev: cứ mấy đợt mới ra, r: tầm bắn, aoe: nổ lan, adj: thưởng xếp cạnh
 dan:{n:'Lều sống sót',u:'Người sống sót',c:3,m:2,hp:24,d:5,cd:.9,sp:27,adj:'+1 người với mỗi Lều kề bên.'},
 bow:{n:'Chòi canh',u:'Xạ thủ',c:8,m:1,hp:20,d:8,cd:1,sp:24,r:105,shot:'gun',adj:'+1 người nếu ô ngay bên phải là Đồn khiên hoặc Gara.'},
 war:{n:'Đồn chống bạo động',u:'Lính khiên',c:14,m:1,hp:95,d:10,cd:1,sp:23,adj:'+1 người với mỗi Đồn ngay trên hoặc ngay dưới.'},
 mage:{n:'Xưởng bom xăng',u:'Thợ ném bom',c:26,m:1,hp:26,d:15,cd:2,sp:24,r:80,aoe:24,mg:1,shot:'fire',adj:'+1 người nếu không có Xưởng bom nào kề bên.'},
 church:{n:'Trạm y tế',u:'Quân y',c:22,m:1,hp:40,d:6,cd:1.3,sp:24,r:80,shot:'gun',heal:14,adj:'+1 người nếu có Đồn khiên kề bên.'},
 knight:{n:'Gara mô tô',u:'Tay đua',c:45,m:1,hp:140,d:28,cd:.8,sp:62,adj:'Học "Đổ xăng ké" để được thưởng.'},
 arch:{n:'Ổ rocket',u:'Lính rocket',c:90,m:1,hp:55,d:60,cd:2.6,sp:20,r:125,aoe:36,mg:1,shot:'rocket',adj:'Học "Hỏa lực dồn" để được thưởng.'}};
const HK=Object.keys(H_);
/* nhà tiến hóa: tới cấp đủ thì chọn 1 trong 2. Các số nhân vào chỉ số gốc của lính, m nhân số người ra mỗi đợt */
const EVO={
 dan:[{n:'Dân quân',e:'Người cầm rìu cứu hỏa: sát thương x2,5, máu x2.',d:2.5,hp:2},{n:'Khu định cư',e:'Mỗi đợt đông hơn 60%.',m:1.6}],
 bow:[{n:'Bắn tỉa',e:'Tầm bắn x1,8, mỗi phát mạnh x5, nhắm tinh nhuệ và boss trước. Bắn chậm.',r:1.8,d:5,cd:2.4,snipe:1},{n:'Súng máy',e:'Xả đạn nhanh gấp 4, mỗi viên yếu đi một nửa.',cd:.25,d:.5}],
 war:[{n:'Đội búa tạ',e:'Đánh mạnh x4 và làm choáng zombie 0,8 giây.',d:4,cd:1.3,stun:.8},{n:'Tường khiên',e:'Máu x2,6, trả lại 50% sát thương phải nhận.',hp:2.6,thorn:.5}],
 mage:[{n:'Súng phun lửa',e:'Tầm ngắn, phun lửa liên tục vào đám đông.',flame:1,r:.65,cd:.2,d:.42,aoe:.75},{n:'Bom cháy dai',e:'Nổ rộng hơn 35% và để lại vũng lửa 4 giây.',d:1.3,aoe:1.35,pool:1}],
 church:[{n:'Bác sĩ dã chiến',e:'Mỗi lần hồi máu cho 3 người, hồi nhiều gấp đôi.',heal:2,tri:1},{n:'Thuốc kích thích',e:'Người đứng gần đánh nhanh hơn 40%.',stim:1}],
 knight:[{n:'Xe bọc thép',e:'Máu x2,5, sát thương x1,5, cú húc nào cũng hất lùi zombie.',hp:2.5,d:1.5,push:1},{n:'Đội đua điên',e:'Đông hơn 60%, chạy nhanh hơn 25%.',m:1.6,sp:1.25}],
 arch:[{n:'Tên lửa hạng nặng',e:'Vùng nổ rộng x1,7, sát thương x2,4.',aoe:1.7,d:2.4,cd:1.3},{n:'Giàn phóng loạt',e:'Mỗi lần bắn 3 quả vào 3 chỗ.',tri:1,d:.7}]};
const DC={},dOf=(k,e)=>e>=0?DC[k+e]??=(()=>{const D={...H_[k]},V=EVO[k][e];for(const j of['hp','d','cd','r','sp','aoe','heal'])if(V[j]&&D[j])D[j]*=V[j];D.V=V;return D})():H_[k];
const evoLv=()=>10-L('evo');
/* bẫy đặt trên đường, mở dần theo số đêm đã qua */
const TR_={
 wire:{n:'Dây thép gai',c:5,from:1,rx:26,e:'Zombie bước vào bị chậm hơn nửa và chảy máu.'},
 mine:{n:'Mìn',c:8,from:3,rx:11,e:'Zombie giẫm lên là nổ tung cả đám.'},
 gas:{n:'Vũng xăng',c:11,from:5,rx:34,e:'Chạm vào vũng để châm lửa, bom và lửa cũng làm nó bén.'}};
/* zombie tinh nhuệ */
const EL_=[null,{k:'heal',n:'Kẻ chữa lành',c:'#6ae07a',e:'hồi máu cho cả bầy'},{k:'hide',n:'Kẻ tàng hình',c:'#7ab8ff',e:'súng không thấy cho tới khi lại gần'},{k:'rage',n:'Kẻ cuồng nộ',c:'#ff5a3a',e:'cả bầy quanh nó nhanh hơn'},{k:'split',n:'Kẻ phân thân',c:'#c07aff',e:'chết là tách thành cả đám'},{k:'gift',n:'Kẻ ôm quà',c:'#ffd65a',e:'hạ nó để cướp quà và kẹo'}];
/* đêm đặc biệt */
const SN_={
 run:{n:'Đêm săn mồi',e:'Chỉ toàn Kẻ chạy'},crow:{n:'Đêm quạ',e:'Chỉ toàn Quạ biến dị, bay qua đầu lính'},dark:{n:'Đêm mất điện',e:'Súng chỉ bắn được chỗ đèn pha rọi tới'},
 few:{n:'Đêm thiếu gỗ',e:'Chỉ xây được 8 nhà, giá nâng nhà giảm 45%'},elite:{n:'Đêm tinh nhuệ',e:'Zombie tinh nhuệ đông gấp đôi'},toxic:{n:'Đêm dịch hạch',e:'Toàn Xác sưng và Kẻ phun axit'}};
Object.assign(SN_,{fog:{n:'Đêm sương mù',e:'Súng bắn gần hơn 40%, Kẻ chạy lần đầu xuất hiện'},grave:{n:'Đêm gọi hồn',e:'Cứ 8 giây, xác chết lại đứng dậy'},blood:{n:'Mưa máu',e:'Zombie cắn đau hơn 20% và kéo tới đông hơn'},all:{n:'Cơn bão trước trận cuối',e:'Mọi loại zombie cùng kéo tới, dày đặc'}});
// đêm đặc biệt theo cốt truyện, từ đêm 31 thì xoay vòng
const SNS={5:'fog',9:'elite',12:'crow',14:'dark',17:'grave',18:'toxic',22:'blood',24:'run',25:'elite',27:'few',29:'all'},SNK=['run','crow','dark','few','elite','toxic','fog','grave','blood'],snOf=s=>{if(s<=30)return SNS[s]||'';const m=s%5;return s%10===0||m!==4&&m!==2?'':SNK[(floor(s/5)*2+(m===4?0:-1))%9]};
/* thẻ: qua mỗi đêm mới được chọn 1 trong 3, giữ mãi */
const CARD={
 might:{n:'Dao mài sẵn',ic:'sword',max:0,e:'Sát thương cả đội +8%.'},tough:{n:'Quen đòn',ic:'shield',max:0,e:'Máu cả đội +10%.'},gate:{n:'Hàn thêm thép',ic:'gate',max:0,e:'Máu rào chắn +12%.'},
 quick:{n:'Băng đạn lớn',ic:'bullet',max:5,e:'Cả đội đánh nhanh hơn 7%.'},loot:{n:'Túi không đáy',ic:'bag',max:5,e:'Vật tư từ zombie +10%.'},stock:{n:'Kho giấu',ic:'coin',max:5,e:'Vào trận thêm 6 vật tư.'},
 twin:{n:'Súng hai nòng',ic:'bow',max:1,need:'bow',e:'Xạ thủ bắn 2 viên vào 2 con, mỗi viên yếu đi 30%.'},pierce:{n:'Đạn xuyên',ic:'bow',max:2,need:'bow',e:'Đạn xuyên trúng thêm 1 con phía sau.'},
 crowd:{n:'Chen chúc',ic:'dan',max:1,e:'Lều ra gấp đôi người, nhưng máu họ giảm nửa.'},thorn:{n:'Khiên gai',ic:'war',max:3,need:'war',e:'Lính khiên trả lại 25% sát thương phải nhận.'},
 fire:{n:'Xăng đặc',ic:'mage',max:3,need:'mage',e:'Vùng nổ của bom xăng và rocket rộng thêm 18%.'},trap:{n:'Tay thợ gài',ic:'bomb',max:3,e:'Bẫy mạnh hơn 40% và rẻ hơn 15%.'},
 vamp:{n:'Máu trả máu',ic:'drum',max:3,e:'Người đánh gần hồi máu bằng 12% sát thương gây ra.'},hunt:{n:'Thợ săn',ic:'crack',max:4,e:'Sát thương lên tinh nhuệ và boss +25%.'},
 second:{n:'Chưa gục đâu',ic:'plus',max:3,e:'12% người ngã xuống đứng dậy với nửa máu.'},early:{n:'Kèn sớm',ic:'radio',max:3,e:'Các đợt ra quân nhanh hơn 5%.'},
 glass:{n:'Liều mạng',ic:'flame',max:1,e:'Sát thương cả đội +35%, nhưng máu giảm 25%.'},heavy:{n:'Giáp nặng',ic:'home',max:1,e:'Máu cả đội +40%, nhưng đi chậm hơn 25%.'},
 last:{n:'Đường cùng',ic:'skull',max:1,e:'Rào còn dưới 40% máu thì cả đội đánh nhanh hơn 50%.'}};
/* vai trò khi chơi chung: chỉ có tác dụng trong phòng */
const ROLE={eng:{n:'Kỹ sư',e:'Xây và nâng nhà rẻ hơn 12%'},trap:{n:'Thợ gài',e:'Bẫy rẻ hơn 40% và mạnh hơn 30%'},cmd:{n:'Chỉ huy',e:'Lệnh bạn bấm hồi nhanh hơn 35%'},sup:{n:'Hậu cần',e:'Nhận vật tư nhiều hơn 15%'}};
const SAY=['Cứu hàng này!','Xây thêm nhà đi','Đừng nâng vội','Dùng lệnh đi!','Boss kìa!','Hay quá!'],PCOL=['#ff8a3a','#5ab8ff','#b88aff','#7ad05a'],INC=[1,.75,.62,.54];
// W: người đang ra lệnh (ô số 0 là chủ phòng), PN: số người đang ở trong trận
let W=0,stash=0;const rl=w=>B?.P?.[w??W]?.role||'',PN=()=>B?.P?B.P.filter(p=>p&&!p.off).length||1:1;
const C=k=>(B&&B.cards||S.cards)[k]||0,pend=()=>max(0,S.clear-S.picks);
function offer(){let z=(S.sd*7919+S.picks*104729+17)>>>0;const r=()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296},P=Object.keys(CARD).filter(k=>(!CARD[k].max||(S.cards[k]||0)<CARD[k].max)&&(!CARD[k].need||S.lv[CARD[k].need]));for(let i=P.length;--i;){const j=floor(r()*(i+1));[P[i],P[j]]=[P[j],P[i]]}return P.slice(0,3)}
function takeCard(k){if(!pend()||k&&!offer().includes(k))return 0;S.picks++;if(k)S.cards[k]=(S.cards[k]||0)+1;else S.xu+=skipXu();save();return 1}
const skipXu=()=>40+S.clear*25;
const F_={ // ph: phần sát thương đạn/gậy phải nhận; pk: cỡ bầy; x: xu mỗi con
 walk:{n:'Xác sống',from:1,hp:20,d:4.5,sp:15,cd:1,x:1,w:6,s:36,pk:1},
 run:{n:'Kẻ chạy',from:5,hp:14,d:5,sp:36,cd:.7,x:1,w:2.6,s:35,pk:.8},
 crow:{n:'Quạ biến dị',from:11,hp:11,d:3.5,sp:28,cd:1,x:1,w:2,s:32,fly:1,pk:.7},
 armor:{n:'Xác bọc sắt',from:6,hp:52,d:8,sp:12,cd:1.4,x:3,w:2,s:41,ph:.45,pk:.4},
 spit:{n:'Kẻ phun axit',from:14,hp:26,d:7,sp:14,cd:1.9,x:2,w:2,s:38,r:85,pk:.45},
 bloat:{n:'Xác sưng',from:12,hp:60,d:9,sp:13,cd:1.3,x:3,w:1.8,s:42,boom:30,pk:.35}};
const BOSS=BALL.map(k=>({k,n:BNM[k]}));
// T: giây đếm ngược tới boss. Boss tới cũng là lúc địch hết viện binh: hạ boss là thắng, zombie còn lại chết theo. Đêm 10, 20, 30... là boss lớn
const isBig=s=>s%10===0,bossOf=s=>{const k=bossAt(s);return{k,n:BNM[k]+(s>30?' Đột Biến':'')}};
const DEN=s=>1+1.15*clamp((s-3)/9,0,1); // zombie đông dần, vật tư và xu mỗi con giảm bớt cho cân
// sau đêm 20 zombie mạnh lên chậm lại để đi hết 30 đêm được mà không phải cày quá lâu
const ES=s=>s<=20?s:20+(s-20)*.6;
const SC_=s=>({hp:pow(1.142,ES(s)-1)*(1+2.3*clamp((s-2)/9,0,1))*([.8,.92][s-1]||1),d:pow(1.09,ES(s)-1)*(1+1.2*clamp((s-2)/9,0,1))*([.8,.92][s-1]||1),boss:2500*pow(1.24,ES(s)-1)*min(1,.16+.1*s)*(isBig(s)?2.2:1),pack:(2.5*pow(1.17,ES(s)-1)+s*1.35)*DEN(s),x:1/pow(DEN(s),.6),T:min(120,56+(s-1)*7)});

/* ---- thời tiết và hiện tượng siêu nhiên: g=1 lợi, g=-1 hại, g=0 hai mặt ---- */
const E_={
 sun:{n:'Nắng gắt',g:1,t:22,w:3,e:'Zombie cháy da, mất máu dần và đi chậm 15%'},
 rain:{n:'Mưa lớn',g:0,t:24,w:3,e:'Zombie sa lầy chậm 30%, bom xăng yếu đi 40%'},
 storm:{n:'Bão giông',g:0,t:22,w:3,e:'Sét đánh bầy zombie, quân ta bị gió cản chậm 25%'},
 fog:{n:'Sương mù dày',g:-1,t:20,w:2.4,e:'Tầm bắn của quân ta giảm 40%'},
 moon:{n:'Trăng máu',g:0,t:22,w:2,s:1,e:'Zombie mạnh hơn 30% và nhanh hơn 20%, nhưng xu nhân đôi'},
 grave:{n:'Mồ mả trỗi dậy',g:-1,t:18,w:2,s:1,e:'Cứ 6 giây, xác chết giữa sân lại đứng dậy'},
 ghost:{n:'Vong hồn báo oán',g:1,t:22,w:2,s:1,e:'Người ngã xuống hóa hồn ma và đánh tiếp'},
 light:{n:'Luồng sáng lạ',g:1,t:17,w:2,s:1,e:'Quân ta hồi máu liên tục, rào chắn được vá'},
 time:{n:'Thời gian ngưng đọng',g:1,t:8,w:1.6,s:1,e:'Toàn bộ zombie đứng im'},
 whisper:{n:'Tiếng thì thầm',g:-1,t:17,w:1.8,s:1,e:'Quân ta hoảng loạn, sát thương giảm 30%'},
 santa:{n:'Xe tuần lộc phát quà',g:1,t:15,w:5,f:1,e:'Quà rơi khắp nơi: vật tư, kẹo và thuốc hồi máu'},
 blizz:{n:'Bão tuyết',g:0,t:22,w:4,f:1,e:'Zombie cóng chân chậm 40%, quân ta chậm 15%'},
 phao:{n:'Pháo hoa đêm giao thừa',g:1,t:18,w:5,f:1,e:'Pháo hoa nổ liên tục giữa bầy zombie'},
 lixi:{n:'Mưa lì xì',g:1,t:15,w:5,f:1,e:'Lì xì rơi từ trên trời: vật tư và kẹo'},
 hoima:{n:'Đêm hội ma',g:-1,t:18,w:5,f:1,e:'Quạ kéo tới từng đàn, nhưng con nào cũng ngậm kẹo'},
 den:{n:'Thả đèn trời',g:1,t:20,w:5,f:1,e:'Đèn trời sáng rực, cả đội hồi máu liên tục'},
 drop:{n:'Thùng hàng từ trên trời',g:1,t:16,w:2,e:'Ba thùng vật tư rơi xuống lần lượt'}};

/* ---- cây kỹ năng: ô chỉ hiện khi đã học ô cha ---- */
const N={
 rep:{n:'Gọi thêm người',x:4,y:3,ic:'dan',max:8,c:3,g:2.9,e:l=>`Mỗi Lều cho thêm ${l} người mỗi đợt.`},
 bow:{n:'Chòi canh',x:4,y:2,p:'rep',ic:'H',max:1,c:18,g:1,e:()=>'Mở nhà ra Xạ thủ: vừa đi vừa bắn. '+H_.bow.adj},
 lone:{n:'Sói đơn độc',x:3,y:2,p:'bow',ic:'bow',max:5,c:30,g:2.1,e:l=>`Chòi canh không có Chòi nào kề bên: +${l} người mỗi đợt.`},
 bowd:{n:'Đạn cháy',x:2,y:2,p:'lone',ic:'bullet',max:8,c:45,g:1.8,e:l=>`Sát thương của Xạ thủ +${l*35}%.`},
 war:{n:'Đồn chống bạo động',x:5,y:2,p:'bow',ic:'H',max:1,c:60,g:1,e:()=>'Mở nhà ra Lính khiên: máu dày, đi đầu chắn đòn. '+H_.war.adj},
 f_war:{n:'Kỷ luật thép',x:6,y:2,p:'war',ic:'war',max:8,c:50,g:1.7,e:l=>`Máu của Lính khiên +${l*30}%.`},
 wk:{n:'Đội thợ',x:5,y:1,p:'war',ic:'wrench',max:5,c:70,g:2.2,e:l=>`${l} người thợ tự nâng nhà miễn phí trong trận, chỉ nâng nhà có giá trong hạn mức.`},
 wmax:{n:'Hạn mức thợ',x:6,y:1,p:'wk',ic:'up',max:0,c:55,g:1.45,e:l=>`Thợ nâng được nhà có giá tới ${wcap(l)} vật tư.`},
 insp:{n:'Lóe sáng',x:7,y:1,p:'wmax',ic:'bulb',max:3,c:260,g:2.6,e:l=>`Mỗi giây, mỗi thợ có ${l}% cơ hội nâng miễn phí một nhà bất kỳ, giá nào cũng được.`},
 mage:{n:'Xưởng bom xăng',x:4,y:1,p:'bow',ic:'H',max:1,c:140,g:1,e:()=>'Mở nhà ra Thợ ném bom: lửa cháy lan, đốt xuyên Xác bọc sắt. '+H_.mage.adj},
 well:{n:'Đa năng',x:3,y:1,p:'mage',ic:'mage',max:3,c:110,g:2.2,e:l=>`Xưởng bom xăng: +${l} người với mỗi 2 loại nhà khác nhau kề bên.`},
 f_mage:{n:'Thùng xăng nổ',x:2,y:1,p:'well',ic:'barrel',max:8,c:120,g:1.75,e:l=>`Xưởng bom xăng ném thùng nổ mỗi 7 giây, ${l*40} sát thương lan.`},
 church:{n:'Trạm y tế',x:4,y:0,p:'mage',ic:'H',max:1,c:220,g:1,e:()=>'Mở nhà ra Quân y: hồi máu cho người ở gần. '+H_.church.adj},
 col:{n:'Tuyến đầu',x:3,y:0,p:'church',ic:'church',max:4,c:200,g:2.1,e:l=>`Trạm y tế ở cột sát rào: +${l} người mỗi đợt.`},
 arch:{n:'Ổ rocket',x:2,y:0,p:'col',ic:'H',max:1,c:900,g:1,e:()=>'Mở nhà ra Lính rocket: bắn xa, nổ diện rộng.'},
 minds:{n:'Hỏa lực dồn',x:1,y:0,p:'arch',ic:'arch',max:3,c:700,g:2.3,e:l=>`Ổ rocket: +${l} người với mỗi 2 Ổ rocket kề bên.`},
 f_arch:{n:'Pháo kích',x:1,y:1,p:'minds',ic:'rocket',max:8,c:600,g:1.8,e:l=>`Ổ rocket nã pháo mỗi 11 giây vào đám đông nhất, ${l*140} sát thương.`},
 knight:{n:'Gara mô tô',x:5,y:0,p:'wk',ic:'H',max:1,c:420,g:1,e:()=>'Mở nhà ra Tay đua: lao rất nhanh, húc mạnh.'},
 squire:{n:'Đổ xăng ké',x:6,y:0,p:'knight',ic:'knight',max:3,c:320,g:2.2,e:l=>`Gara mô tô: +${l} người với mỗi 2 Lều kề bên.`},
 f_knight:{n:'Tông thẳng',x:7,y:0,p:'squire',ic:'bolt',max:6,c:260,g:1.8,e:l=>`Cú húc đầu tiên của Tay đua mạnh gấp ${1+l} lần và hất lùi zombie.`},
 start:{n:'Đồ tích trữ',x:3,y:3,p:'rep',ic:'bag',max:0,c:10,g:1.5,e:l=>`Vào trận với ${startGold(l)} vật tư.`},
 gps:{n:'Máy phát điện',x:2,y:3,p:'start',ic:'bolt',max:0,c:35,g:1.65,e:l=>`Nhận ${vn(l*.25)} vật tư mỗi giây.`},
 free:{n:'Dựng sẵn',x:1,y:3,p:'gps',ic:'tent',max:3,c:45,g:2.4,e:l=>`${l} Lều đầu tiên trong trận miễn phí.`},
 nb:{n:'Láng giềng',x:1,y:2,p:'free',ic:'home',max:3,c:90,g:3,e:l=>`Mọi nhà khác: +${l} người với mỗi 2 Lều kề bên.`},
 kill:{n:'Lục túi xác',x:3,y:4,p:'start',ic:'coin',max:0,c:25,g:1.55,e:l=>`Vật tư khi giết zombie +${l*12}%.`},
 fall:{n:'Di vật',x:2,y:4,p:'kill',ic:'tag',max:5,c:30,g:2,e:l=>`Người sống sót ngã xuống trả lại ${vn(l*.1)} vật tư.`},
 luck:{n:'Trúng mánh',x:1,y:4,p:'fall',ic:'clover',max:6,c:50,g:1.8,e:l=>`${l*3}% cơ hội zombie rơi gấp 5 vật tư.`},
 cheap:{n:'Tận dụng phế liệu',x:2,y:5,p:'fall',ic:'hammer',max:8,c:40,g:1.75,e:l=>`Giá xây và nâng nhà giảm ${l*4}%.`},
 xu:{n:'Săn đầu người',x:1,y:5,p:'cheap',ic:'gem',max:0,c:70,g:1.7,e:l=>`Xu mỗi con zombie +${l*10}%.`},
 sell:{n:'Dọn trại',x:3,y:5,p:'kill',ic:'swap',max:5,c:20,g:1.7,e:l=>`Bán nhà được hoàn ${50+l*10}% vật tư.`},
 dmg:{n:'Vũ khí tốt hơn',x:5,y:3,p:'rep',ic:'sword',max:0,c:12,g:1.45,e:l=>`Sát thương của cả đội +${l*15}%.`},
 hp:{n:'Áo giáp',x:6,y:3,p:'dmg',ic:'shield',max:0,c:12,g:1.45,e:l=>`Máu của cả đội +${l*15}%.`},
 crit:{n:'Bắn vào đầu',x:7,y:3,p:'hp',ic:'skull',max:8,c:40,g:1.75,e:l=>`${l*5}% cơ hội gây gấp 2,5 lần sát thương.`},
 rate:{n:'Bộ đàm',x:7,y:2,p:'crit',ic:'radio',max:8,c:60,g:1.8,e:l=>`Các đợt ra quân nhanh hơn ${l*4}%.`},
 bbreak:{n:'Điểm yếu boss',x:5,y:4,p:'dmg',ic:'crack',max:10,c:40,g:1.6,e:l=>`Boss nhận thêm ${l*20}% sát thương.`},
 bslow:{n:'Lưới thép gai',x:6,y:4,p:'bbreak',ic:'chain',max:5,c:50,g:1.8,e:l=>`Boss di chuyển và ra đòn chậm hơn ${l*8}%.`},
 bburn:{n:'Napalm',x:7,y:4,p:'bslow',ic:'flame',max:6,c:80,g:1.8,e:l=>`Boss cháy, mất ${vn(l*.25)}% máu tối đa mỗi giây.`},
 bfreeze:{n:'Nitơ lỏng',x:6,y:5,p:'bslow',ic:'snow',max:4,c:100,g:2,e:l=>`Cứ 11 giây boss bị đông cứng ${vn(l*.7)} giây.`},
 bweak:{n:'Thuốc suy nhược',x:7,y:5,p:'bfreeze',ic:'syr',max:6,c:90,g:1.8,e:l=>`Sát thương của boss giảm ${l*8}%.`},
 wall:{n:'Gia cố rào',x:4,y:4,p:'rep',ic:'gate',max:0,c:10,g:1.45,e:l=>`Máu rào chắn ${100+l*25}.`},
 warc:{n:'Lính gác rào',x:4,y:5,p:'wall',ic:'bow',max:10,c:35,g:1.7,e:l=>`${l} xạ thủ đứng trên rào, bắn con ở gần nhất. Sát thương +${l*10}%.`},
 mine:{n:'Xác gài mìn',x:5,y:5,p:'warc',ic:'bomb',max:8,c:60,g:1.8,e:l=>`Mỗi zombie có ${l*2}% cơ hội dính mìn, chết là nổ vào đồng bọn.`},
 star:{n:'Không kích',x:4,y:6,p:'warc',ic:'meteor',max:8,c:60,g:1.8,e:l=>l?`Bấm trong trận: ${80+l*90} sát thương vào đám đông nhất. Hồi 30 giây.`:'Mở lệnh dùng trong trận: dội bom đám zombie đông nhất.'},
 drum:{n:'Còi xung phong',x:5,y:6,p:'star',ic:'drum',max:6,c:90,g:1.8,e:l=>l?`Bấm trong trận: cả đội đánh nhanh gấp đôi trong ${4+l} giây. Hồi 40 giây.`:'Mở lệnh dùng trong trận: cả đội đánh nhanh gấp đôi.'},
 tor:{n:'Lốc xoáy',x:6,y:6,p:'drum',ic:'tor',max:6,c:160,g:1.9,e:l=>l?`Bấm trong trận: lốc hút zombie, ${l*45} sát thương mỗi giây trong 6 giây. Hồi 45 giây.`:'Mở lệnh dùng trong trận: gọi lốc xoáy hút zombie lại một chỗ.'},
 reg:{n:'Thợ hàn',x:7,y:6,p:'tor',ic:'plus',max:6,c:90,g:1.8,e:l=>`Rào chắn tự hồi ${l} máu mỗi 2 giây.`},
 wx:{n:'Đài khí tượng',x:3,y:6,p:'star',ic:'cloud',max:5,c:70,g:1.8,e:l=>`Tăng ${l*25}% cơ hội gặp hiện tượng có lợi.`},
 trap:{n:'Thợ gài bẫy',x:4,y:7,p:'star',ic:'bomb',max:0,c:55,g:1.6,e:l=>`Dây thép gai, mìn và vũng xăng mạnh hơn ${l*25}%.`},
 tslot:{n:'Bãi mìn',x:3,y:7,p:'trap',ic:'crack',max:4,c:90,g:2,e:l=>`Đặt cùng lúc tối đa ${3+l} cái bẫy.`},
 evo:{n:'Bản vẽ tiến hóa',x:5,y:7,p:'trap',ic:'up',max:4,c:140,g:2.1,e:l=>`Nhà được tiến hóa từ cấp ${10-l}.`},
 van:{n:'Tiên phong',x:2,y:6,p:'wx',ic:'flag',max:5,c:80,g:1.9,e:l=>`Mở trận có sẵn ${l*5} người xông ra.`}};
const startGold=l=>10+l*4,wcap=(l=L('wmax'))=>10+round(l*6+pow(l,2.1)*2);

/* ========== 2. LƯU ========== */
const KEY='thuthanh.v4',fresh=()=>({v:4,xu:0,lv:{},stage:1,clear:0,kills:0,snd:1,spd:1,gore:1,keo:0,qua:0,own:{},sel:{},st:{},ag:{},rp:{},tu:{},qs:[],qn:[0,0,0],qg:[0,0,0],qd:0,hh:0,re:0,best:0,film:0,fe:0,nt:0,mv:7,sv:8,picks:0,sd:1+floor(random()*9e5),cards:{},name:''});
let S=fresh();
function load(o){if(!o||typeof o!=='object'||!o.lv)return 0;const f=fresh(),ok=x=>Number.isFinite(x)&&x>=0;for(const k in f)if(typeof f[k]==='number'&&ok(o[k]))f[k]=o[k];
 for(const k in N)if(ok(o.lv[k])){const l=floor(o.lv[k]);f.lv[k]=N[k].max?min(N[k].max,l):l}for(const k in CARD)if(ok(o.cards?.[k])&&o.cards[k]>=1)f.cards[k]=CARD[k].max?min(CARD[k].max,floor(o.cards[k])):floor(o.cards[k]);for(const k of HK){for(const s of SKS)if(o.own?.[k+s])f.own[k+s]=1;const s=o.sel?.[k];if(f.own[k+s])f.sel[k]=s}for(const m of['st','ag','rp','tu'])for(const k in o[m]||{})if(ok(o[m][k])&&/^\w{1,8}$/.test(k))f[m][k]=o[m][k];if(Array.isArray(o.qs)&&Array.isArray(o.qn)&&Array.isArray(o.qg)&&o.qs.every(q=>Array.isArray(q)&&Object.hasOwn(QS,q[0])&&ok(q[1]))){f.qs=o.qs.slice(0,3);f.qn=[0,1,2].map(i=>+o.qn[i]||0);f.qg=[0,1,2].map(i=>o.qg[i]?1:0)}f.mv=min(10,f.mv);f.sv=min(10,f.sv);if(o.film===undefined)f.film=min(30,floor(+o.clear||0));if(typeof o.name==='string')f.name=o.name.slice(0,16);f.v=4;f.picks=floor(f.picks);f.clear=floor(f.clear);f.stage=clamp(floor(f.stage),1,f.clear+1);f.spd=f.spd===2?2:1;S=f;return 1}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const L=k=>k==='dan'?1:(B&&B.lv||S.lv)[k]||0,cost=k=>round(N[k].c*pow(N[k].g,L(k))),isMax=k=>N[k].max&&L(k)>=N[k].max,open_=k=>!N[k].p||L(N[k].p)>0;
function learn(k){if(isMax(k)||!open_(k)||S.xu<cost(k))return 0;cnt('learn');S.xu-=cost(k);S.lv[k]=L(k)+1;save();return 1}

/* ========== 3. TRẬN ĐÁNH (tách khỏi giao diện để sau này chơi chung) ========== */
// x=0 là rào chắn bên trái, zombie vào từ mép phải x=FW. m = một hình đại diện cho mấy người khi quân quá đông
let B=null,bid=0,FW=480;const EV=[],NEV=[],ev=(k,x,y,v,c)=>{if(EV.length<400)EV.push({k,x,y,v,c});if(B&&B.co&&NEV.length<120&&(k!=='dmg'||c))NEV.push({k,x,y,v,c})};let oid=0;const nid=()=>oid=oid%65000+1;
// chiến trường mở rộng: tới đêm 10, 20, 30 camera lùi ra một nấc, đường dài và rộng hơn, nhà giữ nguyên cỡ
const zoomOf=s=>s<10?1:s<20?1.2:s<30?1.4:1.55;let ZM=1,DY=48;const capF=()=>round(CAPF*pow(ZM,.7));
const ROW=5,NT=15,YMIN=-.3,YMAX=4.25,CAPU=260,CAPF=210,hornT=()=>9*(B&&B.s>25&&B.s<31?.9:1)*(1-.04*L('rate'))*(1-.05*C('early'));
const on=k=>B.ev&&B.ev.k===k||k==='fog'&&B.sn==='fog';
function newBattle(s,co){B=null;ZM=zoomOf(s);DY=48*ZM;const q=SC_(s),sn=snOf(s);if(co){B={lv:co.lv,cards:co.cards};B.P=co.P;const n=PN()-1;q.p1=q.pack;q.pack*=1+.5*n;q.boss*=1+.9*n;q.hp*=1+.1*n;q.x/=pow(1+.5*n,.5)}
 if(sn){q.x*=1.4;q.p1=(q.p1||q.pack)*{crow:.8,run:.9,toxic:.7,few:.65,dark:.85,elite:.85,fog:.95,grave:.8,blood:1.12,all:1.15}[sn];q.pack*={crow:.8,run:.9,toxic:.7,few:.65,dark:.85,elite:.85,fog:.95,grave:.8,blood:1.12,all:1.15}[sn]}
 q.gate=round((100+L('wall')*25)*(1+.12*C('gate'))*(1+.2*RB('wall')));const ne=s<3?0:min(6,1+floor(s/5))*(sn==='elite'?2:1);const T0=q.T;B={lv:co?.lv,cards:co?.cards,co:co&&!co.vs?1:0,vs:co?.vs?1:0,vk:0,bombs:[],emp:0,sg:6,tz:1,rd:0,P:co?.P||null,fx:0,fcd:0,sn,traps:[],zones:[],keo:0,gfs:LE?[rnd(16,30),rnd(.5,.75)*T0]:[],tn:0,els:Array.from({length:ne},(_,i)=>12+(T0-16)*(i+.6)/ne+rnd(-3,3)),id:++bid,s,q,t:0,T:q.T,go:0,gold:startGold(L('start'))+6*C('stock')+12*RB('gold'),xu:0,gate:q.gate,tiles:Array(NT).fill(null),units:[],foes:[],shots:[],dead:[],boss:null,done:0,next:.5,ph:-1,w:Array(ROW).fill(1),w2:null,cd:[0,0,0],rage:0,tor:null,reg:0,wa:0,wk:0,ins:0,kills:0,bossSeen:0,horn:2,hn:0,free:L('free'),ev:null,evs:0,last:'',guards:Array.from({length:L('warc')},(_,j,n=L('warc'))=>({x:-1+(j%2)*3,y:-.05+(j+.5)*4.3/n-.1,cd:rnd(.3,1),atk:0,ph:random()*9}))};if(B.P)for(const p of B.P)if(p){p.gold=B.gold;p.st=[0,0,0,0,0]}pickLanes();EV.length=0}
function pickLanes(){const w=Array(ROW).fill(.3),a=floor(random()*ROW);w[a]+=2;if(B.s>1)w[(a+1+floor(random()*(ROW-1)))%ROW]+=1.3;if(B.s>10)w[floor(random()*ROW)]+=1;B.w2=w}
const nbs=i=>{const r=floor(i/3),c=i%3,o=[];if(r)o.push(i-3);if(r<ROW-1)o.push(i+3);if(c)o.push(i-1);if(c<2)o.push(i+1);return o};
// thưởng xếp cạnh
function bonus(i){const h=B.tiles[i],k=h.k,nb=nbs(i).map(j=>B.tiles[j]).filter(Boolean),c=t=>nb.filter(o=>o.k===t).length,at=(r,cc)=>r>=0&&r<ROW&&cc>=0&&cc<3?B.tiles[r*3+cc]?.k:null,r=floor(i/3),cc=i%3;let b=0;
 if(k==='dan')b+=c('dan');else b+=floor(c('dan')/2*L('nb'));
 if(k==='bow'){if(['war','knight'].includes(at(r,cc+1)))b++;if(!c('bow'))b+=L('lone')}
 if(k==='war')b+=(at(r-1,cc)==='war')+(at(r+1,cc)==='war');
 if(k==='mage'){if(!c('mage'))b++;b+=floor(new Set(nb.map(o=>o.k).filter(t=>t!=='mage')).size/2)*L('well')}
 if(k==='church'){if(c('war'))b++;if(cc===2)b+=L('col')}
 if(k==='knight')b+=floor(c('dan')/2)*L('squire');if(k==='arch')b+=floor(c('arch')/2)*L('minds');return b}
function info(i){const h=B.tiles[i];if(!h)return null;const D=H_[h.k],b=bonus(i);return{n:floor((D.m+h.lv-1+b+(h.k==='dan'?L('rep'):0))*(EVO[h.k][h.ev]?.m||1)*(h.k==='dan'&&C('crowd')?2:1)),b}}
const same=k=>B.tiles.filter(h=>h&&h.k===k).length,off=()=>1-.04*L('cheap');
const priceB=k=>k==='dan'&&B.free>0?0:max(1,round(H_[k].c*pow(1.5,same(k))*off()*(rl()==='eng'?.88:1))); // xây trùng loại thì đắt dần
const priceU=i=>{const h=B.tiles[i];return max(1,round(H_[h.k].c*pow(1.55,h.lv-1)*pow(1.03,h.lv*h.lv/4)*off()*(B.sn==='few'?.55:1)*(rl()==='eng'?.88:1)))};
const full=()=>B.sn==='few'&&B.tiles.filter(Boolean).length>=8;
const priceS=i=>floor(B.tiles[i].paid*(.5+.1*L('sell')));
function build(i,k){if(B.done||B.tiles[i]||!L(k)||full())return 0;const p=priceB(k);if(B.gold<p)return 0;B.gold-=p;if(k==='dan'&&B.free>0)B.free--;cnt('build');B.tiles[i]={o:W,k,lv:1,paid:p,f:3,pop:.4};if(!B.go){B.go=1;const n=L('van')*5;for(let j=0;j<n;j++)put('dan',rnd(20,60),rnd(YMIN,YMAX),1);if(n)ev('say',0,0,'Tiên phong xông ra!')}ev('build',i);return 1}
function lift(i,paid){const h=B.tiles[i];h.paid+=paid;h.lv++;h.pop=.4;ev('build',i)}
function upg(i){const h=B.tiles[i];if(B.done||!h)return 0;const p=priceU(i);if(B.gold<p)return 0;B.gold-=p;lift(i,p);cnt('upg');return 1}
function evolve(i,e){const h=B.tiles[i];if(B.done||!h||h.ev>=0||h.lv<evoLv()||!EVO[h.k][e])return 0;h.ev=e;h.pop=.4;cnt('evo');ev('evo',i,0,EVO[h.k][e].n);return 1}
/* ---- bẫy ---- */
const trOpen=k=>max(S.clear,B?.co?B.s-1:0)>=TR_[k].from,priceT=k=>max(1,round(TR_[k].c*pow(1.2,B.tn)*(1+B.s*.05)*(1-.15*C('trap'))*(rl()==='trap'?.6:1))),tpow=()=>pow(B.q.hp,.8)*(1+.25*L('trap'))*(1+.4*C('trap'));
function trap(k,x,y){if(B.done||!B.go||!trOpen(k))return 0;const p=priceT(k);if(B.gold<p||B.traps.length>=3+L('tslot'))return 0;B.gold-=p;B.tn++;B.traps.push({id:nid(),pw:rl()==='trap'?1.3:1,k,x:clamp(x,34,FW-50),y:clamp(y,0,4),l:k==='wire'?26:1e9});ev('trap',x,y,k);return 1}
function ignite(id){const t=B.traps.find(t=>t.id===id&&t.k==='gas');if(!t)return 0;t.l=0;B.zones.push({k:'fire',x:t.x,y:t.y,r:38,l:6,d:15*tpow()*(t.pw||1)});ev('boom',t.x,t.y,30,'fire');return 1}
function traps_(dt){for(const e of B.foes)e.sw=1;
 for(const t of B.traps){const R=TR_[t.k].rx;for(const e of B.foes){if(e.hp<=0||e.f.fly||abs(e.x-t.x)>R+(e.boss?10:0)||abs(e.y-t.y)*DY>(t.k==='mine'?17:R*.8))continue;
   if(t.k==='mine'){t.l=0;ev('boom',t.x,t.y,46,'mine');blast(t.x,t.y,46,62*tpow()*t.pw,'mine');break}
   if(t.k==='gas')e.sw=min(e.sw,.8);else{e.sw=e.boss?.75:.42;t.l-=dt;hurt(e,5.5*tpow()*t.pw*dt,1,'melee',1)}}}
 if(B.traps.some(t=>t.l<=0))B.traps=B.traps.filter(t=>{if(t.l<=0&&t.k==='wire')ev('snap',t.x,t.y);return t.l>0});
 for(const z of B.zones){z.l-=dt;if(z.k==='fire'){for(const e of B.foes)if(e.hp>0&&!e.f.fly&&hypot(e.x-z.x,(e.y-z.y)*DY)<z.r)hurt(e,z.d*dt*(on('rain')?.6:1),1,'fire',1)}else for(const u of B.units)if(u.hp>0&&hypot(u.x-z.x,(u.y-z.y)*DY)<z.r)wound(u,z.d*dt,'acid')}
 if(B.zones.length)B.zones=B.zones.filter(z=>z.l>0)}
// đèn pha trong đêm mất điện, tính theo giờ trận nên hai máy thấy giống nhau
const lamps=()=>[0,1].map(i=>({x:FW*(.42+.34*sin(B.t*.42+i*2.6)),y:2+1.75*sin(B.t*.61+i*1.9),r:74}));let LP=[];
const lit=e=>e.x<70||e.boss||LP.some(l=>hypot(l.x-e.x,(l.y-e.y)*DY)<l.r)||B.zones.some(z=>z.k==='fire'&&hypot(z.x-e.x,(z.y-e.y)*DY)<z.r+30);
const mine=i=>{const h=B.tiles[i],p=B.P?.[h?.o];return!B.P||h.o===W||!p||p.off};
function sell(i){if(B.done||!B.tiles[i]||!mine(i))return 0;B.gold+=priceS(i);B.tiles[i]=null;return 1}
const skOf=(k,o=0)=>(B&&B.P?B.P[o]?.sk?.[k]:S.sel[k])||'';
function put(k,x,y,m,gh,e,sn=skOf(k)){const D=dOf(k,e),hp=D.hp*(1+.15*L('hp'))*(1+.1*C('tough'))*(1+.2*RB('hp'))*(C('glass')?.75:1)*(C('heavy')?1.4:1)*(k==='dan'&&C('crowd')?.5:1)*(k==='war'?1+.3*L('f_war'):1)*(gh?.6:1);B.units.push({id:nid(),k,e,sn,sk:(e>=0?k+'+'+e:k)+(sn?'@'+sn:''),D,m,gh,x,y:clamp(y,YMIN,YMAX),hp:hp*m,mx:hp*m,d:D.d*m*(1+.15*L('dmg'))*(1+.08*C('might'))*(1+.2*RB('dmg'))*(C('glass')?1.35:1)*(k==='bow'?1+.35*L('bowd'):1),cd:rnd(0,.4),st:0,sti:0,atk:0,ph:random()*9,first:1,hit:0,mv:0,t:null,rt:rnd(0,.2)})}
function horn(){B.hn++;const L1=[];let tot=0;B.tiles.forEach((h,i)=>{if(!h)return;const q=info(i);h.pop=.4;tot+=q.n;L1.push([h,i,q.n])});if(!tot)return;const m=max(1,tot/max(24,min(110,CAPU-B.units.length)));
 for(const[h,i,n]of L1){const r=floor(i/3),c=max(1,round(n/m));for(let j=0;j<c;j++)put(h.k,rnd(0,5)-floor(j/5)*8,r+(c<2?0:(j%5-2)*.17)+rnd(-.04,.04),n/c,0,h.ev,skOf(h.k,h.o))}ev('horn')}
function addElite(){const P=['walk',...(B.s>4?['run']:[]),...(B.s>8?['armor']:[])],k=P[floor(random()*P.length)],el=1+floor(random()*min(4,B.s-1)),n=B.foes.length;addFoe(k,rnd(.5,3.5),FW+14,1);const e=B.foes[n];if(!e)return;e.el=el;e.f={...e.f,x:10,ph:0,sp:e.f.sp*.9};e.mx=e.hp=20*B.q.hp*(13+B.s*.7);e.d*=2.6;e.r=9;e.mine=0;ev('elite',e.x,e.y,el)}
function addFoe(k,l,x=FW+12,m=1){const f=F_[k],hp=f.hp*B.q.hp*rnd(.9,1.1)*m,vi=floor(random()*FOEART[k].length);if(B.foes.length<capF()+30)B.foes.push({id:nid(),k,sk:k+vi,f,m,vi,x,y:clamp(l+rnd(-.4,.4),YMIN,YMAX),hp,mx:hp,d:f.d*B.q.d*m,sw:1,cd:.4,atk:0,ph:random()*9,hit:0,mv:0,r:6,t:null,rt:rnd(0,.2),mine:random()<.02*L('mine')})}
function addBoss(){const b=bossOf(B.s),hp=B.q.boss;B.boss={id:nid(),k:b.k,sk:'B'+b.k,vi:0,m:1,n:b.n,big:isBig(B.s),sw:1,f:{sp:b.k==='crawl'?12:b.k==='over'?7:9,cd:1.7,x:12+B.s*3,s:104},boss:1,y:rnd(1.9,2.9),x:FW+30,hp,mx:hp,d:9*B.q.d*(1+B.s/12)*(isBig(B.s)?1.4:1),cd:1,atk:0,ph:0,hit:0,mv:0,r:b.k==='over'?36:24,z:0,wind:0,si:-1,mut:B.s>30?1:0,fz:0,ft:11,sk_:5,t:null,rt:0,inn:1};B.foes.push(B.boss);B.bossSeen=1;ev('boss',0,0,b.n)}
const dist=(a,b)=>hypot(a.x-b.x,(a.y-b.y)*DY);
// boss còn nửa máu: hóa điên, đổi hình, thêm chiêu mới
function phase2(e){e.p2=1;e.hp=e.mx*.5;e.inv=1.8;e.sk='C'+e.k;e.wind=0;e.chg=0;e.lp=0;e.z=0;e.fresh2=1;e.sk_=.6;e.fz=0;ev('phase',e.x,e.y,e.n)}
function hurt(e,d,mg,ca='melee',q){if(e.hp<=0||e.inv>0)return;if(!mg&&e.f.ph)d*=e.f.ph;if(e.boss)d*=1+.2*L('bbreak');if(e.boss||e.el)d*=1+.25*C('hunt');if(e.boss)d*=1+.2*RB('boss');if(on('whisper'))d*=.7;let c=0;if(random()<.05*L('crit')){d*=2.5;c=1}e.hp-=d;e.hit=.1;if(e.boss&&!e.p2&&B.s>2&&e.hp<=e.mx*.5){phase2(e);return}if(!q)ev('dmg',e.x,e.y,{d,ca,ar:!!e.f.ph},c);
 if(e.hp<=0){const x=e.f.x*B.q.x*e.m*(1+.1*L('xu'))*(1+.25*RB('xu'))*(on('moon')?2:1);B.xu+=x;B.kills+=e.m;S.kills+=e.m;cnt('kill',e.m);if(q&&ca==='melee'||ca==='mine')cnt('trapk',e.m);if(ca==='gun')cnt('gun',e.m);if(ca==='fire'||ca==='burn')cnt('fire',e.m);if(e.el)cnt('elite');if(e.boss)cnt('boss');if(B.vs&&!e.boss&&(B.vk+=e.m)>=14){B.vk-=14;Net.vsend(0,1)}
  let g=(e.boss?30:pow(e.f.x,.8))*e.m*(1+.12*L('kill'))*(1+.1*C('loot'))*0.29/pow(DEN(B.s),.75)*INC[PN()-1];if(random()<.03*L('luck')){g*=5;ev('luck',e.x,e.y)}pay(g);if(e.el){const G=round((5+B.s*.9)*(1+B.s/16));pay(G);ev('loot',e.x,e.y,'+'+G+' vật tư');if(e.el===5)present(e.x,e.y);if(e.el===4)for(let j=0;j<6;j++)addFoe('walk',e.y+rnd(-.5,.5),e.x+rnd(-14,18),max(1,B.q.pack/10))}
  if(e.boss){ev('bdie',e.x,e.y,e.sk);B.boss=null;if(B.vs){B.bossSeen=0;B.warn=0;B.T=B.t+70;Net.vsend(3,1);return}const CA=['boom','thunder','burn','melee','gun'];for(const o of B.foes)if(o.hp>0){o.hp=0;const w=o.f.x*B.q.x*o.m*(1+.1*L('xu'))*(on('moon')?2:1);B.xu+=w;B.kills+=o.m;S.kills+=o.m;ev('die',o.x,o.y,{x:w,sp:o.sk,ca:CA[floor(random()*5)],o:0,fly:o.f.fly})}finish(1);return}else{ev('die',e.x,e.y,{x,sp:e.sk,el:e.el,ca,o:d/e.mx,fly:e.f.fly});if(e.x>60&&B.dead.length<60)B.dead.push([e.x,e.y])}
  if(e.kg&&random()<.4){B.keo++;ev('gifted',e.x,e.y,'+1 kẹo')}
  if(e.mine){ev('boom',e.x,e.y,34,'mine');blast(e.x,e.y,34,40*B.q.hp,'boom')}
  if(e.f.boom){ev('burst',e.x,e.y,e.f.boom);for(const u of B.units)if(dist(u,e)<e.f.boom)wound(u,e.d*2,'boom')}}}
// mở quà: kẹo cộng thêm một món ngẫu nhiên
function present(x,y){cnt('gift');const k=2+floor(random()*3);B.keo+=k;const r=random();let t;if(r<.5){const g=round((4+B.s*1.2)*(1+B.s/14));pay(g);t='+'+g+' vật tư'}else if(r<.8){for(const u of B.units)u.hp=min(u.mx,u.hp+u.mx*.5);B.gate=min(B.q.gate,B.gate+B.q.gate*.08);t='Hồi máu'}else{B.rage=max(B.rage,5);t='Xung phong!'}ev('gifted',x,y,'+'+k+' kẹo, '+t)}
const pay=g=>{if(!B.P){B.gold+=g;return}B.P.forEach((p,i)=>{if(!p||p.off)return;const v=g*(p.role==='sup'?1.15:1);if(i===W)B.gold+=v;else if(!i)stash+=v;else p.gold+=v})};
// làm một thao tác bằng túi vật tư của người số w, ghi lại phần đóng góp
function as(w,n,a){const p=B.P?.[w];if(!p)return n in ACT&&!w?ACT[n](...a):0;if(n==='gift')return gift(w,a[0],a[1]);
 W=w;if(w){stash=B.gold;B.gold=p.gold}const g0=B.gold;let r=0;try{r=ACT[n](...a);if(r){const c=g0-B.gold;if(c>0)p.st[0]+=c;if(n==='build')p.st[1]++;if(n==='trap')p.st[2]++;if(n==='spell')p.st[4]++}}finally{if(w){p.gold=B.gold;B.gold=stash}W=0}return r}
function gift(w,t,half){const a=B.P[w],b=B.P[t];if(B.done||!b||b.off||w===t)return 0;const have=w?a.gold:B.gold,v=half?floor(have/2):min(10,floor(have));if(v<1)return 0;if(w)a.gold-=v;else B.gold-=v;if(t)b.gold+=v;else B.gold+=v;a.st[3]+=v;ev('gift',w,t,v);return 1}
const fixC=()=>round((14+B.s*3)*pow(1.35,B.fx));
function fix(){if(B.done||!B.go||!B.P||B.fcd>0||B.gate>=B.q.gate||B.gold<fixC())return 0;B.gold-=fixC();B.fx++;B.fcd=6;B.gate=min(B.q.gate,B.gate+B.q.gate*.2);ev('fixed',W,0);return 1}
function chat(i){if(!B.P||!SAY[i])return 0;ev('chat',W,0,i);return 1}
function ping(x,y){if(!B.P)return 0;ev('ping',clamp(x,0,FW),clamp(y,0,4),0,W);return 1}
function wound(u,d,ca='bite',by){if(u.hp<=0)return;if(on('moon'))d*=1.3;if(B.sn==='blood')d*=1.2;if(by&&u.k==='war'){const th=(u.D.V?.thorn||0)+.25*C('thorn');if(th)hurt(by,d*th,1)}if(d>=u.hp&&!u.gh&&!u.sec&&random()<.12*C('second')){u.sec=1;u.hp=u.mx*.5;ev('heal',u.x,u.y);return}u.hp-=d;u.hit=.1;
 if(u.hp<=0){if(u.k==='dan'&&!u.gh)pay(.1*L('fall')*u.m);ev('fall',u.x,u.y,ca,u.gh?'':u.sk);if(!u.gh&&on('ghost'))put(u.k,u.x,u.y,u.m,1,u.e,u.sn);
  if(!u.gh&&B.boss?.k==='plague'&&B.boss.big&&dist(u,B.boss)<130&&random()<.5){addFoe('walk',u.y,u.x,u.m);ev('rise',u.x,u.y)}}}
function blast(x,y,r,d,ca='boom'){for(const t of B.traps)if(t.k==='gas'&&t.l>0&&hypot(t.x-x,(t.y-y)*DY)<r+30)ignite(t.id);for(const e of B.foes)if(e.hp>0&&hypot(e.x-x,(e.y-y)*DY)<r+e.r-4)hurt(e,d,1,ca)}
function dense(r=50){let b=null,m=-1;const F=B.foes.filter(e=>e.hp>0&&e.x<FW-10);for(let i=0;i<min(16,F.length);i++){const a=F[floor(random()*F.length)];let c=0;for(const e of F)if(dist(a,e)<r)c+=e.boss?7:1;c+=(1-a.x/FW)*2;if(c>m){m=c;b=a}}return b}
const SP=[['star',30],['drum',40],['tor',45]];
function spell(i){if(!B||B.done||B.cd[i]>0||!B.go||!L(SP[i][0]))return 0;const e=i===1?1:dense(60);if(!e)return 0;cnt('spell');B.cd[i]=SP[i][1]*(rl()==='cmd'?.65:1);if(B.P){const q=B.ls;if(q&&q.w!==W&&B.t-q.t<4){B.rage=max(B.rage,5);ev('say',0,0,'Phối hợp! Cả đội đánh nhanh gấp đôi')}B.ls={w:W,t:B.t}}
 if(i===0){const{x,y}=e;ev('star',x,y);blast(x,y,66,(80+90*L('star'))*(1+.08*L('dmg')))}
 if(i===1){B.rage=max(B.rage,4+L('drum'));ev('say',0,0,'Xung phong!')}if(i===2){B.tor={x:max(60,e.x-20),y:e.y,l:6};ev('say',0,0,'Lốc xoáy!')}return 1}
function finish(w){if(B.done)return;B.done=w?1:-1;B.end=1.9;B.ev=null;if(B.vs){B.xu=floor(B.xu*.6)+(w?80+B.s*15:0);S.xu+=B.xu;if(w)cnt('vs');save();Net.vsst(1);ev(w?'win':'lose');return}if(w){cnt('win');if(B.gate>B.q.gate*.9)cnt('full');if(B.P&&PN()>1)cnt('co')}const first=w&&B.s>S.clear;B.xu=floor(B.xu);B.first=first;S.xu+=B.xu;if(w&&LE&&!B.guest)B.keo+=5;S.keo+=round(B.keo);if(w){S.clear=max(S.clear,min(B.s,S.clear+1));if(first)S.stage=S.clear+1;S.best=max(S.best,S.clear)}save();if(first)window.Net?.score();ev(w?'win':'lose')}
function startEv(k){if(!k){const lk=1+.25*L('wx'),P=Object.keys(E_).filter(k=>(!E_[k].f||LE&&FEST[LE].evs.includes(k))&&(B.evs||!LE||E_[k].f)&&k!==B.last&&!(k==='grave'&&B.dead.length<4)&&!(B.s<2&&E_[k].g<0)&&!(B.s<3&&k==='moon'));const wt=k=>E_[k].w*(E_[k].g>0?lk:E_[k].g<0?1/lk:1);let z=random()*P.reduce((a,k)=>a+wt(k),0);k=P.find(k=>(z-=wt(k))<=0)||'rain'}
 B.last=k;B.evs++;const gap=(B.T-10)*.42-2;B.ev={k,l:min(E_[k].t,max(12,gap)),z:0};ev('ev',0,0,k)}
const evAt=n=>10+(B.T-10)*.42*n; // giây bắt đầu của sự kiện thứ n (0,1,2)
function events_(dt){if(B.ev){const E=B.ev;E.l-=dt;E.z-=dt;if(E.k==='sun')for(const e of B.foes)if(e.hp>0&&!e.boss){e.hp-=e.mx*.022*dt;if(e.hp<=0){e.hp=.01;hurt(e,1,1,'burn')}}
  if(E.k==='storm'&&E.z<=0){E.z=rnd(.9,1.7);const F=B.foes.filter(e=>e.hp>0&&e.x<FW-8),e=F[floor(random()*F.length)];if(e){const{x,y}=e;ev('thunder',x,y);blast(x,y,30,34*B.q.hp,'thunder')}else ev('thunder',rnd(60,FW),rnd(0,4))}
  if(E.k==='light'){for(const u of B.units)u.hp=min(u.mx,u.hp+u.mx*.12*dt);B.gate=min(B.q.gate,B.gate+B.q.gate*.02*dt)}
  if((E.k==='santa'||E.k==='lixi')&&E.z<=0){const st=E.z<-.5||E.n1;E.z=E.n1?2.6:1.6;E.n1=1;if(st)present(E.k==='santa'?clamp(FW*.12+(E_.santa.t-E.l)/E_.santa.t*FW*.95,40,FW-40):rnd(40,FW*.8),rnd(.8,3.4))}
  if(E.k==='phao'&&E.z<=0){E.z=rnd(.7,1.2);const F=B.foes.filter(e=>e.hp>0&&e.x<FW-8),e=F[floor(random()*F.length)],x=e?e.x:rnd(60,FW),y=e?e.y:rnd(0,4);ev('fw',x,y,floor(random()*4));blast(x,y,34,30*B.q.hp,'fire')}
  if(E.k==='hoima'&&E.z<=0){E.z=4.5;for(let j=0;j<min(8,2+B.s*.5);j++){const n=B.foes.length;addFoe('crow',rnd(0,4),FW+10+j*8,max(1,B.q.pack/12));if(B.foes[n])B.foes[n].kg=1}}
  if(E.k==='den'){for(const u of B.units)u.hp=min(u.mx,u.hp+u.mx*.1*dt);B.gate=min(B.q.gate,B.gate+B.q.gate*.015*dt)}
  if(E.k==='drop'&&E.z<=0){E.z=5;const g=max(3,round((4+B.s*1.1)*(1+B.s/14)));pay(g);ev('crate',rnd(FW*.2,FW*.7),rnd(.8,3.4),'+'+g+' vật tư')}
  if(E.k==='grave'&&E.z<=0){E.z=6;let n=0;const mx=min(12,3+floor(B.s*.7));for(const[x,y]of B.dead.splice(-mx))if(n++<mx){addFoe('walk',y,x,max(1,B.q.pack/9));ev('rise',x,y)}}
  if(E.l<=0)B.ev=null}
 else if(B.evs<3&&B.t>=evAt(B.evs))startEv()}
const cell=new Map();function spread(A,gap,dt){cell.clear();for(const a of A){const k=floor(a.x/gap)*1000+floor(a.y*DY/gap);const c=cell.get(k);c?c.push(a):cell.set(k,[a])}
 for(const a of A){if(a.boss)continue;const cx=floor(a.x/gap),cy=floor(a.y*DY/gap);let px=0,py=0,n=0;for(let i=-1;i<2&&n<9;i++)for(let j=-1;j<2&&n<9;j++){const c=cell.get((cx+i)*1000+cy+j);if(c)for(const b of c){if(b===a)continue;const dx=a.x-b.x,dy=(a.y-b.y)*DY,q=hypot(dx,dy)||.1;if(q<gap){px+=dx/q*(gap-q);py+=(dy/q)*(gap-q)+rnd(-.2,.2);if(++n>8)break}}}
  if(n){const m=min(1,dt*7);a.x+=clamp(px*m*.5,-.8,.8);a.y=clamp(a.y+clamp(py*m*.5,-1,1)/DY,YMIN,YMAX)}}}
const steer=(a,y,v)=>{const d=(y-a.y)*DY;a.y=clamp(a.y+clamp(d,-v,v)/DY,YMIN,YMAX)};
function step(dt){
 B.n=(B.n||0)+1;for(const o of B.units){o.px=o.x;o.py=o.y}for(const o of B.foes){o.px=o.x;o.py=o.y}
 for(const h of B.tiles)if(h)h.pop=max(0,h.pop-dt);
 if(B.done){B.end-=dt;for(const u of B.units){u.atk=max(0,u.atk-dt);u.mv=0}B.foes=B.foes.filter(e=>e.hp>0);return}
 if(!B.go)return; // chưa xây nhà nào thì đồng hồ chưa chạy
 B.t+=dt;pay(.25*L('gps')*dt);if(B.sn==='dark')LP=lamps();traps_(dt);bombs_(dt);if(B.done)return;if(B.vs){const g=1+B.t/75;B.q.p0??=B.q.pack;B.q.pack=B.q.p0*g;B.q.h0??=B.q.hp;B.q.hp=B.q.h0*(1+B.t/220);if((B.vz=(B.vz||0)-dt)<=0){B.vz=1;Net.vsst()}}
 if(B.sn==='grave'&&(B.sg-=dt)<=0){B.sg=8;let n=0;for(const[x,y]of B.dead.splice(-min(9,3+floor(B.s*.3))))if(n++<9){addFoe('walk',y,x,max(1,B.q.pack/10));ev('rise',x,y)}}
 if(B.s>20&&!B.vs&&(B.tz-=dt)<=0){B.tz=2.2;let n=0,X=4,Yy=random()<.5?.2:3.8;for(const e of B.foes.filter(e=>e.hp>0&&e.x<270&&!e.hid).sort((a,b)=>a.x-b.x)){if(n++>4)break;ev('zap',X,Yy,{x:e.x,y:e.y});X=e.x;Yy=e.y;hurt(e,18*pow(B.q.hp,.8),1,'thunder')}}
 {const M=!B.P&&!B.vs&&ST[B.s-1]?.mid;if(M&&!B.rd&&B.t>=M[0]&&S.clear<B.s){B.rd=1;radioS(M[1],M[2])}}
 if(B.P){B.fcd=max(0,B.fcd-dt);B.q.pack=B.q.p1*(1+.5*(PN()-1))}
 if(B.gfs.length&&B.t>=B.gfs[0]&&!B.bossSeen){B.gfs.shift();const n=B.foes.length;addFoe('walk',rnd(.6,3.4),FW+14,1);const e=B.foes[n];if(e){e.el=5;e.f={...e.f,x:4,sp:20};e.mx=e.hp=20*B.q.hp*(7+B.s*.4);e.r=9;e.mine=0;ev('elite',e.x,e.y,5)}}
 if(B.els.length&&B.t>=B.els[0]&&!B.bossSeen){B.els.shift();addElite()}for(let i=0;i<3;i++)B.cd[i]=max(0,B.cd[i]-dt);B.rage=max(0,B.rage-dt);events_(dt);
 if((B.horn-=dt)<=0){B.horn+=hornT();horn()}
 const ph=floor(B.t/14);if(ph!==B.ph){B.ph=ph;B.w=B.w2;pickLanes()}
 if(B.t<B.T&&(B.next-=dt)<=0){const pr=B.t/B.T,pool={run:['run'],crow:['crow'],toxic:['bloat','spit'],fog:['walk','run','run'],all:Object.keys(F_)}[B.sn]||Object.keys(F_).filter(k=>F_[k].from<=B.s);let r=random()*pool.reduce((a,k)=>a+F_[k].w,0),k=pool.find(k=>(r-=F_[k].w)<=0)||'walk';let z=random()*B.w.reduce((a,b)=>a+b,0),l=B.w.findIndex(w=>(z-=w)<=0);if(l<0)l=0;
  const n=max(1,B.q.pack*(.55+pr*1.15)*F_[k].pk*rnd(.8,1.2)),c=max(1,min(round(n),round(14*ZM),capF()-B.foes.length));for(let j=0;j<c;j++)addFoe(k,l,FW+12+random()*c*7,max(1,n/c));B.next=max(1.3,3.2-B.s*.05)*(1-.3*pr)*rnd(.85,1.15)}
 if(!B.warn&&B.t>=B.T-8){B.warn=1;ev('warn',0,0,bossOf(B.s).n)}
 if(!B.bossSeen&&B.t>=B.T)addBoss();
 // đội thợ
 const W=L('wk');if(W){if((B.wk+=dt*W)>=6){B.wk=0;let b=-1,p=wcap()+1;B.tiles.forEach((h,i)=>{if(h){const q=priceU(i);if(q<p){p=q;b=i}}});if(b>=0){lift(b,0);ev('wk',b)}}
  if(L('insp')&&(B.ins+=dt)>=1){B.ins=0;if(random()<.01*L('insp')*W){const T=[];B.tiles.forEach((h,i)=>h&&T.push(i));if(T.length){const i=T[floor(random()*T.length)];lift(i,0);ev('wk',i,0,1)}}}}
 for(const w of B.guards){w.atk=max(0,w.atk-dt);if((w.cd-=dt)>0)continue;let a=null,m=1e9;for(const e of B.foes){if(e.hp<=0||e.x>205*(on('fog')?.6:1)||e.hid||B.sn==='dark'&&!lit(e))continue;const q=e.x+abs(e.y-w.y)*DY*1.2;if(q<m){m=q;a=e}}if(!a){w.cd=.15;continue}w.cd=rnd(.9,1.15);w.atk=.3;ev('shot',w.x,w.y,{x:a.x,y:a.y,k:'wall'});hurt(a,5*(1+.1*L('warc'))*(1+.15*L('dmg'))*(1+.35*L('bowd')),0,'gun')}
 B.tiles.forEach((h,i)=>{const f=h&&(h.k==='mage'||h.k==='arch')&&L('f_'+h.k);if(!f||(h.f-=dt)>0)return;const e=dense(40);h.f=e?(h.k==='mage'?7:11):1;if(e){const{x,y}=e;ev('meteor',x,y);blast(x,y,h.k==='mage'?32:48,(h.k==='mage'?40:140)*f*(1+.08*L('dmg'))*(h.k==='mage'&&on('rain')?.6:1))}});
 if(L('reg')&&(B.reg-=dt)<=0){B.reg=2;B.gate=min(B.q.gate,B.gate+L('reg'))}
 if(B.tor){const T=B.tor;T.l-=dt;T.x=min(FW-40,T.x+9*dt);for(const e of B.foes)if(e.hp>0){const q=dist(e,T);if(q<95){if(!e.boss){e.x+=clamp(T.x-e.x,-46*dt,46*dt);steer(e,T.y,34*dt)}if(q<34)hurt(e,45*L('tor')*dt*(1+.08*L('dmg')),1)}}if(T.l<=0)B.tor=null}
 const sp=(B.rage>0?2:1)*(1+.07*C('quick'))*(C('last')&&B.gate<B.q.gate*.4?1.5:1),dk=B.sn==='dark',slow=(on('storm')?.75:on('blizz')?.85:1)*(C('heavy')?.75:1),rg=on('fog')?.6:1;
 // quân ta: luôn tiến về bên phải, chỉ đánh con ở ngay phía trước, không bao giờ quay lại
 for(const u of B.units){if(u.hp<=0)continue;const D=u.D,V=D.V;if(u.st>0){u.st-=dt;u.mv=0;continue}u.sti-=dt;u.cd-=dt*sp*(u.sti>0?1.4:1);u.atk=max(0,u.atk-dt);u.hit-=dt;u.mv=1;
  const back=D.r?0:7;if(u.t&&(u.t.hp<=0||u.t.x<u.x-back))u.t=null;
  if((u.rt-=dt)<=0){u.rt=.22;let t=null,m=1e9;const see=D.r?D.r*rg:32,lane=D.r?DY*1.1:26;for(const e of B.foes){if(e.hp<=0||e.x>FW-6||e.x<u.x-back)continue;const dx=e.x-u.x-(e.boss?18:0),dy=abs(e.y-u.y)*DY-(e.boss?26:0);if(dx>see||dy>lane||D.r&&(e.hid||dk&&dx>42&&!lit(e)))continue;const q=dx+dy*1.3+(e.f.fly&&!D.r?25:0)-(V?.snipe&&(e.boss||e.el)?999:0);if(q<m){m=q;t=e}}u.t=t}
  if(D.heal&&u.cd<=0){let w=null;for(const o of B.units)if(o.hp>0&&o!==u&&o.hp<o.mx*.85&&dist(o,u)<80&&(!w||o.hp/o.mx<w.hp/w.mx))w=o;if(w){let n=0;const hl=D.heal*u.m*(1+.15*L('hp'));for(const o of V?.tri?B.units:[w])if(o.hp>0&&(o===w||n<2&&o.hp<o.mx*.9&&dist(o,u)<80&&++n)){o.hp=min(o.mx,o.hp+hl);ev('heal',o.x,o.y)}u.cd=D.cd}}
  if(V?.stim&&(u.sr=(u.sr||0)-dt)<=0){u.sr=.5;for(const o of B.units)if(dist(o,u)<70)o.sti=.7}
  const t=u.t;let v=D.sp*(B.rage>0?1.25:1)*slow;
  if(t){if(D.r){v=0;u.mv=0;if(u.cd<=0){u.cd=D.cd*rnd(.9,1.1);u.atk=.3;if(D.shot==='gun'){ev('shot',u.x,u.y,{x:t.x,y:t.y,k:u.k});const tw=u.k==='bow'&&C('twin');if(u.k==='bow'){let n=C('pierce'),o2=tw?1:0;const X=t.x,Y0=t.y;if(n||o2)for(const e of B.foes){if(e===t||e.hp<=0||e.hid)continue;if(n&&e.x>X&&e.x-X<60&&abs(e.y-Y0)*DY<14){n--;hurt(e,u.d*.6,0,'gun')}else if(o2&&abs(e.x-X)<70&&abs(e.y-Y0)*DY<60){o2=0;ev('shot',u.x,u.y,{x:e.x,y:e.y,k:u.k});hurt(e,u.d*.7,0,'gun')}if(!n&&!o2)break}}hurt(t,u.d*(tw?.7:1),0,'gun')}
    else if(V?.flame){ev('flame',u.x,u.y,{x:t.x,y:t.y});blast(t.x,t.y,D.aoe*(1+.18*C('fire')),u.d*(on('rain')?.6:1),'fire')}
    else{ev(D.shot==='rocket'?'launch':'throw',u.x,u.y);const go=(e,j)=>B.shots.push({k:D.shot,x:u.x+10,y:u.y-.3,e,d:u.d*(D.shot==='fire'&&on('rain')?.6:1),p:-j*.35,dur:max(.2,dist(u,e)/(D.shot==='rocket'?260:170)),aoe:D.aoe*(1+.18*C('fire')),pool:V?.pool});go(t,0);if(V?.tri){let j=0;for(const e of B.foes)if(j<2&&e!==t&&e.hp>0&&e.x>u.x&&dist(e,u)<D.r*1.2&&dist(e,t)>26)go(e,++j)}}}}
   else{steer(u,t.y,D.sp*.7*dt);if(t.x-u.x<=12+(t.boss?18:0)&&abs(t.y-u.y)*DY<(t.boss?44:15)){v*=u.k==='knight'?.5:.12;if(u.cd<=0){u.cd=D.cd;u.atk=.3;let d=u.d;if(t.f.fly)d*=.4;if(u.k==='knight'&&u.first&&L('f_knight')){d*=1+L('f_knight');if(!t.boss)t.x+=24;ev('boom',t.x,t.y,12)}else if(V?.push&&!t.boss){t.x+=16}if(V?.stun&&!t.boss)t.stn=V.stun;u.first=0;hurt(t,d,0);if(C('vamp'))u.hp=min(u.mx,u.hp+d*.12*C('vamp'));ev('hit',t.x-4,t.y)}}}}
  u.x+=v*dt;if(u.x>FW+16)u.gone=1}
 for(const s of B.shots){s.p+=dt/s.dur;if(s.p>=1){const e=s.e;ev('boom',e.x,e.y,s.aoe,s.k);blast(e.x,e.y,s.aoe,s.d,s.k==='fire'?'fire':'boom');if(s.pool&&B.zones.length<14)B.zones.push({k:'fire',x:e.x,y:e.y,r:24,l:4,d:s.d*.35})}}B.shots=B.shots.filter(s=>s.p<1);
 const fv=on('time')?0:(on('rain')?.7:on('blizz')?.6:on('sun')?.85:on('moon')?1.2:1);
 for(const e of B.foes){if(e.hp<=0)continue;e.hit-=dt;e.atk=max(0,e.atk-dt);e.mv=0;if(!fv&&!e.boss)continue;let v=1;
  if(e.stn>0){e.stn-=dt;continue}
  if(e.el&&(e.er=(e.er||0)-dt)<=0){e.er=.5;if(e.el===1){let n=0;for(const o of B.foes)if(o!==e&&!o.boss&&o.hp>0&&o.hp<o.mx&&dist(o,e)<72){o.hp=min(o.mx,o.hp+o.mx*.09);if(n++<4)ev('heal',o.x,o.y)}}
   if(e.el===2){e.hid=e.x>50?1:0;if(e.hid)for(const u of B.units)if(u.hp>0&&abs(u.x-e.x)<34&&abs(u.y-e.y)<1){e.hid=0;break}}if(e.el===3)for(const o of B.foes)if(!o.boss&&dist(o,e)<76)o.ra=.7}
  const ra=e.ra>0?1.45:1;if(e.ra>0)e.ra-=dt;
  if(e.boss){v=(1-.08*L('bslow'))*(e.p2?1.4:1);if(e.inv>0){e.inv-=dt;continue}if(B.s>2&&!e.p2&&e.hp<=e.mx*.5){phase2(e);continue}if(L('bburn')){e.hp=max(1,e.hp-e.mx*.0025*L('bburn')*dt);if(random()<dt*9)ev('burn',e.x+rnd(-24,24),e.y)}if(L('bfreeze')&&(e.ft-=dt)<=0){e.ft=11;e.fz=.7*L('bfreeze');ev('ice',e.x,e.y)}if(e.inn){if(e.x>FW-105){e.x-=44*dt;e.mv=1;for(const u of B.units)if(u.x>e.x-34&&u.x<e.x+20&&abs(u.y-e.y)<.8)u.x=e.x-34;continue}e.inn=0;ev('quake',e.x,e.y)}
   if(e.fz>0){e.fz-=dt;continue}if(!fv)continue;
bossAI(e,dt,v);continue}
  e.cd-=dt*ra;const R=e.f.r||12;
  if((e.rt-=dt)<=0||(e.t&&e.t.hp<=0)){e.rt=.27;let t=null,m=e.f.r||30;if(!e.f.fly&&e.x<FW-6)for(const u of B.units){if(u.hp<=0||u.x>e.x+9||abs(u.y-e.y)*DY>34)continue;const q=dist(u,e);if(q<m){m=q;t=u}}e.t=t}
  const t=e.t,q=t?dist(e,t):1e9,at=e.x<=(e.f.r?46:9);
  if(q<=R||at){if(e.cd<=0){e.cd=e.f.cd;e.atk=.3;if(q<=R){if(e.f.r)ev('spit',e.x,e.y,t.x,t.y);wound(t,e.d,'bite',e)}else{if(e.f.r)ev('spit',e.x,e.y,0,e.y);gate(e.f.d*e.m*(.5+B.s*.012),e)}}}
  else{if(t)steer(e,t.y,e.f.sp*.6*dt);e.x-=(e.x>FW?max(24,e.f.sp):e.f.sp*fv*e.sw*ra)*dt;e.mv=1}}
 B.units=B.units.filter(u=>u.hp>0&&!u.gone);B.foes=B.foes.filter(e=>e.hp>0);spread(B.units,8,dt);spread(B.foes,9,dt);
}
function gate(d,e){B.gate-=d;ev('gate',0,e.y,d);if(B.gate<=0){B.gate=0;finish(0)}}

/* ========== 4. VẼ TRẬN ==========
   Vẽ theo lớp để chạy mượt: nền + xác + máu (chỉ vẽ khi có thay đổi), nhân vật (mỗi khung), căn cứ (khi đổi), thời tiết (CSS lo).
   Hình nhân vật được cắt sát mép và gộp vào vài tấm ảnh lớn. */
let PW=158;const PB=158,ORG=14,cv=$('cv'),cx=cv.getContext('2d'),bgc=$('bgc'),bgx=bgc.getContext('2d',{alpha:false}),gv=$('gv'),gx=gv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let CB=1,KBB=1,LB=48,VHB=250,vw=0,Q=1,K=1,KB=1,CK=1,VW=640,VH=250,LH=48,TOP=3,bgk='',SP_={},SH={},artK='',bossK='',warm=0;
const US_=k=>k==='knight'?46:38,FS_=k=>F_[k]?F_[k].s*1.12:150;
// tấm ảnh gộp
let atl=[];function page(){const c=mk(2048,2048),g=c.getContext('2d');const p={c,g,x:1,y:1,h:0};atl.push(p);return p}
function pack(src,ax,ay,s){ // cắt sát mép rồi xếp vào tấm lớn; s: số điểm ảnh cho 1 đơn vị
 const w=src.width,h=src.height,D=src.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>6){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0){x0=y0=0;x1=y1=0}const W=x1-x0+1,H=y1-y0+1;let P=atl[atl.length-1]||page();if(P.x+W+2>2048){P.x=1;P.y+=P.h+2;P.h=0}if(P.y+H+2>2048)P=page();
 P.g.drawImage(src,x0,y0,W,H,P.x,P.y,W,H);const r={c:P.c,sx:P.x,sy:P.y,sw:W,sh:H,dx:(x0-ax*s)/s,dy:(y0-ay*s)/s,dw:W/s,dh:H/s};P.x+=W+2;P.h=max(P.h,H);return r}
const put_=(g,r,x,y)=>g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,x+r.dx,y+r.dy,r.dw,r.dh);
function dark(c,col,a){const m=mk(c.width,c.height),g=m.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,m.width,m.height);return m}
function kind(name,fn,H,flip,frs){const b=bake(fn,H*KB,flip,frs),q=H/BH,s=KB,ax=b.ax*q,ay=b.ay*q,r={f:b.f.map(c=>pack(c,ax,ay,s)),s:b.sh.map(c=>pack(c,ax,1.5,s)),H};
 r.burn=pack(dark(b.f[1],'#0a0706',.88),ax,ay,s);r.dead=[0,1].map(()=>{const im=b.f[5],m=ceil(hypot(im.width,im.height)*.8),c=mk(m,m),g=c.getContext('2d');g.translate(m/2,m/2);g.rotate((flip?1:-1)*PI/2+rnd(-.35,.35));g.drawImage(im,-im.width/2,-im.height*.56);return pack(dark(c,'#0a080c',.52),m/2/s,m/2/s,s)});return r}
const GIB={};function gibs(){const G=(n,sz,f)=>{const s=KB*sz/40,c=mk(40*s,40*s),g=c.getContext('2d');g.scale(s,s);g.translate(20,20);g.lineJoin=g.lineCap='round';LW=.7;f(g);LW=1;relief(c,s*.5);return pack(c,sz/2,sz/2,KB)};
 const gore=(g,x,y)=>{El(g,x,y,5,4,'#8d1018',2);El(g,x+1,y-1,2,1.6,'#e8d8c0',0)};
 for(const[t,a]of[['z',['#8a9a6e','#6f7d58']],['h',['#c9a184','#6d4a3a']]]){
  GIB[t]=[G('head',13,g=>{S_(g,'M-9 2C-10 -11 9 -13 10 -1C10 5 7 9 2 10L-5 9Z',a[0]);El(g,3,-2,2.4,2.6,'#0c0b0d',0);El(g,8,-2,1.8,2.2,'#0c0b0d',0);S_(g,'M1 5L8 4',0,2.4);gore(g,-4,10)}),
   G('arm',15,g=>{limb(g,[[-12,-2],[0,3],[11,-2]],6,a[0]);claw(g,12,-3,a[0]);gore(g,-13,-2)}),G('leg',16,g=>{limb(g,[[-12,-4],[0,0],[9,8]],8,a[1]);S_(g,'M6 5L15 9L12 15L4 12Z','#241f1d');gore(g,-13,-5)}),
   G('rib',14,g=>{El(g,0,0,12,9,'#7a0e16');for(const y of[-4,0,4])S_(g,`M-8 ${y}C-3 ${y-4} 4 ${y-4} 9 ${y}`,0,2.6,'#d8ccaa')}),G('gut',11,g=>{S_(g,'M-12 2C-6 -8 0 8 5 -2C8 -8 12 -2 13 4',0,7,'#4a0a10');S_(g,'M-12 2C-6 -8 0 8 5 -2C8 -8 12 -2 13 4',0,4.6,'#b04a50')})]}
 GIB.shell=G('shell',5,g=>{S_(g,'M-14 -6H14V6H-14Z','#d8a83a',3);S_(g,'M-14 -6H-9V6H-14Z','#a87a20',2)});
 const soft=(n,col,a)=>{const s=KB,c=mk(24*s,24*s),g=c.getContext('2d'),R=g.createRadialGradient(12*s,12*s,0,12*s,12*s,12*s);R.addColorStop(0,col+a);R.addColorStop(1,col+'00');g.fillStyle=R;g.fillRect(0,0,24*s,24*s);GIB[n]=pack(c,12,12,s)};
 soft('glow','#ffd67a','ff');soft('fire','#ff7a1a','ee');soft('smoke','#8a857c','99');soft('mist','#9a0c16','99');soft('acid','#a8e03a','cc');soft('soul','#7fe0c0','ee');
 {const s=KB,c=mk(40*s,30*s),g=c.getContext('2d');g.scale(s,s);g.translate(20,6);g.lineJoin='round';S_(g,'M-9 2L-11 20M9 2L11 20',0,3.4);S_(g,'M-9 2L-11 20M9 2L11 20',0,1.8,'#7a5a3a');S_(g,'M-13 -1H13V4H-13Z','#7a5a3a',1.6);S_(g,'M-5 -1V4M4 -1V4',0,.9);for(const x of[-8,0,8])El(g,x,8,5,3.4,'#8a7a58',1.4);relief(c,s*.5);GIB.plat=pack(c,20,6,KB)}
 {const s=KB*1.2,c=mk(30*s,24*s),g=c.getContext('2d');g.scale(s,s);g.translate(4,12);S_(g,'M0 0L7 -3L10 -9L13 -3L25 0L13 3L10 9L7 3Z','#ffb43a',0);S_(g,'M1 0L8 -1.600L19 0L8 1.600Z','#fff6d8',0);GIB.muz=pack(c,4*1.2,12*1.2,KB)}
 for(const k in TRAPA){const s=KB,c=mk(84*s,56*s),g=c.getContext('2d');g.scale(s,s);g.translate(42,30);g.lineJoin=g.lineCap='round';TRAPA[k](g);if(k!=='gas')relief(c,s*.5);GIB['t'+k]=pack(c,42,30,KB)}}
// hình theo tên: nhà tiến hóa và boss giai đoạn 2 chỉ vẽ khi cần tới
const spr=k=>SP_[k]||(SP_[k]=HK.includes(k.split(/[+@]/)[0])?kind(k,(g,p)=>unit(g,k,p),US_(k.split(/[+@]/)[0])*(k.includes('+')?1.08:1)):k[0]==='B'||k[0]==='C'?kind(k,k[0]==='C'?boss2f(k.slice(1)):FA[k.slice(1)][0],(BSZ[k.slice(1)]||150)*(k[0]==='C'?1.1:1),1,BFR):null);
function art(){const s=KB.toFixed(3);if(artK!==s){artK=s;atl=[];SP_={};bossK='';for(const k of HK){SH[k]=bakeHouse(k,min(62,LB*1.12)*KBB);SP_[k]=kind(k,(g,p)=>unit(g,k,p),US_(k))}for(const k in F_)FA[k].forEach((f,i)=>SP_[k+i]=kind(k,f,FS_(k),1));gibs()}
 const b=bossOf(B.s).k;if(bossK!==b){bossK=b;atl.push({x:9999,y:9999,h:0});atl.pop();delete SP_['C'+b];spr('B'+b);spr('C'+b)}for(const h of B.tiles)if(h?.ev>=0)spr(h.k+'+'+h.ev)}
function size(){const w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;if(w<50||h<50)return;const dpr=min(2,devicePixelRatio||1);CB=min(h/244,w/540);KBB=CB*dpr;VHB=h/CB;LB=(VHB-6)/ROW;CK=CB/ZM;KB=CK*dpr;K=KB*Q;VW=w/CK;VH=h/CK;PW=PB*ZM;FW=VW-PW;LH=LB*ZM;TOP=3*ZM;vw=w;
 cv.width=round((FW+ORG)*K);cv.height=round(VH*K);cv.style.left=(PW-ORG)*CK+'px';cv.style.width=(FW+ORG)*CK+'px';cv.style.height=h+'px';
 if(bgc.width!==round(w*dpr)||bgc.height!==round(h*dpr)){bgc.width=round(w*dpr);bgc.height=round(h*dpr);bgk=''}
 gv.width=round((PB-9)*KBB);gv.height=round(VHB*KBB);gv.style.width=(PB-9)*CB+'px';gv.style.height=h+'px';$('wx').style.left=(PB+4)*CB+'px';gsig2='';art()}
let rt;new ResizeObserver(()=>{clearTimeout(rt);if(!vw){if(B)size()}else rt=setTimeout(()=>{if(B)size()},120)}).observe($('field'));
const Y=y=>TOP+(y+.7)*LH;let clock=0,shake=0,sel=null,pick=null,hornF=0,gsig2='';
/* ---- hạt: drops = máu/mảnh vụn đặc màu, puffs = khói lửa mềm, bits = khúc xác và vỏ đạn ---- */
let drops=[],puffs=[],bits=[],dy=[],tx=[],trs=[],flash_=[],stamps=0;const bolts=[],crates=[],pings=[],teles=[],zaps=[];
const BL=['#8d0f18','#a8141f','#6a0a12'],AC=['#8fbf3a','#b8e04a'];
const spray=(x,y,g,n,dx,v=90,c=BL)=>{if(!S.gore&&c===BL)return;for(let i=0;i<n&&drops.length<420;i++){const a=rnd(-.9,.5),q=rnd(.25,1)*v;drops.push({x,y,vx:(dx||rnd(-1,1))*cos(a)*q,vy:sin(a)*q-rnd(10,40),g:g+rnd(-4,7),l:1.4,c:c[floor(random()*c.length)],s:rnd(.7,2.1)})}};
const spark=(x,y,c,n,v=50,s=1.6)=>{for(let i=0;i<n&&drops.length<420;i++){const a=random()*7,q=rnd(.3,1)*v;drops.push({x,y,vx:cos(a)*q,vy:sin(a)*q-20,l:rnd(.2,.5),c,s})}};
const smoke=(k,x,y,n,v=14,s=1,l=.6)=>{for(let i=0;i<n&&puffs.length<90;i++)puffs.push({k,x:x+rnd(-4,4)*s,y:y+rnd(-3,3)*s,vx:rnd(-v,v),vy:rnd(-v,0)-6,l:l*rnd(.7,1.2),m:l*1.2,s:s*rnd(.7,1.2)})};
const chunk=(x,y,t,n,v=95)=>{if(!S.gore){smoke('smoke',x,y-8,3,20,1.2);return}for(let i=0;i<n&&bits.length<70;i++)bits.push({r:GIB[t][i%5],x,y:y-rnd(8,18),vx:rnd(-v,v),vy:-rnd(50,140),g:y+rnd(-5,8),a:random()*6,w:rnd(-11,11),l:3,b:1})};
const word=(x,y,t,c,b)=>{if(tx.length>10)tx.shift();tx.push({x:x+rnd(-5,5),y,t,c,b,l:.7})};
// in thẳng máu và xác lên lớp nền: hàng nghìn xác vẫn không nặng
const at=(x,y,w=26)=>{bgx.setTransform(KB,0,0,KB,PW*KB,0);bgx.save();bgx.beginPath();bgx.rect(8,0,FW,VH);bgx.clip()};
function pool(x,y,r,c='#5c0a11'){if(!S.gore&&c==='#5c0a11')return;at();bgx.fillStyle=c;bgx.globalAlpha=.62;bgx.beginPath();for(let i=0;i<4;i++){const a=x+rnd(-.7,.7)*r,b=y+rnd(-.28,.28)*r,q=rnd(.35,.8)*r;bgx.moveTo(a+q,b);bgx.ellipse(a,b,q,q*.5,0,0,7)}bgx.fill();bgx.restore()}
function stamp(r,x,y,a=1){at();bgx.globalAlpha=a;put_(bgx,r,x,y);bgx.restore()}
function crater(x,y,r){if(x<8)return;at();const g=bgx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#050406b0');g.addColorStop(1,'#05040600');bgx.translate(x,y);bgx.scale(1,.6);bgx.translate(-x,-y);bgx.fillStyle=g;bgx.fillRect(x-r,y-r,r*2,r*2);bgx.restore()}
/* ---- các kiểu chết ---- */
function die(e,y){const sp=spr(e.sp);if(!sp)return;const hum=e.hum,t=hum?'h':'z',c=e.cause,x=e.x;let k='fall';
 if(c==='boom'||c==='mine'||e.over>2.6&&c!=='burn')k='gib';else if(c==='fire'||c==='burn')k='burn';else if(c==='thunder')k='shock';else if(c==='gun'&&random()<.45)k='head';else if(c==='melee'&&random()<.35)k='slice';if(e.fly&&k!=='gib')k='drop';
 if(!S.gore&&(k==='head'||k==='slice'))k='fall';
 if(k==='gib'){chunk(x,y,t,min(6,e.many?4:6));spray(x,y-12,y,16,0,130);smoke('mist',x,y-10,3,16,1.3,.5);pool(x,y,15);sfx('gib');return}
 if(dy.length>46){pool(x,y,10);stamp(sp.dead[0],x,y-2);return}
 if(k==='head'){if(bits.length<70)bits.push({r:GIB[t][0],x,y:y-sp.H*.55,vx:e.dir*rnd(20,60),vy:-rnd(70,120),g:y+3,a:0,w:e.dir*8,l:3,b:1});smoke('mist',x,y-sp.H*.55,2,8,.9,.35);sfx('gib')}
 if(k==='slice')sfx('slice');spray(x,y-12,y,k==='fall'?5:9,e.dir,85);
 dy.push({k,sp,x,y,t:0,d:{fall:.5,head:.85,slice:.7,burn:1.1,shock:.7,drop:.45}[k],dir:e.dir,f:sp.f[random()<.5?5:1],z:random()})}
function dying(dt){for(let i=dy.length;i--;){const d=dy[i];d.t+=dt;const p=min(1,d.t/d.d),q=d.sp.H*.72,e=p*p;let x=d.x,y=d.y;
  if(p>=1){dy[i]=dy[dy.length-1];dy.pop();if(d.k==='burn'){crater(x,y,13);stamp(d.sp.dead[0],x,y-2,.8);smoke('smoke',x,y-6,2,8,1.2,.9)}else{if(d.k!=='shock')pool(x+d.dir*6,y,d.k==='slice'||d.k==='head'?14:10);stamp(d.sp.dead[d.z<.5?0:1],x+d.dir*7,y-3)}continue}
  const R=d.k==='burn'?d.sp.burn:d.f;cx.save();
  if(d.k==='fall'){cx.translate(x+d.dir*7*e,y);cx.rotate(d.dir*1.45*e);put_(cx,R,0,0)}
  else if(d.k==='drop'){cx.translate(x,y);cx.rotate(d.dir*4*e);put_(cx,R,0,-2*(1-e)*0)}
  else if(d.k==='head'){const a=max(0,(p-.45)/.55);cx.translate(x+d.dir*6*a,y);cx.rotate(d.dir*1.45*a*a);const cut=.3;cx.drawImage(R.c,R.sx,R.sy+R.sh*cut,R.sw,R.sh*(1-cut),R.dx,R.dy+R.dh*cut,R.dw,R.dh*(1-cut));if(p<.6&&random()<.7)drops.push({x:x+rnd(-1,1),y:y-q*.72,vx:rnd(-14,14),vy:-rnd(50,95),g:y+rnd(-3,5),l:1.2,c:BL[floor(random()*3)],s:rnd(.8,2)})}
  else if(d.k==='slice'){const cut=.5,a=max(0,(p-.35)/.65);cx.save();cx.translate(x,y);cx.rotate(-d.dir*1.3*a*a);cx.drawImage(R.c,R.sx,R.sy+R.sh*cut,R.sw,R.sh*(1-cut),R.dx,R.dy+R.dh*cut,R.dw,R.dh*(1-cut));cx.restore();cx.translate(x+d.dir*16*p,y-q*.5+q*.5*e);cx.rotate(d.dir*1.7*p);cx.drawImage(R.c,R.sx,R.sy,R.sw,R.sh*cut,R.dx,-R.dh*cut,R.dw,R.dh*cut);if(random()<.5)spray(x,y-q*.45,y,1,d.dir,50)}
  else if(d.k==='burn'){const a=max(0,(p-.6)/.4);cx.translate(x+sin(d.t*22)*2-p*6,y);cx.scale(1,1-a*.75);put_(cx,R,0,0);if(random()<.55)smoke('fire',x+rnd(-4,4),y-rnd(4,q),1,6,.7,.35)}
  else{const j=sin(d.t*70)*1.6*(1-p);cx.translate(x+j,y);cx.rotate(p>.6?d.dir*1.45*pow((p-.6)/.4,2):0);put_(cx,floor(d.t*24)%2&&p<.6?d.sp.burn:R,0,0);if(random()<.3)spark(x,y-rnd(4,q),'#bcd4ff',1,40,1.2)}
  cx.restore()}}
/* ---- sự kiện từ trận đánh ---- */
let blip=0,EVk='';
function events(){let n=0,m=0,sh=0;for(const e of EV){const y=Y(e.y||0);switch(e.k){
 case'dmg':{if(e.c)word(e.x,y-24,fmt(max(1,e.v.d)),'#ff5a3a',1);const ca=e.v.ca;if(n++<14&&ca!=='burn'){if(e.v.ar){spark(e.x-3,y-12,'#ffd67a',3,70,1);if(ca==='gun')sfx('clank')}else spray(e.x,y-rnd(8,16),y,ca==='gun'?4:3,ca==='gun'||ca==='melee'?1:0,ca==='gun'?100:70)}break}
 case'hit':if(m++<6)sfx('hit');break;
 case'flame':{const X=e.x+16,Z=y-15,TX=e.v.x,TY=Y(e.v.y)-10;for(let i=0;i<5;i++){const q=random();smoke('fire',X+(TX-X)*q,Z+(TY-Z)*q,1,10+q*16,.4+q*.9,.28)}sfx('fire');break}
 case'trap':snd('buy');smoke('smoke',e.x,y,3,10,.8,.5);break;case'snap':spark(e.x,y-3,'#b8bec2',9,60,1.3);break;
 case'loot':word(e.x,y-34,e.v,'#e8c65a',1);spark(e.x,y-14,'#ffd65a',16,120,1.8);snd('buy');break;
 case'elite':{const E=EL_[e.v];say(E.n+': '+E.e,2200);snd('omen');break}
 case'phase':for(let i=0;i<3;i++)setTimeout(()=>{spray(e.x,y-40,y,24,0,190);smoke('mist',e.x,y-40,5,34,2.4,.8);smoke('fire',e.x,y-30,6,50,2,.6);shake=.5},i*420);flash_.push({x:e.x,y:y-30,r:130,l:.8,c:'#ff2a1a'});say(e.v+' hóa điên!',2400);snd('roar');break;
 case'scream':flash_.push({x:e.x,y:y-20,r:170,l:.5,c:'#8a1a24'});shake=.4;if(e.v)say(e.v,1500);snd('roar');break;
 case'tele':teles.push({x:e.x,y,r:e.v.r,w:e.v.w,l:e.v.w,line:e.v.line});break;case'cast':snd('omen');shake=max(shake,.12);break;
 case'wave':{const c=['#ff5a4a','#6aff9a','#7ab8ff'][e.c||0];for(let i=0;i<3;i++)flash_.push({x:e.x,y:y-20,r:e.v*(.5+i*.3),l:.35+i*.14,c,nf:1});shake=.35;snd(e.c===2?'thunder':'roar');break}
 case'laser':zaps.push({x:e.x-20,y:y-52,X:0,Y:Y(e.v.y),l:.45,w:9,c:'#ff4a3a'});for(let i=0;i<9;i++){crater(e.x*i/9,Y(e.v.y),16);smoke('fire',e.x*i/9,Y(e.v.y)-4,2,14,1,.6)}shake=.5;sfx('boom');snd('ice');break;
 case'zap':zaps.push({x:e.x,y:e.x<8?y-60:y-14,X:e.v.x,Y:Y(e.v.y)-14,l:.18,w:2.4,c:'#8ad8ff',j:1});snd('ice');break;
 case'bolt2':zaps.push({x:e.x-10,y:y-60,X:e.v.x,Y:Y(e.v.y)-8,l:.3,w:3,c:e.v.k?'#c0303a':'#6aff9a',j:1});smoke(e.v.k?'mist':'soul',e.v.x,Y(e.v.y)-8,4,20,1.2,.5);if(e.v.k){chunk(e.v.x+8,Y(e.v.y),'z',3)}break;
 case'chat':Net.bubble(e.x,SAY[e.v]);sfx('throw');break;
 case'gift':Net.bubble(e.x,'Tặng '+fmt(e.v)+' cho '+Net.nm(e.y));snd('buy');break;
 case'fixed':spark(4,VH*.3,'#ffd65a',12,90,1.6);spark(4,VH*.7,'#ffd65a',12,90,1.6);Net.bubble(e.x,'Đã vá rào');snd('buy');break;
 case'ping':pings.push({x:e.x,y,c:PCOL[e.c]||'#fff',l:4});snd('horn');break;
 case'gifted':crates.push({x:e.x,y,l:2.6,g:1});word(e.x,y-26,e.v,'#ffd65a',1);spark(e.x,y-10,'#ffd65a',14,110,1.8);snd('buy');break;
 case'fw':{const c=['#ff5a8a','#ffd65a','#5ad0ff','#8aff7a'][e.v]||'#ffd65a';for(let i=0;i<34&&drops.length<420;i++){const a=i/34*7,q=rnd(70,130);drops.push({x:e.x,y:y-44,vx:cos(a)*q,vy:sin(a)*q-20,l:rnd(.5,1),c:i%3?c:'#fff',s:1.7})}flash_.push({x:e.x,y:y-40,r:46,l:.4,c});sfx('boom');break}
 case'evo':{const i=e.x;tips.push({i,t:e.v,l:1.6});snd('win');hornF=.5;break}
 case'shot':{const v=e.v,G={bow:[17,-15],church:[14,-15],wall:[15,-24]}[v.k]||[15,-15],X=e.x+G[0],Z=y+G[1],TY=Y(v.y)-rnd(9,15);if(trs.length<50)trs.push({x:X,y:Z,X:v.x,Y:TY,l:.09,m:.09});if(sh++<16){flash_.push({k:'muz',x:X,y:Z,l:.06,m0:.06,s:v.k==='church'?.42:.56,a:Math.atan2(TY-Z,v.x-X)});smoke('smoke',X+4,Z,1,7,.45,.35);if(bits.length<60)bits.push({r:GIB.shell,x:X-9,y:Z,vx:-rnd(12,34),vy:-rnd(35,60),g:y+rnd(-1,5),a:0,w:rnd(-20,20),l:.9})}sfx(v.k==='church'?'pistol':v.k==='wall'?'far':'rifle');break}
 case'launch':{const X=e.x+18,Z=y-16;flash_.push({k:'muz',x:X,y:Z,l:.1,m0:.1,s:.95,a:0});smoke('smoke',e.x-14,y-17,4,20,1.1,.6);sfx('rocket');break}
 case'throw':sfx('throw');break;
 case'die':{const v=e.v;die({x:e.x,sp:v.sp,cause:v.ca,over:v.o,dir:v.ca==='gun'||v.ca==='melee'?1:random()<.5?1:-1,fly:v.fly},y);if(v.x&&random()<.3)puffs.push({k:'soul',x:e.x,y:y-12,vx:rnd(-4,4),vy:-26,l:.7,m:.7,s:.35});sfx('die');break}
 case'fall':if(e.c){die({x:e.x,sp:e.c,hum:1,cause:e.v,over:0,dir:-1},y);sfx('fall')}else smoke('soul',e.x,y-10,3,10,.6);break;
 case'luck':word(e.x,y-34,'Trúng mánh!','#b8e04a',1);break;case'horn':hornF=.5;snd('horn');break;
 case'burst':crater(e.x,y,22);pool(e.x,y,20,'#4a5a1a');flash_.push({x:e.x,y:y-6,r:e.v,l:.35,c:'#8fbf3a'});spray(e.x,y-9,y,12,0,120,AC);chunk(e.x,y,'z',4);sfx('boom');break;
 case'boom':if(e.v>14)crater(e.x,y,e.v*.7);flash_.push({x:e.x,y:y-7,r:e.v,l:.26,c:'#ff8a2a'});smoke('fire',e.x,y-8,5,26,e.v/20,.4);smoke('smoke',e.x,y-12,3,14,e.v/18,.9);if(e.v>14)spark(e.x,y-8,'#ffc85a',7,120,1.4);sfx(e.c==='fire'?'fire':'boom');break;
 case'heal':smoke('acid',e.x,y-16,1,5,.4,.5);break;case'burn':smoke('fire',e.x,y-rnd(5,60),1,6,.8,.45);break;
 case'ice':flash_.push({x:e.x,y:y-30,r:60,l:.4,c:'#a5dcec'});spark(e.x,y-30,'#dff2f8',20,90,2);snd('ice');break;
 case'meteor':crater(e.x,y,42);flash_.push({x:e.x,y:y-6,r:50,l:.45,c:'#ff7a2a',m:1});smoke('fire',e.x,y-10,8,40,1.8,.5);smoke('smoke',e.x,y-14,5,18,2,1.1);shake=max(shake,.2);sfx('boom');break;
 case'star':crater(e.x,y,60);for(let i=0;i<7;i++)flash_.push({x:e.x+cos(i*2.4)*(i?42:0),y:y+sin(i*2.4)*(i?22:0),r:34,l:.35+i*.05,c:'#ff8a2a',m:1});smoke('fire',e.x,y-10,14,70,2.2,.6);smoke('smoke',e.x,y-16,8,30,2.6,1.3);shake=.4;sfx('boom');break;
 case'spit':for(let i=0;i<6;i++)drops.push({x:e.x+(e.v-e.x)*i/6,y:y-15+(Y(e.c)-y+4)*i/6-sin(i/6*PI)*9,vx:0,vy:0,l:.1+i*.06,c:'#b8e04a',s:2.8});break;
 case'quake':crater(e.x,y,70);flash_.push({x:e.x,y,r:85,l:.4,c:'#a8242a'});shake=.4;snd('roar');break;case'acid':for(let i=0;i<26;i++)drops.push({x:e.x,y:y-36,vx:-rnd(90,240),vy:rnd(-15,60),l:rnd(.3,.65),c:AC[i%2],s:rnd(3,6)});snd('roar');break;
 case'gate':shake=max(shake,.1);word(14,y-22,'-'+round(max(1,e.v)),'#ff5a4a',1);spark(4,y-10,'#a89a7a',3,50);snd('wall');break;
 case'build':snd('buy');break;
 case'warn':say(e.v+' sắp tới',1800);snd('omen');break;case'boss':Nhac.set('boss');say(e.v+' xuất hiện!',2600);shake=.9;flash_.push({x:FW-30,y:VH*.5,r:120,l:.7,c:'#c8202a'});snd('roar');break;
 case'bdie':for(let i=0;i<4;i++)setTimeout(()=>{const X=e.x+rnd(-26,26),Z=y+rnd(-6,10);chunk(X,Z,'z',5,150);spray(X,Z-30,Z,34,0,190);pool(X,Z,34);smoke('mist',X,Z-34,4,30,2.6,.8);sfx('gib');shake=.4},i*230);{const sp=spr(e.v||'B'+bossK);if(sp)dy.push({k:'fall',sp,x:e.x,y,t:0,d:1.1,dir:1,f:sp.f[5],z:0})}shake=.7;snd('roar');break;
 case'say':say(e.v);break;case'crate':crates.push({x:e.x,y,l:2.6});word(e.x,y-20,e.v,'#e8c65a',1);snd('buy');break;case'rise':smoke('smoke',e.x,y-4,3,14,1,.6);flash_.push({x:e.x,y,r:16,l:.4,c:'#6a4a8a'});break;
 case'ev':{const E=E_[e.v];$('evn').textContent=E.n;$('eve').textContent=E.e;$('evb').dataset.g=E.g;$('evb').classList.add('s');clearTimeout(evTm);evTm=setTimeout(()=>$('evb').classList.remove('s'),3600);snd(E.s?'omen':e.v==='storm'||e.v==='rain'?'thunder':'horn');break}
 case'thunder':bolts.push({x:e.x,y,l:.28,z:random()});crater(e.x,y,22);spark(e.x,y-6,'#dfe8ff',10,110,1.6);if(!calm){const b=$('bolt');b.classList.remove('s');void b.offsetWidth;b.classList.add('s')}shake=max(shake,.16);snd('thunder');break;
 case'wk':{const i=e.x;tips.push({i,t:e.v?'Lóe sáng!':'Thợ +1',l:.9});break}
 case'win':say('Sống sót qua đêm',1700);snd('win');break;case'lose':say('Rào chắn đã vỡ',1700);snd('lose')}}EV.length=0}
let sayT,evTm,tips=[];const say=(t,ms=1300)=>{const m=$('msg');m.textContent=t;m.classList.add('s');clearTimeout(sayT);sayT=setTimeout(()=>m.classList.remove('s'),ms)};
function txt(g,t,x,y,s,c,lw=3){if(g===cx){const z=1+(ZM-1)*.75;s*=z;lw*=z}g.font='600 '+s+'px Oswald,"Arial Narrow",sans-serif';if(lw){g.lineWidth=lw;g.strokeStyle='#0c0b0d';g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)}
/* ---- lớp căn cứ: chỉ vẽ lại khi có thay đổi ---- */
function base(dt){const LH=LB,KB=KBB,VH=VHB,TOP=3,PW=PB,Y=y=>TOP+(y+.7)*LH;hornF=max(0,hornF-dt);let anim=hornF>0||tips.length||(H_[pick]&&1);const EL=evoLv(),fu=full();for(const h of B.tiles)if(h&&(h.pop>0||h.lv>=EL&&!(h.ev>=0)))anim=1;
 const sig=B.id+'|'+sel+'|'+pick+'|'+B.tiles.map((h,i)=>h?h.k+h.lv+'e'+h.ev+'o'+h.o+(B.gold>=priceU(i)?1:0):'').join();if(!anim&&sig===gsig2)return;gsig2=anim?'':sig;
 const g=gx,rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};g.setTransform(KB,0,0,KB,0,0);g.clearRect(0,0,PW,VH);g.textAlign='center';g.lineJoin='round';
 for(let i=0;i<NT;i++){const x=5+(i%3)*48,y=TOP+floor(i/3)*LH,h=B.tiles[i],W=44,X=x+2;
  if(sel!==null&&B.tiles[sel]&&nbs(sel).includes(i))rr(X,y+2,W,LH-4,3,'#e0a02c44');
  if(H_[pick]&&!h&&!fu){rr(X,y+2,W,LH-4,3,`rgba(143,191,58,${.24+.14*sin(clock*5)})`);txt(g,'+',x+24,y+LH/2+8,24,'#e8e0cf')}
  if(h){if(hornF>0){g.globalAlpha=hornF;rr(X,y+2,W,LH-4,3,'#ffd65a');g.globalAlpha=1}
   const im=SH[h.k],q=min(1,41/(im.width/KB)),w=im.width/KB*q,hh=im.height/KB*q,p=1+sin(h.pop/.4*PI)*.14,by=y+LH-12;g.drawImage(im,x+24-w*p/2,by-hh*p,w*p,hh*p);
   if(B.P&&B.P[h.o])rr(X+1,y+3,W-2,3.5,1.5,PCOL[h.o]);if(h.ev>=0){S_(g,`M${x+10} ${y+14}l2.6 5.400 6 .8-4.400 4.100 1.100 6-5.300-2.900-5.300 2.900 1.100-6-4.400-4.100 6-.8Z`,h.ev?'#7ab8ff':'#ffb43a',1.6)}else if(h.lv>=EL){const z=.5+.5*sin(clock*6);g.lineWidth=2;g.strokeStyle=`rgba(255,214,90,${.4+z*.6})`;g.beginPath();g.roundRect(X,y+2,W,LH-4,3);g.stroke();txt(g,'Tiến hóa!',x+24,y+22,9.5,'#ffd65a',3)}
   const q2=info(i);txt(g,'C'+h.lv,x+11,y+11,9,'#e8c65a',2.5);txt(g,'+'+fmt(q2.n),x+36,y+11,9,q2.b?'#a8e05a':'#e8e0cf',2.5);
   const pr=priceU(i),ok=B.gold>=pr;rr(x+6,y+LH-13,36,10,2,ok?'#4f7a2a':'#6a1a1e');txt(g,fmt(pr),x+24,y+LH-5,9,'#fff',0)}
  if(sel===i){g.lineWidth=2.4;g.strokeStyle='#e8c65a';g.beginPath();g.roundRect(X,y+2,W,LH-4,3);g.stroke()}}
 tips=tips.filter(t=>(t.l-=dt)>0);for(const t of tips)txt(g,t.t,29+(t.i%3)*48,Y(floor(t.i/3))-20+t.l*12,10,'#7fe0c0')}
/* ---- khung hình chính ---- */
let AL=[],alN=-1;const lerp=(o,a)=>o.px===undefined?o.x:o.px+(o.x-o.px)*a,lery=(o,a)=>o.py===undefined?o.y:o.py+(o.y-o.py)*a;
function frame(o){if(o.boss){if(o.inv>0||o.wind>0||o.lp>0)return 9+floor(clock*(o.wind>0?5:9))%3;if(o.atk>0)return o.atk>.28?6:o.atk>.12?7:8;return o.mv||o.chg>0?floor(clock*(o.p2||o.chg>0?9:5.5))%6:0}const gun=o.D&&o.D.r;if(o.atk>0)return gun?(o.atk>.18?5:1):o.atk>.16?4:5;if(gun&&!o.mv)return 1;if(o.mv||o.f?.fly)return floor((clock*(o.k==='run'||o.k==='knight'?1.8:1.05)+o.ph)*7)%4;return floor((clock+o.ph)*2)%2}
function draw(dt,a){clock+=dt;const li=floor((B.s-1)/3)%4,key=li+'|'+bgc.width+'|'+bgc.height+'|'+B.id;if(bgk!==key){bgk=key;art();const g=ground(li,VW,VH,LB,KB,(PB-4)*ZM,ZM);bgx.setTransform(1,0,0,1,0,0);bgx.drawImage(g,0,0);bgx.setTransform(KB,0,0,KB,0,0);if(B.s>30){const q=['#ff9a4a2e','#5a7aff2a','#c8d8ff26','#0a0a2a66','#8a2aff2a','#ffd08a2e'][floor(B.s/2)%6];bgx.fillStyle=q;bgx.fillRect(PW,0,VW,VH)}else if(B.s>20){bgx.fillStyle='#8a101a22';bgx.fillRect(PW,0,VW,VH)}decor(bgx,VW,VH,PW,ZM);bgx.setTransform(1,0,0,1,0,0)}
 base(dt);if(shake>0){shake-=dt;if(!calm){const q=min(1,shake*4)*2.2*CK;cv.style.transform=bgc.style.transform=shake>0?`translate3d(${rnd(-q,q)}px,${rnd(-q,q)}px,0)`:''}}
 const g=cx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(K,0,0,K,ORG*K,0);g.lineJoin=g.lineCap='round';g.textAlign='center';
 const left=14-B.t%14;if(B.go&&!B.done&&B.t<B.T)for(let l=0;l<ROW;l++){const hot=B.w[l]>1,soon=left<5&&B.w2[l]>1;if(hot||soon){g.globalAlpha=soon&&!hot?.5+.5*sin(clock*9):1;S_(g,`M${FW-20} ${Y(l)-LH*.18}l9 -16l9 16Z`,soon&&!hot?'#e0a02c':'#b3202a',1.8);g.globalAlpha=1}}
 if(B.gate/B.q.gate<.35&&!calm){g.globalAlpha=.25+.2*sin(clock*6);g.fillStyle='#ff2a1a';g.fillRect(-9,0,12,VH);g.globalAlpha=1}
 if(alN!==B.n){alN=B.n;AL=B.units.concat(B.foes);AL.sort((p,q)=>(p.boss?9:p.y)-(q.boss?9:q.y))}
 for(let i=teles.length;i--;){const q=teles[i];q.l-=dt;if(q.l<=0){teles.splice(i,1);continue}const p=1-q.l/q.w,X=q.x,Z=q.y;g.fillStyle=`rgba(255,40,26,${.12+.16*p})`;g.strokeStyle=`rgba(255,80,50,${.55+.4*sin(clock*22)})`;g.lineWidth=2;g.beginPath();if(q.line)g.roundRect(X-q.r,Z-LH*.32,q.r*2,LH*.6,6);else g.ellipse(X,Z,q.r,q.r*.62,0,0,7);g.fill();g.stroke();if(!q.line){g.beginPath();g.ellipse(X,Z,q.r*p,q.r*.62*p,0,0,7);g.stroke()}}
 if(B.s>20&&!B.vs)for(const l of[.2,3.8]){const X=4,Z=Y(l)-8;S_(g,`M${X-9} ${Z}L${X-4} ${Z-46}H${X+4}L${X+9} ${Z}Z`,'#3a464c',1.8);S_(g,`M${X-7} ${Z-14}H${X+7}M${X-5} ${Z-28}H${X+5}`,0,1.6);const r=GIB.soul,k=14+sin(clock*9+l)*3;El(g,X,Z-51,6,6,'#7ad8ff',1.6);g.globalCompositeOperation='lighter';g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,X-k,Z-51-k,k*2,k*2);g.globalCompositeOperation='source-over'}
 // vũng lửa, vũng axit và bẫy nằm sát mặt đường
 for(const z of B.zones){const y=Y(z.y),f=z.k==='fire',q=min(1,z.l*1.5);if(f&&z.l0===undefined){z.l0=1;crater(z.x,y,z.r*.8)}const r=GIB[f?'fire':'acid'];g.globalAlpha=q*(.6+.12*sin(clock*9+z.x));g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,z.x-z.r*1.25,y-z.r*.68,z.r*2.5,z.r*1.36);g.globalAlpha=1;if(random()<dt*(f?26:9))smoke(f?'fire':'acid',z.x+rnd(-.7,.7)*z.r,y+rnd(-.35,.35)*z.r,1,f?8:4,f?rnd(.7,1.5):.5,f?.55:.7)}
 for(const t of B.traps){const y=Y(t.y);if(t.k==='wire')g.globalAlpha=clamp(t.l/8,.35,1);put_(g,GIB['t'+t.k],t.x,y);g.globalAlpha=1;if(t.k==='mine'&&sin(clock*7+t.x)>.2){g.fillStyle='#ff3a2a';g.fillRect(t.x-1.5,y-6.5,3,3)}if(t.k==='gas'&&B.foes.some(e=>abs(e.x-t.x)<34&&abs(e.y-t.y)<.6))txt(g,'Chạm để đốt',t.x,y+3,9,'#ffb43a',2.6)}
 if(pick&&TR_[pick]&&B.go){g.globalAlpha=.3+.15*sin(clock*5);g.fillStyle='#8fbf3a';for(let l=0;l<ROW;l++)g.fillRect(34,Y(l)-LH*.36,FW-84,LH*.6);g.globalAlpha=1}
 const N=AL.length,wet=on('rain')||on('fog')||on('storm');g.globalAlpha=on('sun')?.8:wet?.3:.62;
 for(let i=0;i<N;i++){const o=AL[i];o.X=lerp(o,a);if(o.D&&o.X<-6||o.hp<=0)continue;o.Yy=Y(lery(o,a));o.sp=SP_[o.sk]||spr(o.sk);o.fr=frame(o);if(o.sp&&!o.gh&&!o.hid)put_(g,o.sp.s[o.fr],o.X,o.Yy-1.5)}g.globalAlpha=1;
 // lính gác trên rào
 {const sp=spr('bow'+(skOf('bow')?'@'+skOf('bow'):''));if(sp)for(const w of B.guards){const y=Y(w.y)-9;put_(g,GIB.plat,w.x,y-1);put_(g,sp.f[w.atk>.18?5:floor((clock+w.ph)*1.6)%2],w.x-(w.atk>.2?(w.atk-.2)*18:0),y)}}
 const few=N<90;for(let i=0;i<N;i++){const o=AL[i],sp=o.sp;if(!sp||o.hp<=0||o.D&&o.X<-6)continue;let x=o.X,y=o.Yy;
  if(o.boss){g.globalAlpha=.5;g.drawImage(GIB.fire.c,GIB.fire.sx,GIB.fire.sy,GIB.fire.sw,GIB.fire.sh,x-66,y-26,132,52);g.globalAlpha=1;if(o.mut||B.s>30){g.globalAlpha=.55+.2*sin(clock*5);const q=GIB.soul;g.globalCompositeOperation='lighter';g.drawImage(q.c,q.sx,q.sy,q.sw,q.sh,x-80,y-140,160,170);g.globalCompositeOperation='source-over';g.globalAlpha=1}y-=o.z||0;if(o.wind>0){x+=sin(clock*55)*1.3;if(random()<dt*22)smoke(o.k==='necro'?'soul':o.k==='plague'?'acid':'fire',x+rnd(-34,34),y-rnd(0,90),1,14,.8,.5)}else if(o.k==='scream')y-=4+sin(clock*2.4)*4;if(o.chg>0&&random()<dt*30)smoke('smoke',x+30,y,1,10,1.2,.5);if(o.fz>0)g.globalAlpha=.75;if(o.inv>0){x+=sin(clock*60)*2.5;if(floor(clock*16)%2)g.globalAlpha=.55}if(o.p2&&random()<dt*14)smoke('fire',x+rnd(-26,26),y-rnd(10,80),1,8,1,.5)}
  else if(o.el){const r=GIB[['','acid','soul','fire','mist','glow'][o.el]];g.globalAlpha=o.hid?.25:.75;g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,x-24,y-11,48,22);g.globalAlpha=o.hid?.22:1;const z=1.42;if(!o.hid&&random()<dt*7)smoke(['','acid','soul','fire','mist','glow'][o.el],x+rnd(-8,8),y-rnd(6,40),1,5,.45,.6);g.setTransform(K*z,0,0,K*z,(ORG+x)*K,y*K);put_(g,sp.f[o.fr],0,0);if(o.el===5){g.translate(-7,-16);g.scale(.62,.62);box_(g)}g.setTransform(K,0,0,K,ORG*K,0);g.globalAlpha=1;if(!o.hid){g.fillStyle='#0c0b0d';g.fillRect(x-13,y-60,26,4.400);g.fillStyle=EL_[o.el].c;g.fillRect(x-12,y-59,24*max(.03,o.hp/o.mx),2.400)}continue}
  else if(o.f?.fly)y-=13+sin(clock*5+o.ph)*3;else if(o.D?.r&&o.atk>.2)x-=(o.atk-.2)*18; // giật súng
  if(o.gh)g.globalAlpha=.5;else if(o.m>3&&N<260)put_(g,sp.f[o.fr],x-7,y-3);if(o.boss){const b=o.wind>0?1+.05*sin(clock*18):1+.018*sin(clock*2.6);g.setTransform(K/(b*.5+.5),0,0,K*b,(ORG+x)*K,y*K);put_(g,sp.f[o.fr],0,0);g.setTransform(K,0,0,K,ORG*K,0)}else put_(g,sp.f[o.fr],x,y);g.globalAlpha=1;
  if(o.stn>0||o.st>0){g.fillStyle='#ffe27a';for(let j=0;j<3;j++){const a=clock*7+j*2.1;g.fillRect(x+cos(a)*8-1,y-sp.H*.8+sin(a)*3-1,2.400,2.400)}}
  if(o.fz>0){g.globalAlpha=.5;S_(g,`M${x-34} ${y}l8 -62l24 -16l28 14l10 64Z`,'#a5dcec',2,'#fff');g.globalAlpha=1}
  if(o.mine&&sin(clock*12+o.ph)>0){g.fillStyle='#ff3a2a';g.fillRect(x-3,y-sp.H*.34,3,3)}
  if(few&&o.hp<o.mx*.7&&!o.boss&&!o.el){g.fillStyle='#0c0b0d';g.fillRect(x-7,y+1,14,3.2);g.fillStyle=o.D?'#8fbf3a':'#c8302a';g.fillRect(x-6,y+1.8,12*max(.05,o.hp/o.mx),1.600)}}
 if(B.rage>0){g.globalAlpha=.4;g.fillStyle='#ff4a2a';g.beginPath();for(const o of B.units)if(o.X>-6){g.moveTo(o.X+7,o.Yy);g.ellipse(o.X,o.Yy,7,2.2,0,0,7)}g.fill();g.globalAlpha=1}
 dying(dt);
 // vệt đạn sáng: lõi trắng nóng, quầng vàng
 for(let i=trs.length;i--;)if((trs[i].l-=dt)<=0){trs[i]=trs[trs.length-1];trs.pop()}
 if(trs.length){const path=()=>{g.beginPath();for(const t of trs){const p=1-t.l/t.m,q=min(1,p+.45);g.moveTo(t.x+(t.X-t.x)*p,t.y+(t.Y-t.y)*p);g.lineTo(t.x+(t.X-t.x)*q,t.y+(t.Y-t.y)*q)}g.stroke()};g.globalCompositeOperation='lighter';g.strokeStyle='#ff9a2a88';g.lineWidth=2.6;path();g.strokeStyle='#fff3c8';g.lineWidth=1;path();g.globalCompositeOperation='source-over'}
 for(const s of B.shots){const e=s.e,p=min(1,s.p+a*.02),x=s.x+(e.x-s.x)*p,y0=Y(s.y)-7,y1=Y(e.y)-(e.boss?34:10),y=y0+(y1-y0)*p-sin(p*PI)*(s.k==='fire'?24:4);
  if(s.k==='rocket'){g.fillStyle='#0c0b0d';g.fillRect(x-10,y-2.4,13,4.8);g.fillStyle='#8d3a2a';g.fillRect(x-9,y-1.4,11,2.8);if(random()<.6)smoke('smoke',x-11,y,1,4,.5,.5);if(random()<.5)smoke('fire',x-10,y,1,3,.35,.16)}
  else{g.fillStyle='#5f8a5a';g.fillRect(x-1.600,y-3.5,3.2,7);if(random()<.6)smoke('fire',x,y-4,1,4,.35,.2)}}
 // máu và mảnh vụn: gom theo màu, chạm đất thì in luôn lên nền
 const col={};let land=0;for(let i=drops.length;i--;){const p=drops[i];p.l-=dt;p.vy+=230*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g!==undefined&&p.y>=p.g&&p.vy>0){if(land++<10&&p.x>8&&p.x<FW){bgx.setTransform(KB,0,0,KB,PW*KB,0);bgx.fillStyle=AC.includes(p.c)?'#5a701c':land%2?'#5a0a10':'#74101a';bgx.globalAlpha=.7;bgx.beginPath();bgx.ellipse(p.x,p.g,p.s*1.5,p.s*.7,0,0,7);bgx.fill();bgx.globalAlpha=1}p.l=0}
  if(p.l<=0){drops[i]=drops[drops.length-1];drops.pop();continue}(col[p.c]||(col[p.c]=[])).push(p)}
 for(const c in col){g.fillStyle=c;for(const p of col[c])g.fillRect(p.x-p.s*.7,p.y-p.s*.7,p.s*1.4,p.s*(p.g!==undefined?2:1.4))}
 for(let i=bits.length;i--;){const p=bits[i];p.l-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;if(p.b&&random()<dt*22)drops.push({x:p.x,y:p.y,vx:p.vx*.3,vy:0,g:p.g,l:1,c:BL[0],s:1.3});
  if(p.y>=p.g&&p.vy>0){if(p.vy>90){p.vy*=-.32;p.vx*=.5;p.w*=.5;p.y=p.g}else{at();bgx.translate(p.x,p.g);bgx.rotate(p.a);put_(bgx,p.r,0,0);bgx.restore();if(p.b)pool(p.x,p.g,5);p.l=0}}
  if(p.l<=0){bits[i]=bits[bits.length-1];bits.pop();continue}const c=cos(p.a),s=sin(p.a);g.setTransform(K*c,K*s,-K*s,K*c,(ORG+p.x)*K,p.y*K);put_(g,p.r,0,0)}g.setTransform(K,0,0,K,ORG*K,0);
 for(let i=puffs.length;i--;){const p=puffs[i];p.l-=dt;if(p.l<=0){puffs[i]=puffs[puffs.length-1];puffs.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;const q=p.l/p.m,r=GIB[p.k],s=p.s*(p.k==='fire'?.5+q*.6:1.3-q*.6);g.globalAlpha=min(1,q*1.4)*(p.k==='smoke'?.7:.9);const add=p.k==='fire'||p.k==='soul';if(add)g.globalCompositeOperation='lighter';g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,p.x-12*s,p.y-12*s,24*s,24*s);if(add)g.globalCompositeOperation='source-over'}g.globalAlpha=1;
 for(let i=flash_.length;i--;){const f=flash_[i];f.m0??=f.l;f.l-=dt;if(f.l<=0){flash_[i]=flash_[flash_.length-1];flash_.pop();continue}const p=1-f.l/f.m0;
  if(f.k==='muz'){g.save();g.globalCompositeOperation='lighter';const r=GIB.glow,z=30*f.s;g.globalAlpha=.55*(1-p);g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,f.x-z,f.y-z,z*2,z*2);g.globalAlpha=1-p*.4;g.translate(f.x,f.y);g.rotate(f.a);g.scale(f.s*(.8+p*.3),f.s*(.8+p*.3));put_(g,GIB.muz,0,0);g.restore();continue}
  if(f.m&&p<.5){const q=p*2;g.strokeStyle='#4a4742';g.lineWidth=4.5;g.beginPath();g.moveTo(f.x-30*(1-q),f.y-170*(1-q));g.lineTo(f.x-30*(1-q)-6,f.y-170*(1-q)-26);g.stroke()}
  else{g.globalAlpha=1-p;g.beginPath();g.ellipse(f.x,f.y,f.r*(.4+p*.7),f.r*(.4+p*.7)*.6,0,0,7);if(!f.nf){g.fillStyle=f.c+'99';g.fill()}g.lineWidth=(f.nf?7:4)*(1-p)+.5;g.strokeStyle=f.nf?f.c:'#ffe9c0';g.stroke();g.globalAlpha=1}}
// đêm mất điện: phủ tối rồi khoét sáng ở đèn pha, lửa, súng nổ
 if(B.sn==='dark')night(g);
 if(zaps.length){g.globalCompositeOperation='lighter';for(let i=zaps.length;i--;){const q=zaps[i];q.l0??=q.l;q.l-=dt;if(q.l<=0){zaps.splice(i,1);continue}const a=q.l/q.l0;for(const[w,c]of[[q.w*2.6,q.c+'66'],[q.w,'#ffffff']]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w*a;g.beginPath();g.moveTo(q.x,q.y);if(q.j)for(let j=1;j<6;j++)g.lineTo(q.x+(q.X-q.x)*j/6+rnd(-6,6),q.y+(q.Y-q.y)*j/6+rnd(-6,6));g.lineTo(q.X,q.Y);g.stroke()}}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 sky(dt);for(let i=pings.length;i--;){const p=pings[i];p.l-=dt;if(p.l<=0){pings.splice(i,1);continue}const q=p.l*1.6%1;g.globalAlpha=min(1,p.l);g.strokeStyle=p.c;g.lineWidth=2.4;g.beginPath();g.ellipse(p.x,p.y,8+22*(1-q),(8+22*(1-q))*.55,0,0,7);g.stroke();const b=p.y-14-abs(sin(clock*6))*7;S_(g,`M${p.x} ${b+10}l-8 -11h5v-12h6v12h5Z`,p.c,2)}g.globalAlpha=1;
 for(let i=tx.length;i--;){const t=tx[i];t.l-=dt;if(t.l<=0){tx.splice(i,1);continue}t.y-=24*dt;g.globalAlpha=min(1,t.l*4);txt(g,t.t,t.x,max(12,t.y),t.b?13:9,t.c)}g.globalAlpha=1;
 if(!B.go){txt(g,'Chọn nhà ở trên, rồi chạm ô bên trái để xây',FW/2,VH*.46,16,'#e8e0cf',4);if(B.sn){txt(g,SN_[B.sn].n,FW/2,VH*.46+22,17,'#ff7a5a',4);txt(g,SN_[B.sn].e+'. Xu +40%',FW/2,VH*.46+37,11,'#e8c65a',3)}else txt(g,'Hạ boss là qua đêm',FW/2,VH*.46+17,11,'#e8c65a',3)}}
let nc=null;function night(g){const q=.5,w=ceil(FW*q),h=ceil(VH*q);nc??=document.createElement('canvas');if(nc.width!==w||nc.height!==h){nc.width=w;nc.height=h}const x=nc.getContext('2d'),P=B.go?lamps():[];x.setTransform(q,0,0,q,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,FW,VH);x.fillStyle='#020409d8';x.fillRect(0,0,FW,VH);x.globalCompositeOperation='destination-out';
 const hole=(a,b,r,k)=>{const G=x.createRadialGradient(a,b,r*.25,a,b,r);G.addColorStop(0,`rgba(0,0,0,${k})`);G.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=G;x.save();x.translate(a,b);x.scale(1,.8);x.translate(-a,-b);x.fillRect(a-r,b-r,r*2,r*2);x.restore()};
 const W=x.createLinearGradient(0,0,95,0);W.addColorStop(0,'rgba(0,0,0,.9)');W.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=W;x.fillRect(0,0,95,VH);
 for(const l of P){const X=l.x,Z=Y(l.y);x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.moveTo(-4,VH*.5);x.lineTo(X-8,Z-52);x.lineTo(X+22,Z+46);x.closePath();x.fill();hole(X,Z,98,1)}
 for(const z of B.zones)if(z.k==='fire')hole(z.x,Y(z.y),z.r*2.4,.9);if(B.boss)hole(B.boss.X||B.boss.x,Y(B.boss.y)-30,90,.75);let n=0;for(const f of flash_)if(n++<14)hole(f.x,f.y,f.k==='muz'?34:(f.r||20)*1.6,.7);
 g.drawImage(nc,-9,0,FW+9,VH);
 for(const l of P){const X=l.x,Z=Y(l.y);g.globalCompositeOperation='lighter';const r=GIB.glow;g.globalAlpha=.13;g.drawImage(r.c,r.sx,r.sy,r.sw,r.sh,X-95,Z-74,190,148);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 g.fillStyle='#ff5a3a';for(const e of B.foes)if(e.hp>0&&!e.boss&&!e.hid&&!e.f.fly&&(e.id%3)<2){const h=(e.sp?.H||36)*.62*(e.el?1.4:1);g.fillRect(e.X-5,e.Yy-h,1.5,1.5);g.fillRect(e.X-1.500,e.Yy-h,1.5,1.5)}}
// thời tiết: màu phủ, sương và nắng do CSS lo; ở đây chỉ vẽ hạt mưa, lốc, sét, thùng hàng
let wetA=0;function sky(dt){const g=cx,k=B.ev?.k||{fog:'fog',grave:'grave',blood:'moon'}[B.sn]||'';if(EVk!==k){EVk=k;$('wx').dataset.k=k}const w=k==='rain'||k==='storm';wetA=clamp(wetA+(w?dt*1.6:-dt*1.6),0,1);
 if(wetA>0){g.strokeStyle='#b8cbdc';g.lineWidth=.8;g.globalAlpha=wetA*.5;g.beginPath();const sl=k==='storm'?-26:-7,n=calm?30:90;for(let i=0;i<n;i++){const x=(i*61.7+(calm?0:clock)*sl*14)%(FW+60),y=(i*97.3+(calm?0:clock)*(420+i%5*40))%(VH+30)-20,X=x<0?x+FW+60:x;g.moveTo(X,y);g.lineTo(X+sl*.55,y+13)}g.stroke();g.globalAlpha=1}
 fall(g,FW,VH,calm?0:clock*(k==='blizz'?4.5:1),k==='blizz'?240:90,ZM);if(k==='santa'){const q=1-B.ev.l/E_.santa.t;g.save();g.translate(-90+(FW+240)*q,VH*.34+sin(clock*3)*6);g.scale(.85*ZM,.85*ZM);sleigh(g,clock);g.restore()}
 if(k==='whisper'){g.fillStyle='#e8d8ff';g.globalAlpha=.35+.2*sin(clock*5);g.beginPath();for(let i=0;i<7;i++){const x=(i*97+40+sin(clock*.7+i)*20)%FW,y=(i*53+30)%VH;g.moveTo(x+3,y);g.ellipse(x,y,3,1.7,0,0,7);g.moveTo(x+13,y);g.ellipse(x+10,y,3,1.7,0,0,7)}g.fill();g.globalAlpha=1}
 for(let i=crates.length;i--;){const c=crates[i];c.l-=dt;if(c.l<=0){crates.splice(i,1);continue}const p=min(1,(2.6-c.l)/1.1),x=c.x,y=-24+(c.y+10)*p;g.globalAlpha=min(1,c.l*2);if(c.g){if(p<1||c.l<2.2){g.save();g.translate(x,y+8);g.scale(1.1,1.1);box_(g,LE==='tet'?'#e0302a':'#c0222c');g.restore()}g.globalAlpha=1;continue}if(p<1)S_(g,`M${x-18} ${y-16}C${x-16} ${y-38} ${x+16} ${y-38} ${x+18} ${y-16}L${x} ${y}Z`,'#a89a7a',1.6);S_(g,`M${x-9} ${y}h18v14h-18Z`,'#7a5a34',1.8);S_(g,`M${x} ${y}v14M${x-9} ${y+7}h18`,0,1.4);g.globalAlpha=1}
 if(B.tor){const T=B.tor,x=T.x,y=Y(T.y);g.lineWidth=4;for(let i=0;i<13;i++){const h=i*8,r=7+i*3.6;g.globalAlpha=.5*min(1,T.l);g.strokeStyle=i%2?'#a89e8c':'#6a6258';g.beginPath();g.ellipse(x+sin(clock*7+i*.6)*(2+i*.6),y-h,r,r*.3,0,clock*9+i,clock*9+i+4.6);g.stroke()}g.globalAlpha=1}
 for(let i=bolts.length;i--;){const b=bolts[i];b.l-=dt;if(b.l<=0){bolts.splice(i,1);continue}g.beginPath();g.moveTo(b.x+(b.z-.5)*60,-6);for(let j=1;j<8;j++)g.lineTo(b.x+(b.z-.5)*60*(1-j/8)+sin(b.z*99+j*7)*11,b.y*j/8);g.lineTo(b.x,b.y);g.globalAlpha=min(1,b.l*6);g.strokeStyle='#8fb0ff88';g.lineWidth=5;g.stroke();g.strokeStyle='#fff';g.lineWidth=1.8;g.stroke();g.globalAlpha=1}}

/* ========== 5. ÂM THANH ========== */
let ac,mgn;const mg=()=>{if(!mgn){mgn=ac.createGain();mgn.gain.value=S.sv/8;mgn.connect(ac.destination)}return mgn};const last={};function snd(k){if(!S.sv||!ac||ac.state!=='running')return;const n=ac.currentTime;if(n-(last[k]||0)<({hit:.13,gun:.08,die:.12,boom:.15,fall:.2}[k]||.05))return;last[k]=n;
 const T=(f,to,d,v,ty='triangle',at=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,n+at);o.frequency.exponentialRampToValueAtTime(to,n+at+d);g.gain.setValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0001,n+at+d);o.connect(g).connect(mg());o.start(n+at);o.stop(n+at+d)};
 const Z=(d,v,fr)=>{Z.b??=(()=>{const b=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=random()*2-1;return b})();const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=Z.b;f.type='lowpass';f.frequency.value=fr;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(f).connect(g).connect(mg());s.start(n);s.stop(n+d)};
 ({horn:()=>{T(440,620,.35,.04,'sawtooth');T(620,440,.4,.04,'sawtooth',.35)},gun:()=>Z(.07,.09,2600),hit:()=>Z(.06,.07,700),die:()=>{T(150,60,.22,.035,'sawtooth');Z(.12,.05,500)},fall:()=>T(320,120,.25,.03,'sawtooth'),boom:()=>{Z(.4,.2,420);T(90,35,.35,.1)},wall:()=>Z(.12,.12,900),buy:()=>{Z(.05,.1,1800);T(260,390,.1,.05,'square',.05)},ice:()=>T(1800,900,.25,.03),roar:()=>{T(110,48,.9,.1,'sawtooth');T(83,40,1,.09,'sawtooth',.06);Z(.6,.1,380)},win:()=>[220,277,330,440].forEach((f,i)=>T(f,f,.3,.05,'triangle',i*.14)),thunder:()=>{Z(.6,.26,300);T(70,30,.6,.1,'sawtooth')},omen:()=>{T(98,92,1.3,.07,'sine');T(147,139,1.3,.05,'sine',.1);T(207,196,1.2,.04,'triangle',.25)},lose:()=>[196,185,147,98].forEach((f,i)=>T(f,f*.96,.45,.06,'sawtooth',i*.25))})[k]?.()}
// tiếng súng, nổ, máu me: tính sẵn thành mẫu âm một lần rồi phát lại, nên bắn dày vẫn nhẹ máy
let bufs=null,out=null;const lastS={};function synth(){const sr=ac.sampleRate,mkb=(d,f)=>{const b=ac.createBuffer(1,sr*d|0,sr),a=b.getChannelData(0);let m=0;f(a,sr);for(const v of a)m=max(m,abs(v));for(let i=0;i<a.length;i++)a[i]*=.9/(m||1)*min(1,(a.length-i)/(sr*.02));return b};
 const N=()=>random()*2-1,gun=(d,lo,tail,boom)=>mkb(d,(a,sr)=>{let l=0,l2=0;for(let i=0;i<a.length;i++){const t=i/sr,n=N();l+=(n-l)*lo;l2+=(n-l2)*.08;a[i]=n*Math.exp(-t*260)*1.2+l*Math.exp(-t*34)+l2*Math.exp(-t*tail)*1.6+sin(2*PI*(boom*t+18*(1-Math.exp(-t*40))/40*6))*Math.exp(-t*30)*1.1}});
 const splat=(d,w)=>mkb(d,(a,sr)=>{let l=0,p=0;for(let i=0;i<a.length;i++){const t=i/sr;l+=(N()-l)*(.05+.12*abs(sin(t*w)));p+=(110-60*t/d)/sr;a[i]=l*2.4*Math.exp(-t*13)*(1+.7*sin(t*w*2.3))+sin(2*PI*p)*Math.exp(-t*24)*.5}});
 bufs={rifle:[0,1,2].map(i=>gun(.34,.5-.06*i,11,95-8*i)),pistol:[0,1].map(i=>gun(.2,.62,20,150-20*i)),far:[gun(.26,.24,15,110)],rocket:[mkb(.7,(a,sr)=>{let l=0;for(let i=0;i<a.length;i++){const t=i/sr;l+=(N()-l)*(.08+.4*Math.exp(-t*6));a[i]=l*min(1,t*60)*Math.exp(-t*5)*2+N()*Math.exp(-t*90)}})],
  boom:[0,1].map(i=>mkb(.9,(a,sr)=>{let l=0,p=0;for(let j=0;j<a.length;j++){const t=j/sr;l+=(N()-l)*(.03+.5*Math.exp(-t*16));p+=(34+70*Math.exp(-t*12)-i*5)/sr;a[j]=l*2.2*Math.exp(-t*5)+sin(2*PI*p)*Math.exp(-t*6)*1.1}})),
  fire:[mkb(.6,(a,sr)=>{let l=0;for(let i=0;i<a.length;i++){const t=i/sr;l+=(N()-l)*.14;a[i]=l*min(1,t*30)*Math.exp(-t*6)+(i<sr*.05?N()*.7*Math.exp(-t*50):0)}})],
  hit:[splat(.14,60),splat(.16,85)],gib:[splat(.36,46),splat(.42,34)],slice:[mkb(.3,(a,sr)=>{let l=0,h=0;for(let i=0;i<a.length;i++){const t=i/sr,n=N();l+=(n-l)*.5;h=n-l;a[i]=h*Math.exp(-abs(t-.04)*50)+(t>.06?(l*.8*Math.exp(-(t-.06)*22)):0)}})],
  die:[0,1,2].map(i=>mkb(.5,(a,sr)=>{let p=0,l=0;for(let j=0;j<a.length;j++){const t=j/sr;p+=(105-i*16-60*t+9*sin(t*52))/sr;const w=(p%1)*2-1;l+=((w+N()*.35)-l)*.16;a[j]=l*min(1,t*25)*Math.exp(-t*5.5)}})),
  fall:[0,1].map(i=>mkb(.36,(a,sr)=>{let p=0,l=0;for(let j=0;j<a.length;j++){const t=j/sr;p+=(250+i*60-260*t+14*sin(t*70))/sr;l+=(((p%1)*2-1)-l)*.22;a[j]=(l+N()*.08)*min(1,t*40)*Math.exp(-t*8)}})),
  clank:[mkb(.14,(a,sr)=>{for(let i=0;i<a.length;i++){const t=i/sr;a[i]=(sin(t*13800)+.7*sin(t*21700)+.4*N())*Math.exp(-t*42)}})],throw:[mkb(.2,(a,sr)=>{let l=0;for(let i=0;i<a.length;i++){const t=i/sr;l+=(N()-l)*(.1+.3*sin(t/.2*PI));a[i]=l*sin(t/.2*PI)}})]};
 out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=8;out.connect(ac.destination)}
const SV={rifle:[.3,.055],pistol:[.2,.07],far:[.16,.09],rocket:[.34,.12],boom:[.5,.11],fire:[.3,.12],hit:[.22,.1],gib:[.34,.09],slice:[.26,.12],die:[.2,.13],fall:[.15,.2],clank:[.1,.12],throw:[.14,.15]};
function sfx(k){if(!S.sv||!ac||ac.state!=='running'||!bufs)return;const n=ac.currentTime,[v,gap]=SV[k];if(n-(lastS[k]||0)<gap)return;lastS[k]=n;const q=bufs[k],s=ac.createBufferSource(),g=ac.createGain();s.buffer=q[floor(random()*q.length)];s.playbackRate.value=rnd(.9,1.12);g.gain.value=v*rnd(.75,1);s.connect(g).connect(out);s.start()}
addEventListener('pointerdown',()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();if(!bufs)synth()}catch{}},true);

/* ========== 6. GIAO DIỆN ========== */
const IC={bullet:'M4 10h9l5 2-5 2H4zM20 8l2-2M21 12h2M20 16l2 2',wrench:'M14 4a5 5 0 0 0-1 6L4 19l2 2 9-9a5 5 0 0 0 6-6l-3 3-3-1-1-3z',bulb:'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11zM10 20h4',barrel:'M6 4h12v16H6zM6 9h12M6 15h12',rocket:'M4 20l4-1 9-9c2-2 3-5 3-7-2 0-5 1-7 3l-9 9zM6 12l-3 1 3 3M12 18l-1 3-3-3',bolt:'M13 2L5 13h6l-1 9 9-12h-6z',home:'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6',bomb:'M11 8a7 7 0 1 0 .01 0zM15 9l3-3M18 6c0-3 3-3 3-1',tor:'M4 4h16M6 8h13M8 12h9M9 16h6M11 20h2',cloud:'M7 15a4 4 0 0 1 0-8 5 5 0 0 1 10 1 3.500 3.500 0 0 1 0 7zM8 18l-1 3M12 18l-1 3M16 18l-1 3',flag:'M5 22V3l14 4-14 5',tent:'M3 20L11 5h2l8 15zM12 10l-4 10h8z',radio:'M7 9h10v12H7zM9 9V2M10 12h4M10 15h4',syr:'M4 20l4-4M7 13l4 4 8-8-4-4zM15 3l6 6M12 8l4 4',tag:'M8 3v5M16 3v5M5 8h14v9c0 5-14 5-14 0zM9 12h6M9 15h4',bag:'M9 3h6l-2 4c5 2 7 6 7 9 0 4-3 5-8 5s-8-1-8-5c0-3 2-7 7-9z',coin:'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',clover:'M4 4h16v16H4zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01',hammer:'M4 5h11l4 4-3 2-3-2H4zM8 9h4v12H8z',gem:'M12 3a9 9 0 1 0 .01 0zM12 7a5 5 0 1 0 .01 0z',swap:'M4 8h13l-4-4M20 16H7l4 4',up:'M12 3l8 9h-5v9H9v-9H4z',sword:'M2 9h13l3-2h4v5h-7l-2 2H9l-2 6H3l2-6H2z',shield:'M7 3l3 3h4l3-3 4 4-3 3v11H6V10L3 7z',clock:'M12 3a9 9 0 1 0 .01 0zM12 7v5l4 2',gate:'M3 6h4v14H3zM10 4h4v16h-4zM17 6h4v14h-4zM1 10h22M1 16h22',meteor:'M9 9a6 6 0 1 0 .01 0zM13 8l8-6M16 12l6-5M10 6l4-4',drum:'M12 20C4 14 3 10 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 2-1 6-9 12zM5 11h4l2-3 2 6 2-3h4',plus:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',crack:'M12 3a9 9 0 1 0 .01 0zM12 8a4 4 0 1 0 .01 0zM12 1v5M12 18v5M1 12h5M18 12h5',chain:'M2 12c4-8 6 8 10 0s6 8 10 0M6 8l2 8M8 8l-2 8M16 8l2 8M18 8l-2 8',flame:'M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-4 3-7 1 2 2 2 2 3 1-3 2-5 2-9z',snow:'M12 2v20M3 7l18 10M21 7L3 17M9 3l3 3 3-3M9 21l3-3 3 3',skull:'M12 3a8 8 0 0 0-8 8c0 3 2 5 3 6v4h10v-4c1-1 3-3 3-6a8 8 0 0 0-8-8zM9 10v3M15 10v3M12 15v1'};
const imgs={};function pics(){for(const k in TRAPA){const c=mk(168,112),g=c.getContext('2d');g.scale(2,2);g.translate(42,32);g.lineJoin=g.lineCap='round';TRAPA[k](g);imgs['T'+k]=c.toDataURL()}for(const k of HK){imgs['H'+k]=bakeHouse(k,170).toDataURL();if(k!=='forge'){const c=mk(150,150),g=c.getContext('2d');g.scale(1.75,1.75);g.translate(k==='knight'?-12:-12,k==='knight'?6:4);unit(g,k,FR[1]);imgs['U'+k]=c.toDataURL()}}for(const b of BOSS){const c=mk(170,150),g=c.getContext('2d');g.translate(170,0);g.scale(-1.15,1.15);g.translate(16,16);FA[b.k][0](g,FR[1]);imgs['B'+b.k]=c.toDataURL()}}
const set=(e,t)=>{if(e.textContent!==t)e.textContent=t},dis=(e,b)=>{if(e.disabled!==b)e.disabled=b},CW=102,CH=128;
let scr='home',cur=null;const seen=new Set();
function show(s){scr=s;document.body.dataset.s=s;if(s==='fight'){Nhac.set(B.vs?'boss':'tran');vw=0;requestAnimationFrame(()=>{ui();size()})}else if(s==='menu'){B=null;W=0;menu();Nhac.set('menu');requestAnimationFrame(()=>scene())}else{Nhac.set('nha');home();requestAnimationFrame(center)}}
const pos=n=>[(n.x-1)*CW+CW/2+30,n.y*CH+52];
function center(){const w=$('twrap'),v=Object.keys(N).filter(open_),xs=v.map(k=>pos(N[k])[0]),ys=v.map(k=>pos(N[k])[1]);const p=cur?pos(N[cur]):[(min(...xs)+max(...xs))/2,(min(...ys)+max(...ys))/2];w.scrollTo({left:p[0]-w.clientWidth/2,top:p[1]-w.clientHeight/2})}
function buildTree(){let ln='',h='';for(const k in N){const n=N[k],[x,y]=pos(n);if(n.p){const[a,b]=pos(N[n.p]);ln+=`<path id="l_${k}" d="M${a} ${b}Q${(a+x)/2} ${(b+y)/2+9} ${x} ${y}"/>`}
  const pic=n.ic==='H'?`<img alt="" src="${imgs['H'+k]}">`:imgs['U'+n.ic]?`<img class="u" alt="" src="${imgs['U'+n.ic]}">`:`<svg viewBox="0 0 24 24"><path d="${IC[n.ic]}"/></svg>`;
  h+=`<button class="nd" id="n_${k}" style="left:${x}px;top:${y}px;--r:${((n.x*7+n.y*5)%7-3)*.9}deg"><span class="o">${pic}</span><em>${n.n}</em><b></b><i></i></button>`}
 $('tree').innerHTML=`<svg id="lines" aria-hidden="true">${ln}</svg>`+h;$('tree').style.cssText=`width:${7*CW+60}px;height:${8*CH+20}px`;
 for(const k in N){$('n_'+k).onclick=()=>{cur=k;home()};if(open_(k))seen.add(k)}}
function home(){set($('hx'),fmt(S.xu));set($('st'),'Đêm '+S.stage);const b=bossOf(S.stage);{const sn=snOf(S.stage);set($('sb'),sn?SN_[sn].n:(isBig(S.stage)?'Boss lớn: ':'Boss: ')+b.n);$('sb').classList.toggle('sn',!!sn)}{const n=pend();set($('deck'),n?'Thẻ ('+n+')':'Thẻ');$('deck').classList.toggle('hotb',!!n)}window.Net?.home();$('reb').hidden=S.best<20&&!S.re;if($('si').dataset.k!==b.k){$('si').dataset.k=b.k;$('si').src=imgs['B'+b.k]}dis($('pv'),S.stage<=1);dis($('nx'),S.stage>S.clear);
 for(const k in N){const e=$('n_'+k),l=L(k),o=open_(k),m=isMax(k),nw=o&&!seen.has(k);if(o)seen.add(k);else seen.delete(k);e.className='nd'+(o?'':' hid')+(l?' own':'')+(o&&!m&&S.xu>=cost(k)?' can':'')+(k===cur?' sel':'')+(m?' full':'')+(nw?' new':'');set(e.children[2],N[k].max===1?(l?'✓':''):l+(N[k].max?'/'+N[k].max:''));set(e.children[3],m?'':fmt(cost(k)));const p=$('l_'+k);if(p)p.style.display=o?'':'none'}
 if(!cur||!open_(cur))cur='rep';const n=N[cur],l=L(cur),m=isMax(cur);set($('in'),n.n);set($('il'),n.max===1?'':'Cấp '+l+(n.max?'/'+n.max:''));set($('ie'),n.max===1||m?n.e(l):l?n.e(l)+' Cấp sau: '+n.e(l+1):n.e(1));const bt=$('ib');dis(bt,m||S.xu<cost(cur));set(bt,m?(n.max===1?'Đã có':'Tối đa'):(l?'Nâng ':'Học ')+fmt(cost(cur))+' xu');
 opts()}
$('ib').onclick=()=>{if(learn(cur)){snd('buy');home()}};
$('pv').onclick=()=>{S.stage--;home()};$('nx').onclick=()=>{S.stage++;home()};
/* ---- màn mở đầu ---- */
function menu(){const n=S.clear>0||S.xu>0||Object.keys(S.lv).length>0,g=window.Net?.on&&!Net.host,m=$('mgo').children;set(m[0],g?'Chờ chủ phòng':n?'Chơi tiếp':'Bắt đầu');set(m[1],g||!n?'':'Đêm '+S.stage);dis($('mgo'),!!g);set($('mco').children[1],window.Net?.on?'Phòng '+Net.list.length+'/4':'');opts();{const n=canQ();set($('mqs').children[1],n?'● '+n:'')}const f=FEST[LE];$('fest').hidden=!f;if(f){set($('fn'),f.n);set($('fn'),f.n+', còn '+LE_D+' ngày');set($('fd'),'');set($('fk'),'Bạn có '+S.keo+' kẹo');const t=today()!==S.qua;dis($('fq'),!t);set($('fq'),t?'Mở '+f.gift[0].toLowerCase()+f.gift.slice(1)+' hôm nay':'Mai lại có quà')}$('msn').className='sn-'+(LE||'0')}
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const opts=()=>{$('vmu').value=S.mv;$('vsf').value=S.sv;set($('tuo'),S.nt?'Hướng dẫn tắt':'Hướng dẫn bật');set($('gore'),S.gore?'Máu me bật':'Máu me tắt')};
const enter=()=>{if(window.Net?.on){if(!Net.host){set($('en'),'Chờ chủ phòng');dis($('en'),true);return}W=0;newBattle(S.stage,Net.co());Net.begin()}else{const s=S.stage,go=()=>{W=0;newBattle(s);arena()};if(s>S.film&&ST[s-1]){S.film=s;save();for(const e of document.querySelectorAll('.dlg.s'))e.classList.remove('s');Film.play(s,0,go);return}go();return}arena()};
const arena=()=>{sel=null;pick=null;drops=[];puffs=[];bits=[];dy=[];tx=[];trs=[];flash_=[];tips=[];bolts.length=crates.length=pings.length=teles.length=zaps.length=0;acc=0;$('evb').classList.remove('s');paused=0;for(const e of document.querySelectorAll('.dlg.s'))e.classList.remove('s');show('fight');sig='';ui();if(B.s%10===0&&B.s<=30)say('Chiến trường mở rộng!',2400)};
const redraw=()=>scr==='menu'?menu():home();$('fq').onclick=()=>{if(!LE||today()===S.qua)return;const x=30+S.clear*12;S.qua=today();S.keo+=10;S.xu+=x;save();snd('win');menu();set($('fd'),'Trong hộp có 10 kẹo và '+x+' xu. Dùng kẹo đổi trang phục lễ hội.')};
/* ---- tủ trang phục ---- */
let wk='dan',ws='',wT=0,wF=null;const thumb={};function pic(k,s){return thumb[k+s]??=(()=>{const c=mk(150,130),g=c.getContext('2d');g.scale(.86,.86);g.translate(k==='knight'?26:30,36);unit(g,k+(s?'@'+s:''),FR[1]);return c.toDataURL()})()}
function ward(){set($('wx_'),fmt(S.xu)+' xu, '+S.keo+' kẹo');$('wu').innerHTML=HK.map(k=>`<button data-k="${k}" class="${k===wk?'on':''}" aria-label="${H_[k].u}"><img alt="" src="${pic(k,S.sel[k]||'')}"></button>`).join('');
 $('wg').innerHTML=['',...SKS].map(s=>{const K=SKIN[s],ow=!s||S.own[wk+s],on=(S.sel[wk]||'')===s;return`<button data-s="${s}" class="${s===ws?'pk':''}"><img alt="" src="${pic(wk,s)}"><b>${s?K.n:'Mặc định'}</b><i class="${on?'on':ow?'':'pr'}">${on?'Đang mặc':ow?'Đã có':K.x?fmt(K.x)+' xu':K.k+' kẹo'}</i></button>`}).join('');
 const K=SKIN[ws],ow=!ws||S.own[wk+ws],on=(S.sel[wk]||'')===ws;set($('wn'),H_[wk].u);set($('ws_'),ws?K.n:'Mặc định');set($('wd'),!K||K.x?'':'Đồ '+FEST[K.le].n+'. Kiếm kẹo từ quà trong các dịp lễ.');const c=K?K.x||K.k:0;set($('wb'),on?'Đang mặc':ow?'Mặc vào':'Mua '+(K.x?fmt(K.x)+' xu':K.k+' kẹo'));dis($('wb'),on||!ow&&(K.x?S.xu<c:S.keo<c));wF=bake((g,p)=>unit(g,wk+(ws?'@'+ws:''),p),300).f}
const wDraw=()=>{if(!$('ward').classList.contains('s')){wT=0;return}wT=setTimeout(wDraw,130);if(!wF)return;const c=$('wc'),g=c.getContext('2d'),im=wF[calm?1:floor(performance.now()/130)%4];g.clearRect(0,0,c.width,c.height);const q=min(c.width/im.width*1.25,c.height/im.height*1.12);g.drawImage(im,(c.width-im.width*q)/2-6,c.height-im.height*q*.985,im.width*q,im.height*q)};
$('mwd').onclick=()=>{ws=S.sel[wk]||'';ward();$('ward').classList.add('s');if(!wT)wDraw()};$('wcl').onclick=()=>{$('ward').classList.remove('s');menu()};
$('wu').onclick=e=>{const b=e.target.closest('button');if(b){wk=b.dataset.k;ws=S.sel[wk]||'';ward()}};$('wg').onclick=e=>{const b=e.target.closest('button');if(b){const t=$('wg').scrollTop;ws=b.dataset.s;ward();$('wg').scrollTop=t}};
$('wb').onclick=()=>{const K=SKIN[ws];if(ws&&!S.own[wk+ws]){const c=K.x||K.k;if(K.x?S.xu<c:S.keo<c)return;if(K.x)S.xu-=c;else S.keo-=c;S.own[wk+ws]=1;snd('win')}else snd('buy');if(ws)S.sel[wk]=ws;else delete S.sel[wk];save();ward();window.Net?.wear()};
$('mgo').onclick=()=>enter();$('mco').onclick=()=>$('cob').click();$('tom').onclick=()=>show('menu');
$('go').onclick=enter;$('vmu').oninput=e=>{S.mv=+e.target.value;save();Nhac.lvl()};$('vsf').oninput=e=>{S.sv=+e.target.value;save();if(mgn)mgn.gain.value=S.sv/8};$('vsf').onchange=()=>sfx('rifle');$('tuo').onclick=()=>{S.nt=S.nt?0:1;if(!S.nt)S.tu={};save();opts()};
$('more').onclick=()=>$('menu').classList.add('s');$('mc').onclick=()=>$('menu').classList.remove('s');
$('exp').onclick=()=>{const c=$('code');c.value=btoa(JSON.stringify(S));c.select();navigator.clipboard?.writeText(c.value).then(()=>set($('mt'),'Đã chép mã lưu.'),()=>{})};
$('imp').onclick=()=>{let o;try{o=JSON.parse(atob($('code').value.trim()))}catch{}if(o?.v===4&&load(o)){save();redraw();set($('mt'),'Đã nạp mã lưu.')}else set($('mt'),'Mã lưu không đúng.')};
let wip=0;$('wipe').onclick=()=>{if(!wip){wip=1;set($('wipe'),'Bấm lần nữa để xóa hết');setTimeout(()=>{wip=0;set($('wipe'),'Xóa tiến trình')},3000);return}S=fresh();save();cur=null;redraw();set($('mt'),'Đã xóa, chơi lại từ đầu.')};
let paused=0;const halt=v=>{if(!B.guest&&!B.vs)paused=v;$('pause').classList.toggle('s',!!v);if(B.co&&!B.guest)Net.pause(v)};$('pz').onclick=()=>halt(1);$('res').onclick=()=>halt(0);$('quit').onclick=()=>{const g=B.guest;halt(0);if(g||B.vs){Net.leave();B=null;W=0;show('menu');return}finish(0);B.end=0};
// mọi thao tác trong trận đi qua đây: máy khách gửi cho chủ phòng, còn lại làm ngay
const ACT={build,upg,sell,evolve,trap,ignite,spell,gift,fix,chat,ping},Do=(n,...a)=>{if(!B.guest)return B.P?as(0,n,a):ACT[n](...a);const c=n==='build'?(B.tiles[a[0]]||full()?1e99:priceB(a[1])):n==='upg'?priceU(a[0]):n==='trap'?(B.traps.length>=3+L('tslot')?1e99:priceT(a[0])):n==='fix'?fixC():n==='sell'&&!mine(a[0])?1e99:0;if(B.done||B.gold<c)return 0;B.gold-=c;Net.act(n,a);return 1};
['meteor','drum','tor'].forEach((k,i)=>$('sp'+i).insertAdjacentHTML('beforeend',`<svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg>`));
$('spd').onclick=()=>{S.spd=S.spd===1?2:1;save();ui()};$('gore').onclick=()=>{S.gore=S.gore?0:1;save();redraw()};$('sp0').onclick=()=>{Do('spell',0);ui()};$('sp1').onclick=()=>{Do('spell',1);ui()};$('sp2').onclick=()=>{Do('spell',2);ui()};
// chọn thẻ: qua đêm mới là được 1 lượt
let after=null;function deck(f){after=f||null;const n=pend(),o=n?offer():[],ic=c=>imgs['U'+c.ic]?`<img alt="" src="${imgs['U'+c.ic]}">`:`<svg viewBox="0 0 24 24"><path d="${IC[c.ic]}"/></svg>`;set($('dt'),n?'Chọn 1 trong 3 thẻ'+(n>1?', còn '+n+' lượt':''):'Bộ thẻ của bạn');
 $('dc').innerHTML=o.map((k,i)=>{const c=CARD[k],l=S.cards[k]||0;return`<button class="cd" data-k="${k}" style="--r:${(i-1)*1.6}deg"><span>${ic(c)}</span><b>${c.n}</b><em>${c.e}</em><i>${l?'Đang có '+l+(c.max>1?'/'+c.max:''):'Mới'}</i></button>`}).join('');
 const own=Object.keys(CARD).filter(k=>S.cards[k]);$('dl').innerHTML=n?'':own.map(k=>`<div><b>${CARD[k].n}${S.cards[k]>1?' x'+S.cards[k]:''}</b><span>${CARD[k].e}</span></div>`).join('')||'<p>Chưa có thẻ nào. Mỗi lần qua đêm mới, bạn được chọn 1 trong 3 thẻ, giữ mãi.</p>';
 set($('dx'),n?'Bỏ qua, lấy '+fmt(skipXu())+' xu':'Đóng');$('pickd').classList.add('s')}
const took=k=>{if(!takeCard(k))return;snd('buy');if(pend())deck(after);else{$('pickd').classList.remove('s');const f=after;after=null;f?f():home()}};
$('dc').onclick=e=>{const b=e.target.closest('.cd');if(b)took(b.dataset.k)};$('dx').onclick=()=>{if(pend())took(null);else $('pickd').classList.remove('s')};$('deck').onclick=()=>deck();
const goHome=()=>{const v=B?.vs;B=null;W=0;if(v){$('end').classList.remove('s');show('menu');$('cod').classList.add('s');lobby();return}$('end').classList.remove('s');show('home')};
$('eh').onclick=()=>pend()&&!B?.vs?deck(goHome):goHome();$('en').onclick=()=>pend()?deck(enter):enter();
$('cards').onclick=e=>{const c=e.target.closest('button');if(!c)return;const k=c.dataset.k;if(TR_[k]){pick=pick===k?null:k;sel=null;if(pick&&!B.go)say('Xây nhà trước đã',900)}else if(sel!==null&&!B.tiles[sel]){if(Do('build',sel,k)){sel=null;pick=null}else pick=k}else{pick=pick===k?null:k;sel=null}ui()};
$('hu').onclick=()=>{Do('upg',sel);ui()};$('hs').onclick=()=>{Do('sell',sel);sel=null;ui()};$('hv').onclick=e=>{const b=e.target.closest('button');if(b)Do('evolve',sel,+b.dataset.e);ui()};$('hc').onclick=()=>{sel=null;ui()};
gv.addEventListener('pointerdown',e=>{const x=e.offsetX/CB-5,y=e.offsetY/CB-3,c=floor(x/48),l=floor(y/LB);if(c<0||c>2||l<0||l>=ROW){sel=null;ui();return}const i=l*3+c;
 if(B.tiles[i]){const h=B.tiles[i];if(sel===i&&!(h.lv>=evoLv()&&!(h.ev>=0)))Do('upg',i);sel=i;pick=null}else if(H_[pick]){if(Do('build',i,pick)){if(B.gold<priceB(pick))pick=null}else say(full()?'Đêm nay chỉ xây được 5 nhà':'Chưa đủ vật tư',900)}else sel=sel===i?null:i;ui()});
cv.addEventListener('pointerdown',e=>{sel=null;const x=e.offsetX/CK-ORG,y=(e.offsetY/CK-TOP)/LH-.7;
 if(pick==='ping'){Do('ping',x,y);pick=null}
 else if(pick&&TR_[pick]){if(Do('trap',pick,x/FW*(B.hfw||FW),y)){if(B.gold<priceT(pick))pick=null}else say(!B.go?'Xây nhà trước đã':B.traps.length>=3+L('tslot')?'Đã đặt đủ '+(3+L('tslot'))+' bẫy':'Chưa đủ vật tư',900)}
 else{let b=null,m=40;for(const t of B.traps)if(t.k==='gas'){const q=hypot(t.x-x,(t.y-y)*DY);if(q<m){m=q;b=t}}if(b)Do('ignite',b.id)}ui()});
let sig='';function ui(){if(scr!=='fight'||!B)return;set($('gd'),fmt(B.gold));const g=max(0,B.gate/B.q.gate*100);$('gb').style.width=g+'%';$('gb').style.background=g<35?'#d8362a':'#7a9f3a';set($('gt'),ceil(B.gate)+'');
 const left=max(0,ceil(B.T-B.t)),b=B.boss;set($('bl'),b?b.n:left?'Boss sau '+floor(left/60)+':'+String(left%60).padStart(2,'0'):'Boss đã gục');$('bw').classList.toggle('hot',!!b||left<11);$('bb').style.width=(b?b.hp/b.mx:min(1,B.t/B.T))*100+'%';const bk='B'+bossOf(B.s).k;if($('bi').dataset.k!==bk){$('bi').dataset.k=bk;$('bi').hidden=!bk;if(bk)$('bi').src=imgs[bk]}set($('ms'),'Đêm '+B.s);set($('xg'),fmt(B.xu));
 const E=B.ev;$('evc').hidden=!E;if(E){set($('evt'),E_[E.k].n+' '+ceil(E.l)+'s, '+B.evs+'/3');$('evc').dataset.g=E_[E.k].g}
 $('hb').style.width=clamp(1-B.horn/hornT(),0,1)*100+'%';set($('ht'),B.go?ceil(max(0,B.horn))+'s':'');set($('va'),fmt((B.guest?B.cu||0:B.units.reduce((a,u)=>a+u.m,0))+.01));set($('vb'),fmt((B.guest?B.cf||0:B.foes.reduce((a,u)=>a+u.m,0))+.01));
 set($('spd'),'x'+S.spd);$('spd').hidden=!!B.guest||!!B.vs;for(let i=0;i<3;i++){const e=$('sp'+i),lv=L(SP[i][0]);e.hidden=!lv;e.firstElementChild.style.transform='scaleX('+B.cd[i]/SP[i][1]+')';dis(e,B.cd[i]>0)}
 window.Net?.bar();const own=HK.filter(k=>L(k)).concat(Object.keys(TR_).filter(trOpen)),s2=own.join();if(sig!==s2){sig=s2;$('cards').innerHTML=own.map(k=>`<button data-k="${k}" class="${TR_[k]?'tr':''}" aria-label="${(TR_[k]||H_[k]).n}"><img alt="" src="${imgs[(TR_[k]?'T':'H')+k]}"><b></b></button>`).join('')}
 for(const c of $('cards').children){const p=TR_[c.dataset.k]?priceT(c.dataset.k):priceB(c.dataset.k);set(c.lastElementChild,p?fmt(p):'Miễn phí');c.classList.toggle('no',B.gold<p);c.classList.toggle('sel',pick===c.dataset.k)}
 const h=sel!==null&&B.tiles[sel];const tp=!h&&pick&&TR_[pick];$('tipb').hidden=!tp;if(tp)set($('tipb'),tp.n+': '+tp.e+' Chạm vào đường để đặt ('+B.traps.length+'/'+(3+L('tslot'))+').');$('hinfo').classList.toggle('s',!!h);
 if(h){const q=info(sel),n=H_[h.k];set($('hn'),n.n+', cấp '+h.lv);set($('hd'),`Mỗi đợt ra ${fmt(q.n)} ${n.u}${q.b?', trong đó '+q.b+' nhờ xếp cạnh':''}. Nâng cấp thêm 1 người.`);{const can=h.lv>=evoLv()&&!(h.ev>=0),V=EVO[h.k];set($('hf'),h.ev>=0?V[h.ev].n+': '+V[h.ev].e:can?'Chọn 1 hướng tiến hóa, miễn phí:':n.adj+' Cấp '+evoLv()+' được tiến hóa.');$('hv').hidden=!can;if(can&&$('hv').dataset.k!==h.k){$('hv').dataset.k=h.k;$('hv').innerHTML=V.map((v,i)=>`<button data-e="${i}"><b>${v.n}</b><span>${v.e}</span></button>`).join('')}}set($('hu'),'Nâng '+fmt(priceU(sel)));dis($('hu'),B.gold<priceU(sel));set($('hs'),mine(sel)?'Bán '+fmt(priceS(sel)):'Của '+Net.nm(h.o));dis($('hs'),!mine(sel))}
 if(B.done&&B.end<=0&&!$('end').classList.contains('s')&&!Film.on&&!$('pickd').classList.contains('s')){const w=B.done>0;Nhac.set('nha');if(w&&!B.vs&&B.first&&ST[B.s-1]?.end&&S.fe<B.s){S.fe=B.s;save();Film.play(B.s,1,()=>{Nhac.set('nha');ui()});return}set($('et'),B.vs?(w?'Bạn thắng!':'Rào của bạn đã vỡ'):w?'Sống sót đêm '+B.s:'Thất thủ đêm '+B.s);set($('ex'),'+'+fmt(B.xu)+' xu'+(B.keo?' +'+round(B.keo)+' kẹo':''));set($('ed'),'Hạ '+fmt(B.kills)+' zombie. '+(w?(B.first?'Đêm '+S.stage+' đã mở.':''):'Dùng xu nâng cây kỹ năng rồi thử lại.'));set($('en'),pend()?'Chọn thẻ':B.guest?'Chờ chủ phòng':w&&S.stage>B.s?'Đêm tiếp':'Đánh lại');$('en').hidden=!w||!!B.vs;if(B.vs){set($('eh'),'Về phòng');$('eh').style.gridColumn='1/-1';$('eh').classList.add('hotb')}else set($('eh'),'Cây kỹ năng');$('eh').classList.toggle('hotb',!w);$('eh').style.gridColumn=w?'':'1/-1';dis($('en'),!!B.guest&&!pend());$('ei').src=imgs[w?'Uwar':'B'+bossOf(B.s).k];$('end').classList.add('s');window.Net?.sum()}}

/* ========== 7. MÀN NGANG + VÒNG LẶP ========== */
// máy đang cầm dọc (hoặc khóa xoay) thì tự xoay cả game thành ngang
function turn(){const w=innerWidth,h=innerHeight,r=h>w*1.05&&w<760,s=$('stage').style;document.body.classList.toggle('rot',r);s.width=(r?h:w)+'px';s.height=(r?w:h)+'px';s.setProperty('--w',(r?h:w)+'px');s.setProperty('--h',(r?w:h)+'px');if(scr==='home')requestAnimationFrame(center);if(scr==='menu')requestAnimationFrame(scene)}
addEventListener('resize',turn);turn();
const H=1/40;let prev=0,uT=0,acc=0,hz=60,fT=[],bad=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-prev)/1000||0,dt=min(.05,raw);prev=t;if(scr!=='fight'||!B||!vw||paused)return;
 acc+=dt*(B.vs?1:S.spd);let n=0;if(B.guest){Net.gstep(dt);acc=0}else{while(acc>=H&&n++<5){step(H);acc-=H}if(acc>H)acc=0;if(B.co)Net.tick(dt)}
 events();draw(dt,acc/H);if((uT+=dt)>.15){uT=0;ui()}
 // đo tần số màn hình, máy đuối thì tự giảm độ nét của lớp nhân vật
 if(raw<.2){fT.push(raw);if(fT.length>=90){const a=fT.slice().sort((x,y)=>x-y),fast=a[9],avg=fT.reduce((x,y)=>x+y,0)/90;hz=max(hz,min(120,round(1/fast)));fT=[];bad=avg>1.25/min(hz,120)?bad+1:0;if(bad>1&&Q>.5){bad=0;Q=max(.5,Q-.15);K=KB*Q;cv.width=round((FW+ORG)*K);cv.height=round(VH*K)}}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(scr==='fight'&&B&&!B.done&&B.go&&!B.guest)halt(1)}});
let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY))}catch{}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({v4:S}));
const start=d=>{load(d?.v4||raw);pics();buildTree();show('menu');document.fonts?.ready.then(()=>{});requestAnimationFrame(loop)};
window.ThuThanh={zoomOf,evolve,evoLv,trap,priceT,ignite,trOpen,takeCard,offer,pend,snOf,addElite,C,Do,CARD,TR_,EVO,SN_,arena,ui,get S(){return S},get B(){return B},newBattle,step,build,upg,sell,learn,spell,cost,open_,isMax,priceB,priceU,N,H_,L,EV,E_,startEv,home,enter,nbs,size,perf:()=>({hz,Q,at:atl.length})};
const moGame=()=>hot?.ready?hot.ready(start):start(hot?.data);

/* phím tắt cho máy tính */
addEventListener('keydown',e=>{if(Film.on){e.preventDefault();if(e.key==='Escape')Film.stop();else if(!e.repeat)Film.next();return}if(e.target.matches?.('input,textarea')||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase(),dl=document.querySelector('.dlg.s');
 if(dl){if((k===' '||k==='escape')&&dl.id==='pause'){e.preventDefault();$('res').click()}else if(k==='escape'){const c={menu:'mc',cod:'ccl',rankd:'rcl',ward:'wcl',qst:'qcl',rebd:'rbc',std:'stc'}[dl.id];if(c)$(c).click()}else if(dl.id==='pickd'&&'123'.includes(k))$('dc').children[k-1]?.click();return}
 if(scr==='menu'){const b={1:'mgo',2:'mco',3:'mqs',4:'mwd',5:'mst',6:'rkb',7:'more'}[k];if(b)$(b).click();return}if(scr==='home'&&k==='escape'){show('menu');return}
 if(scr!=='fight'||!B)return;const press=i=>{const b=$(i);if(!b.hidden&&!b.disabled)b.click()};
 if(k>='0'&&k<='9')$('cards').children[k==='0'?9:k-1]?.click();else if(k==='u'&&sel!==null&&B.tiles[sel])press('hu');else if(k==='q')press('sp0');else if(k==='w')press('sp1');else if(k==='e')press('sp2');else if(k==='f')press('spd');else if(k===' '){e.preventDefault();press('pz')}else if(k==='escape'){if(pick||sel!==null){pick=null;sel=null;ui()}else press('pz')}});
