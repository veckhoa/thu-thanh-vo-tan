'use strict';
/* ========== NHIỆM VỤ, THÀNH TỰU, TÁI SINH, HƯỚNG DẪN ========== */
const QS={ // e: câu, n: chỉ tiêu theo tiến độ, k: bộ đếm
 kill:{e:n=>`Hạ ${n} zombie`,n:s=>150+s*25},trapk:{e:n=>`Hạ ${n} zombie bằng bẫy`,n:s=>10+s,from:2},build:{e:n=>`Xây ${n} nhà`,n:()=>15},upg:{e:n=>`Nâng nhà ${n} lần`,n:()=>25},boss:{e:n=>`Hạ ${n} boss`,n:()=>2},win:{e:n=>`Qua ${n} đêm`,n:()=>2},
 elite:{e:n=>`Hạ ${n} zombie tinh nhuệ`,n:()=>3,from:4},spell:{e:n=>`Dùng lệnh ${n} lần`,n:()=>5,need:'star'},gun:{e:n=>`Hạ ${n} zombie bằng súng`,n:s=>60+s*10,need:'bow'},fire:{e:n=>`Thiêu ${n} zombie`,n:s=>30+s*5,need:'mage'},full:{e:n=>`Thắng ${n} đêm khi rào còn trên 90%`,n:()=>1},learn:{e:n=>`Học ${n} kỹ năng`,n:()=>5}};
const AS={kill:['Thợ săn xác',[500,5000,50000]],boss:['Kẻ hạ boss',[5,25,100]],trapk:['Bậc thầy bẫy',[50,500,5000]],elite:['Không ngán tinh nhuệ',[10,60,300]],build:['Kiến trúc sư',[100,600,3000]],win:['Sống sót',[10,30,100]],evo:['Nhà tiến hóa',[5,40,200]],gift:['Người mở quà',[5,40,150]],co:['Đồng đội',[3,20,80]],vs:['Vua đấu trường',[1,10,40]]};
const AN={kill:'zombie đã hạ',boss:'boss đã hạ',trapk:'zombie dính bẫy',elite:'tinh nhuệ đã hạ',build:'nhà đã xây',win:'đêm đã qua',evo:'nhà đã tiến hóa',gift:'quà đã mở',co:'đêm thắng cùng bạn bè',vs:'trận đấu đã thắng'};
const RP={dmg:{n:'Thù cũ',e:l=>`Sát thương cả đội +${l*20}%`},hp:{n:'Da dày sẹo',e:l=>`Máu cả đội +${l*20}%`},xu:{n:'Của để dành',e:l=>`Xu nhận được +${l*25}%`},gold:{n:'Hầm bí mật',e:l=>`Vào trận thêm ${l*12} vật tư`},wall:{n:'Nền cũ',e:l=>`Máu rào chắn +${l*20}%`},boss:{n:'Đã gặp rồi',e:l=>`Sát thương lên boss +${l*20}%`}};
const RB=k=>B&&(B.guest||B.vs)?0:S.rp[k]||0,rgain=()=>S.clear<30?0:floor(S.clear/10)+max(0,floor((S.clear-30)/5)),rcost=k=>1+(S.rp[k]||0);
const quests=()=>{const d=today();if(S.qd!==d||!S.qs.length){S.qd=d;S.qn=[0,0,0];S.qg=[0,0,0];let z=d%99991+7;const r=()=>(z=z*16807%2147483647)/2147483647,P=Object.keys(QS).filter(k=>(!QS[k].from||S.clear>=QS[k].from)&&(!QS[k].need||S.lv[QS[k].need]));for(let i=P.length;--i>0;){const j=floor(r()*(i+1));[P[i],P[j]]=[P[j],P[i]]}S.qs=P.slice(0,3).map(k=>[k,QS[k].n(S.clear)]);save()}return S.qs},qxu=()=>60+S.clear*22;
function cnt(k,n=1){if(B&&B.guest&&k!=='win'&&k!=='co')return;S.st[k]=(S.st[k]||0)+n;S.qs.forEach(([q,t],i)=>{if(q===k&&S.qn[i]<t){S.qn[i]=min(t,S.qn[i]+n);if(S.qn[i]>=t&&scr==='fight')say('Xong nhiệm vụ: '+QS[q].e(t),2200)}})}
const canQ=()=>quests().filter(([,t],i)=>S.qn[i]>=t&&!S.qg[i]).length+Object.keys(AS).filter(k=>{const l=S.ag[k]||0;return l<3&&(S.st[k]||0)>=AS[k][1][l]}).length;
function questUI(){quests();const h=[];S.qs.forEach(([k,t],i)=>{const v=floor(S.qn[i]),ok=v>=t;h.push(`<div class="qr"><b>${QS[k].e(t)}</b><i style="--p:${min(100,v/t*100)}%"></i><span>${fmt(v)}/${fmt(t)}</span><button data-q="${i}" ${ok&&!S.qg[i]?'':'disabled'}>${S.qg[i]?'Đã nhận':fmt(qxu())+' xu'}</button></div>`)});$('ql').innerHTML=h.join('');
 $('al').innerHTML=Object.entries(AS).map(([k,[n,T]])=>{const l=S.ag[k]||0,v=floor(S.st[k]||0),t=T[min(2,l)],ok=l<3&&v>=t;return`<div class="qr"><b>${n} ${'★'.repeat(l)}<small>${AN[k]}</small></b><i style="--p:${min(100,v/t*100)}%"></i><span>${fmt(v)}/${fmt(t)}</span><button data-a="${k}" ${ok?'':'disabled'}>${l>2?'Trọn bộ':fmt(axu(l))+' xu'}</button></div>`}).join('')}
