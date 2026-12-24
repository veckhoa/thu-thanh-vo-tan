'use strict';
/* ========== NHẠC NỀN TỰ SOẠN ==========
   Không dùng nhạc của ai: mỗi bản là một vòng lặp do game tự soạn, xuất sẵn ra file nhac-*.mp3.
   menu: u ám chậm; tran: dồn nhịp; boss: gấp và gằn; phim: căng, thưa; nha: cây kỹ năng, trầm lắng */
const LOOP={menu:58.18181818181818,nha:32,phim:34.285714285714285,tran:35.55555555555556,boss:27.04225352112676};
const Nhac={b:{},k:'',src:null,g:null,vol:{menu:.5,nha:.42,phim:.5,tran:.36,boss:.42},
 get(k){return this.b[k]??=fetch('nhac-'+k+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).catch(()=>null)},
 set(k){if(this.k===k)return;this.k=k;this.go()},
 async go(){const k=this.k;if(!ac||ac.state!=='running'||!S.mv||!k){if(!S.mv)this.fade();return}if(this.now===k&&this.src)return;const b=await this.get(k);if(!b||this.k!==k||this.now===k&&this.src)return;this.fade();const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+LOOP[k];g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(this.lv(k),t+(k==='boss'?.25:1.4));s.connect(g).connect(ac.destination);s.start();this.src=s;this.g=g;this.now=k},
 lv(k){return max(.0001,this.vol[k]*S.mv/10)},
 fade(){if(!this.src)return;const s=this.src,g=this.g,t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(.0001,t+.8);s.stop(t+.9);this.src=null;this.now=''},
 lvl(){if(this.src&&S.mv)this.g.gain.setTargetAtTime(this.lv(this.now),ac.currentTime,.05);else this.go()}};
window.Nhac=Nhac;
addEventListener('pointerdown',()=>setTimeout(()=>Nhac.go(),60),true);addEventListener('keydown',()=>{try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state!=='running')ac.resume();if(!bufs)synth()}catch{}setTimeout(()=>Nhac.go(),80)},true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend?.();else ac.resume?.()});
