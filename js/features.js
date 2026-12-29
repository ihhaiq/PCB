// التقريب على القطعة، الأسماء، اللمستين، ملء الشاشة، الأصوات، العمل بدون إنترنت
const HOME=dist,V=new THREE.Vector3(),view2=R.domElement.parentElement;
function reset(){pan.set(0,0,0);dist=HOME}
function focusPart(id){if(!parts[id]||id==='pcb')return;const b=new THREE.Box3().setFromObject(parts[id]);b.getCenter(pan);
dist=Math.min(24,Math.max(11,b.getSize(V).length()*1.7+7));glow(parts[id]?id:0,0x16365f);setTimeout(()=>glow(id,0),1400)}
let lastTap=0,lastX=0,lastY=0,wasNear=false;
R.domElement.addEventListener('pointerup',e=>{if(moved>8||window.MBLab?._justDropped)return;const now=performance.now(),id=hit(e),double=now-lastTap<320&&Math.hypot(e.clientX-lastX,e.clientY-lastY)<30;
lastTap=double?0:now;lastX=e.clientX;lastY=e.clientY;
if(double){if(wasNear)reset();else if(id&&id!=='pcb')focusPart(id);else dist=16;return}
wasNear=dist<HOME-4;if(id&&mode!=='d')focusPart(id)});
$('catalogList').addEventListener('click',e=>{const a=e.target.closest('.catalogItem');if(!a)return;
const name=a.querySelector('strong').textContent,id=Object.keys(parts).find(k=>parts[k].userData.name===name&&parts[k].visible);
if(id){show(id);focusPart(id)}});
// أزرار الشريط العلوي
const svg=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
function button(id,title,icon,fn){const b=document.createElement('button');b.id=id;b.title=title;b.setAttribute('aria-label',title);b.innerHTML=svg(icon);b.onclick=()=>fn(b);$('cam').append(b);return b}
// أسماء القطع
const layer=document.createElement('div');layer.id='labels';layer.hidden=true;view2.append(layer);
const tags=[['bat','بطارية CMOS'],['bios','رقاقة BIOS'],['socket','مقبس المعالج'],['nb','الجسر الشمالي'],['sb','الجسر الجنوبي'],['dimm1','شقوق الرام'],['agp','AGP'],['pci1','PCI'],['isa0','ISA'],['ide1','IDE'],['atx','مقبس القدرة'],['cache','الكاش'],['ic0','دائرة متكاملة'],['ic1','دائرة متكاملة'],['ic2','دائرة متكاملة'],['lpt','التوالي والتوازي'],['usb','USB و PS/2']].filter(([id])=>parts[id]).map(([id,t])=>{const s=document.createElement('span');s.textContent=t;layer.append(s);return[id,s]});
(function place(){requestAnimationFrame(place);if(layer.hidden)return;const W=R.domElement.clientWidth,H=R.domElement.clientHeight,used=[];
for(const[id,s]of tags){const g=parts[id];V.copy(g.position);V.y+=.6;V.project(C);const x=(V.x+1)*W/2,y=(1-V.y)*H/2,w=s.offsetWidth||70;
const hit2=t=>used.some(u=>Math.abs(u[0]-x)<(u[2]+w)/2+2&&Math.abs(u[1]-t)<21);
const h=[34,56,78,100,122,144].find(h=>y-h>52&&!hit2(y-h));
const ok=g.visible&&C.position.y>0&&V.z<1&&x>w/2&&x<W-w/2&&y<H&&h!==undefined;
s.style.visibility=ok?'visible':'hidden';if(ok){used.push([x,y-h,w]);s.style.setProperty('--h',h-19+'px');s.style.transform=`translate(${x-w/2}px,${y-h}px)`}}})();
button('lab','أسماء القطع','<path d="M20 12l-8 8-8-8V4h8z"/><circle cx="8.5" cy="8.5" r="1"/>',b=>{layer.hidden=!layer.hidden;b.classList.toggle('sel',!layer.hidden)});
// ملء الشاشة
function full(on){document.body.classList.toggle('full',on);$('fs').classList.toggle('sel',on)}
button('fs','ملء الشاشة','<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',()=>{const on=!document.body.classList.contains('full');full(on);
try{const p=on?document.documentElement.requestFullscreen?.():document.fullscreenElement&&document.exitFullscreen();p?.catch(()=>{})}catch(e){}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full(false)});
// الأصوات والاهتزاز
let audio,mute=false;
addEventListener('pointerdown',()=>{try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}});
function tone(f,t,d,type='sine'){if(mute||!audio)return;const o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+t;o.type=type;o.frequency.value=f;
g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(audio.destination);o.start(s);o.stop(s+d)}
const buzz=p=>{if(!mute)navigator.vibrate?.(p)};
for(const[obj,fn,f]of[[MBAssembly,'install',620],[MBDisassembly,'remove',460]]){const old=obj[fn];obj[fn]=function(...args){const n=MBLab.on.size;const result=old.apply(this,args);if(MBLab.on.size!==n){tone(f,0,.09);tone(f*1.5,.07,.14);buzz(25)}return result}}
new MutationObserver(()=>{if($('msg').classList.contains('bad')){tone(170,0,.18,'triangle');tone(140,.14,.2,'triangle');buzz([50,40,50])}}).observe($('msg'),{childList:true});
button('snd','الصوت والاهتزاز','<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 010 6"/>',b=>{mute=!mute;b.style.opacity=mute?.4:1});
// بدون إنترنت (يعمل على رابط https مثل GitHub Pages)
// يتحقق من نسخة Service Worker عند كل زيارة، ويحدّث الصفحة عند تفعيل نسخة جديدة.
if('serviceWorker'in navigator&&location.protocol==='https:'){
 const hadController=!!navigator.serviceWorker.controller;
 let reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController||reloading)return;
  reloading=true;
  location.reload();
 });
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const check=()=>reg.update().catch(()=>{});
  check();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 }).catch(()=>{});
}
$('top').addEventListener('click',reset);
// بوضع الاستكشاف تبقى رقاقة BIOS وبطارية CMOS مركبات على اللوحة
function showOnBoard(){for(const id of ['bios','bat']){const g=parts[id],u=g.userData;g.visible=true;g.position.set(u.x,u.y,u.z);delete MBLab.anim[id]}}
$('mE').addEventListener('click',showOnBoard);
if(mode==='e')showOnBoard();
// إضافة للشاشة الرئيسية من قائمة ☰
if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone){
const b=document.createElement('button');b.id='install';b.textContent='إضافة للشاشة';document.querySelector('.mode-bar').append(b);
b.onclick=async()=>{const p=window.MBInstall;
if(p){window.MBInstall=null;p.prompt();return}
say(/iphone|ipad|ipod/i.test(navigator.userAgent)?'بمتصفح Safari اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».':'من قائمة المتصفح ⋮ اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».')}}
requestAnimationFrame(()=>requestAnimationFrame(()=>{const l=$('load');if(l){l.classList.add('done');setTimeout(()=>l.remove(),500)}}));