const axu=l=>[150,900,5000][l];
$('qst').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='qcl'){$('qst').classList.remove('s');redraw();return}if(b.dataset.q){const i=+b.dataset.q;if(S.qn[i]>=S.qs[i][1]&&!S.qg[i]){S.qg[i]=1;S.xu+=qxu();if(LE)S.keo+=2}}else if(b.dataset.a){const k=b.dataset.a,l=S.ag[k]||0;if(l<3&&(S.st[k]||0)>=AS[k][1][l]){S.ag[k]=l+1;S.xu+=axu(l)}}save();snd('win');questUI()};
$('mqs').onclick=()=>{questUI();$('qst').classList.add('s')};
/* ---- tái sinh ---- */
function rebUI(){const g=rgain();set($('rbt'),S.re?'Tái sinh, lần '+S.re:'Tái sinh');set($('rbd'),g?`Bỏ hết xu, kỹ năng, thẻ và chơi lại từ đêm 1 để nhận ${g} huy hiệu. Trang phục, kẹo, thành tựu và kỷ lục vẫn giữ.`:'Hạ Chúa Tể ở đêm 30 thì mới tái sinh được. Càng đi xa, càng nhận nhiều huy hiệu.');set($('rbh'),'Bạn có '+S.hh+' huy hiệu');$('rbl').innerHTML=Object.entries(RP).map(([k,p])=>{const l=S.rp[k]||0;return`<button data-k="${k}" ${S.hh>=rcost(k)?'':'disabled'}><b>${p.n} ${l||''}</b><span>${l?p.e(l)+', sau: ':''}${p.e(l+1)}</span><i>${rcost(k)} huy hiệu</i></button>`}).join('');dis($('rbg'),!g);set($('rbg'),g?'Tái sinh, nhận '+g:'Chưa đủ điều kiện')}
let rbs=0;$('rbg').onclick=()=>{const g=rgain();if(!g)return;if(!rbs){rbs=1;set($('rbg'),'Bấm lần nữa để chơi lại từ đêm 1');setTimeout(()=>{rbs=0;rebUI()},3500);return}rbs=0;S.hh+=g;S.re++;S.best=max(S.best,S.clear);Object.assign(S,{xu:0,lv:{},clear:0,stage:1,cards:{},picks:0});cur=null;seen.clear();save();snd('win');rebUI();if(scr==='home'){home();center()}else menu()};
$('rbl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,c=rcost(k);if(S.hh<c)return;S.hh-=c;S.rp[k]=(S.rp[k]||0)+1;save();snd('buy');rebUI()};
$('reb').onclick=()=>{rebUI();$('rebd').classList.add('s')};$('rbc').onclick=()=>{$('rebd').classList.remove('s');redraw()};
/* ---- xem lại cốt truyện ---- */
$('mst').onclick=()=>{const m=S.film;$('stl').innerHTML=ST.map((d,i)=>`<button data-s="${i+1}" ${i<m?'':'disabled'}><b>${i+1}</b>${i<m?d.t:'???'}</button>`).join('');$('std').classList.add('s')};
$('std').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='stc'){$('std').classList.remove('s');return}const s=+b.dataset.s,bk=()=>Nhac.set(scr==='home'?'nha':'menu');Film.play(s,0,()=>ST[s-1].end&&S.clear>=s||S.best>=s&&ST[s-1].end?Film.play(s,1,bk):bk())};
/* ---- hướng dẫn: mỗi bước chỉ vào một chỗ, làm xong thì qua bước sau ---- */
const TUT=[
 ['a1',()=>B.s===1&&!B.go&&!pick,()=>$('cards').firstElementChild,'Chọn Lều sống sót. Lều ra người đánh zombie.'],
 ['a2',()=>B.s===1&&!B.go&&pick==='dan',()=>tileR(2),'Chạm một ô bên trái để dựng lều.'],
 ['a3',()=>B.go&&B.s===1&&B.t<12,()=>$('hb').parentNode,'Thanh Ra quân đầy thì mọi nhà cùng thả người.'],
 ['a4',()=>B.go&&B.s===1&&B.t>12&&B.gold>=priceB('dan')&&B.tiles.filter(Boolean).length<3,()=>$('cards').firstElementChild,'Đủ vật tư rồi. Dựng thêm lều SÁT lều cũ để được cộng thêm người.'],
 ['a5',()=>B.go&&B.s===1&&B.t>24&&B.tiles.some((h,i)=>h&&B.gold>=priceU(i)),()=>{const i=B.tiles.findIndex((h,i)=>h&&B.gold>=priceU(i));return i<0?null:tileR(i)},'Số xanh dưới nhà là giá nâng. Chạm nhà hai lần để nâng, mỗi cấp thêm 1 người.'],
 ['a6',()=>B.go&&B.s===1&&B.t>B.T-20,()=>$('bw'),'Hết giờ là boss tới. Hạ boss là qua đêm, zombie nhỏ chết theo.'],
 ['b1',()=>B.go&&trOpen('wire')&&B.t>8&&!B.traps.length&&!TR_[pick],()=>$('cards').querySelector('.tr'),'Có bẫy rồi! Chọn dây thép gai rồi chạm vào đường để đặt.'],
 ['b2',()=>B.go&&B.traps.some(t=>t.k==='gas'),()=>{const t=B.traps.find(t=>t.k==='gas');return t&&fieldR(t.x,t.y)},'Vũng xăng: chờ zombie giẫm vào rồi chạm để đốt.'],
 ['c1',()=>B.go&&B.tiles.some(h=>h&&h.lv>=evoLv()&&!(h.ev>=0)),()=>tileR(B.tiles.findIndex(h=>h&&h.lv>=evoLv()&&!(h.ev>=0))),'Nhà này tiến hóa được. Chạm vào để chọn 1 trong 2 hướng.'],
 ['c2',()=>B.go&&L('star')&&B.cd[0]<=0&&B.foes.length>12,()=>$('sp0'),'Không kích đã sẵn sàng. Bấm để dội bom chỗ zombie đông nhất.'],
 ['h1',()=>scr==='home'&&S.xu>=cost('rep')&&!L('rep'),()=>$('n_rep'),'Đây là cây kỹ năng. Dùng xu học ô này, các ô mới sẽ mở ra.'],
 ['h2',()=>scr==='home'&&L('rep')&&S.clear<2,()=>$('go'),'Học xong thì bấm Vào trận để đánh lại, giờ bạn đã mạnh hơn.']];
const tileR=i=>{const r=gv.getBoundingClientRect(),v=document.body.classList.contains('rot');return{f:1,x:5+(i%3)*48,y:3+floor(i/3)*LB,w:48,h:LB}},fieldR=(x,y)=>({f:2,x,y});
const Tut={i:null,at:0,tick(){const e=$('tut');if(S.nt||B&&(B.vs||B.guest)||document.querySelector('.dlg.s')||Film.on||scr==='menu'||paused){e.classList.remove('s');return}
  if(this.i&&(!this.ok(this.i)||performance.now()-this.at>9000)){S.tu[this.i[0]]=1;this.i=null;save()}if(!this.i){this.i=TUT.find(t=>!S.tu[t[0]]&&this.ok(t))||null;this.at=performance.now()}const t=this.i;if(!t){e.classList.remove('s');return}
  const T=t[2]();if(!T){e.classList.remove('s');return}const st=$('stage'),rel=n=>{let x=0,y=0,k=n;while(k&&k!==st){x+=k.offsetLeft-(k.scrollLeft&&k!==n?k.scrollLeft:0);y+=k.offsetTop-(k.scrollTop&&k!==n?k.scrollTop:0);k=k.offsetParent}return[x,y]};let x,y,w,h;if(T.f===1){const o=rel(gv);x=o[0]+T.x*CB;y=o[1]+T.y*CB;w=T.w*CB;h=T.h*CB}else if(T.f===2){const o=rel(cv);x=o[0]+(T.x+ORG)*CK-24;y=o[1]+Y(T.y)*1*CK-20;w=48;h=36}else{const o=rel(T);x=o[0];y=o[1];w=T.offsetWidth;h=T.offsetHeight}
  const SW=st.clientWidth,SH=st.clientHeight,r=$('tur').style;r.left=x-4+'px';r.top=y-4+'px';r.width=w+8+'px';r.height=h+8+'px';const b=$('tub');set($('tut_'),t[3]);const bw=min(270,SW*.4),dn=y+h+90<SH;b.style.width=bw+'px';b.style.left=clamp(x+w/2-bw/2,8,SW-bw-8)+'px';b.style.top=dn?y+h+14+'px':'';b.style.bottom=dn?'':SH-y+14+'px';e.classList.add('s')},
 ok(t){try{return(t[0][0]==='h'?scr==='home':scr==='fight'&&B&&!B.done)&&t[1]()}catch{return 0}}};
$('tun').onclick=()=>{S.nt=1;save();$('tut').classList.remove('s')};setInterval(()=>Tut.tick(),220);
