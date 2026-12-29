let mode='e',on=new Set(),pick=null,hover=null;const anim={};
const ghost=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0x1f5fbf,transparent:true,depthTest:false}));S.add(ghost);ghost.visible=false;
window.MBLab={
 parts,order,on,anim,ghost,
 get mode(){return mode},
 name:id=>parts[id].userData.name,
 say,
 render,
 finished,
 next:()=>next(),
 target,
 cast,
 hit,
 hint,
 applyPcbTheme
};
function tab(t){document.body.classList.remove('shut');['parts','list','catalog','info'].forEach(k=>$(k).hidden=k!==t);document.querySelectorAll('#tabs button').forEach(b=>b.className=b.dataset.t===t?'sel':'')}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
$('side').onclick=()=>document.body.classList.toggle('shut');
const thumb={};(()=>{const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.outputEncoding=THREE.sRGBEncoding;r.setSize(220,170);
for(const id of order){const s=new THREE.Scene(),g=parts[id].clone();g.position.set(0,0,0);g.visible=true;s.add(g,new THREE.AmbientLight(0xffffff,.7));const l=new THREE.DirectionalLight(0xffffff,.6);l.position.set(5,9,6);s.add(l);
const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),d=b.getSize(new THREE.Vector3()).length()*1.4,k=new THREE.PerspectiveCamera(40,220/170,.1,100);
k.position.set(.75,.6,.5).normalize().multiplyScalar(d).add(c);k.lookAt(c);r.render(s,k);thumb[id]=r.domElement.toDataURL()}r.dispose()})();
function target(id){const g=parts[id],v=g.visible,{x,y,z}=g.position;g.visible=true;if(g.userData.x!==undefined)g.position.set(g.userData.x,g.userData.y,g.userData.z);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);g.visible=v;g.position.set(x,y,z);return b}
let timer;function hint(id){const b=target(id);b.getSize(ghost.scale).addScalar(.3);b.getCenter(ghost.position);ghost.visible=true;clearTimeout(timer);timer=setTimeout(()=>ghost.visible=false,4000)}

const nm=id=>parts[id].userData.name;
const next=()=>mode==='a'?order.find(i=>!on.has(i)):[...order].reverse().find(i=>on.has(i));
function say(t,bad){$('msg').textContent=t;$('msg').className=bad?'bad':''}
function setMode(m){mode=m;ghost.visible=false;
on=new Set(m==='d'?order:[]);window.MBLab.on=on;order.forEach(i=>{parts[i].visible=on.has(i);const u=parts[i].userData;parts[i].position.set(u.x,u.y,u.z);delete anim[i]});
for(let i=0;i<3;i++){const slot=parts['dimm'+i];if(slot?.userData?.latches){slot.userData.latchesOpen=false;for(const latch of slot.userData.latches)latch.pivot.rotation.z=0}}
['a','d','e'].forEach((k,j)=>$(['mA','mD','mE'][j]).className=k===m?'sel':'');
tab(m==='a'?'parts':m==='d'?'list':'info');
say(m==='a'?LabTexts.assembleHint:m==='d'?LabTexts.disassembleHint:LabTexts.exploreHint);render()}
function render(){const t=next(),strict=$('strict')?.checked;$('nx').hidden=mode==='e'||!t||!strict;if(t)$('nx').textContent=(mode==='a'?LabTexts.nextAssembly:LabTexts.nextDisassembly)+' '+nm(t);
$('progressBar').style.width=(mode==='e'?100:(on.size/order.length*100))+'%';
$('steps').innerHTML=(mode==='d'?[...order].reverse():order).map(i=>`<li class="${(mode==='a')===on.has(i)?'done':strict&&i===t?'now':''}">${mode==='d'?'فك':'تركيب'} ${nm(i)}</li>`).join('');
$('th').textContent=mode==='a'?LabTexts.trayAssembly:mode==='d'?LabTexts.trayDisassembly:LabTexts.trayExplore;
const tr=$('tray');tr.innerHTML='';
[...order].sort((a,b)=>nm(a).localeCompare(nm(b),'ar')).filter(i=>!on.has(i)).forEach(i=>{const b=document.createElement('button');b.className=strict&&i===t?'card nx':'card';b.innerHTML=`<img alt="" src="${thumb[i]}">${nm(i)}`;
if(mode==='a')dragger(b,i);else b.onclick=()=>{show(i);tab('info')};tr.append(b)})}
if($('strict'))$('strict').onchange=()=>render();
let drag=null;
function endDrag(){if(!drag)return;if(drag.im)drag.im.remove();drag=null;ghost.visible=false}
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;
if(!drag.im){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;
const im=new Image();im.src=thumb[drag.id];im.id='drag';document.body.append(im);drag.im=im;
const tb=target(drag.id);tb.getSize(ghost.scale).addScalar(.3);tb.getCenter(ghost.position);ghost.visible=true;clearTimeout(timer)}
drag.im.style.left=e.clientX+'px';drag.im.style.top=e.clientY+'px'},true);
addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pid)return;
const{id,im}=drag;endDrag();if(!im)return say('اسحب '+nm(id)+' إلى اللوحة.');
window.MBLab._justDropped=true;setTimeout(()=>window.MBLab._justDropped=false,80);
try{drop(id,e)}catch(err){say('خطأ: '+(err&&err.message||err),true);console.error(err)}},true);
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid&&!drag.im)endDrag()},true);
function dragger(b,i){
b.oncontextmenu=e=>e.preventDefault();
b.ondragstart=e=>e.preventDefault();
b.onpointerdown=e=>{if(e.button&&e.button!==0)return;e.preventDefault();endDrag();drag={id:i,pid:e.pointerId,x0:e.clientX,y0:e.clientY,im:null}}}
function drop(i,e){MBAssembly.drop(i,e)}
function show(id){const u=parts[id].userData,box=$('info');box.innerHTML=`<h2>${u.name}</h2><p class="def">${u.info||'لا يوجد تعريف لهذه القطعة بعد.'}</p>`+(u.how?`<h3>طريقة التركيب</h3><p>${u.how}</p><h3>طريقة التفصيخ</h3><p>${u.off}</p>`:'');box.classList.remove('in');void box.offsetWidth;box.classList.add('in')}
function finished(){if(!next())say(mode==='a'?LabTexts.completeAssembly:LabTexts.completeDisassembly)}

let th=1.15,ph=.75,dist=innerWidth<=760?35:39;
function fit(){const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()}
new ResizeObserver(fit).observe(view);
const ray=new THREE.Raycaster();
window.MBLab.ray=ray;
function cast(e){const r=R.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},C);return r}
function hit(e){cast(e);for(const h of ray.intersectObjects(Object.values(parts).filter(g=>g.visible),true)){let o=h.object;while(o&&!o.userData?.id)o=o.parent;if(o&&o.visible)return o.userData.id}return null}
function glow(id,v){if(parts[id])parts[id].traverse(m=>{if(m.isMesh&&m.material?.emissive)m.material.emissive.setHex(v)})}
const P=new Map();let moved=0,pinch=0;const el=R.domElement;
// تحريك اللوحة على الشاشة بدون تدوير
const pan=new THREE.Vector3(),look=new THREE.Vector3();let mid=null;
function shift(dx,dy){const k=2*C.position.distanceTo(look)*Math.tan(C.fov*Math.PI/360)/el.clientHeight,m=C.matrixWorld.elements;
pan.addScaledVector(new THREE.Vector3(m[0],m[1],m[2]),-dx*k).addScaledVector(new THREE.Vector3(m[4],m[5],m[6]),dy*k).clampLength(0,14)}
el.oncontextmenu=e=>e.preventDefault();
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,e);if(P.size===1)moved=0;pinch=0;mid=null;if(P.size===2){const[a,b]=[...P.values()];pinch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);mid=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2]}};
el.onpointermove=e=>{const o=P.get(e.pointerId);
if(o){P.set(e.pointerId,e);$('tip').style.display='none';
if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)dist*=pinch/d;pinch=d;const c=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2];if(mid)shift(c[0]-mid[0],c[1]-mid[1]);mid=c;moved=99}
else{const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(e.buttons&2||e.shiftKey)shift(dx,dy);else{th-=dx*.008*(Math.sin(ph)<0?-1:1);ph-=dy*.008}}
dist=Math.max(12,Math.min(65,dist));return}
const id=hit(e),r=el.getBoundingClientRect(),t=$('tip');if(id!==hover){glow(hover,0);glow(id,0x16365f);hover=id}
t.style.display=id?'block':'none';if(id){t.textContent=nm(id);t.style.left=Math.max(4,Math.min(e.clientX-r.left+12,r.width-t.offsetWidth-4))+'px';t.style.top=e.clientY-r.top+14+'px'}};
el.onpointerup=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);mid=null;pinch=0;if(moved>8)return;
const id=hit(e);if(!id)return;show(id);glow(hover,0);glow(id,0x16365f);hover=id;
// شريحة RAM الموجودة في النموذج تقابل شق DIMM الأول (dimm0).
if(id==='dimm0'&&parts.dimm0?.userData?.latches&&((mode==='a'&&!on.has('ram'))||(mode==='d'&&on.has('ram')))){
  const memorySlot=parts.dimm0;
  memorySlot.userData.latchesOpen=!memorySlot.userData.latchesOpen;
  const opened=memorySlot.userData.latchesOpen;
  say(opened
    ?(mode==='a'?'تم فتح مشبكي شق الذاكرة بحركة تدريجية. يمكنك الآن تركيب شريحة RAM.':'تم فتح مشبكي شق الذاكرة. يمكنك الآن فك شريحة RAM.')
    :'تم إغلاق مشبكي شق الذاكرة بحركة تدريجية.');
  tab('info');return;
}
if(mode==='d'&&on.has(id))MBDisassembly.remove(id);else say(nm(id));tab('info')};
el.onpointercancel=e=>P.delete(e.pointerId);
el.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(12,Math.min(65,dist*(e.deltaY>0?1.08:.92)))},{passive:false});
$('zi').onclick=()=>dist=Math.max(12,dist*.85);$('zo').onclick=()=>dist=Math.min(65,dist*1.18);
const under=new THREE.Mesh(new THREE.PlaneGeometry(20.6,795*K),new THREE.MeshBasicMaterial({map:new THREE.Texture(MBImages.back),toneMapped:false}));
under.material.map.needsUpdate=true;under.material.map.encoding=THREE.sRGBEncoding;under.material.map.anisotropy=8;
under.rotation.set(Math.PI/2,0,Math.PI);under.position.y=-.305;S.add(under);
$('top').onclick=()=>{th=0;ph=.02;pan.set(0,0,0)};
$('mA').onclick=()=>setMode('a');$('mD').onclick=()=>setMode('d');$('mE').onclick=()=>setMode('e');
let cth=th,cph=ph,cd=dist,last=performance.now();
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(now=last){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
const km=calm?1:1-Math.exp(-5*dt),kc=calm?1:1-Math.exp(-10*dt);
const turn=Math.atan2(Math.sin(th-cth),Math.cos(th-cth));cth+=turn*kc;cph+=Math.atan2(Math.sin(ph-cph),Math.cos(ph-cph))*kc;cd+=(dist-cd)*kc;ghost.material.opacity=.4+.15*Math.sin(Date.now()/350);
for(const i in anim){const g=parts[i];const target=typeof anim[i]==='number'?{x:g.userData.x??g.position.x,z:g.userData.z??g.position.z,y:anim[i],hide:false}:anim[i];
g.position.x+=(target.x-g.position.x)*km;
g.position.z+=(target.z-g.position.z)*km;
g.position.y+=(target.y-g.position.y)*km;
if(Math.hypot(g.position.x-target.x,g.position.z-target.z,g.position.y-target.y)<.05){g.position.x=target.x;g.position.z=target.z;g.position.y=target.y;if(target.hide||(!on.has(i)&&mode==='d'))g.visible=false;delete anim[i]}}
// حركة فتح/إغلاق مشابك DIMM بسلاسة، لكل شق على حدة.
for(let i=0;i<3;i++){
  const data=parts['dimm'+i]?.userData;
  if(!data?.latches)continue;
  for(const latch of data.latches){
    const targetAngle=data.latchesOpen?-latch.side*.78:0;
    const smooth=1-Math.exp(-12*dt);
    latch.pivot.rotation.z+=(targetAngle-latch.pivot.rotation.z)*smooth;
    if(Math.abs(targetAngle-latch.pivot.rotation.z)<.002)latch.pivot.rotation.z=targetAngle;
  }
}
const d=cd*Math.max(1,1.1/C.aspect);
C.position.set(d*Math.sin(cph)*Math.sin(cth),d*Math.cos(cph),d*Math.sin(cph)*Math.cos(cth));C.up.set(-Math.cos(cph)*Math.sin(cth),Math.sin(cph),-Math.cos(cph)*Math.cos(cth));look.lerp(pan,kc);C.position.add(look);C.lookAt(look);workSurface.visible=benchGrid.visible=C.position.y>0;R.render(S,C)})();
fit();setMode('e');
MPCatalog.init();

const menu=document.querySelector('header');
$('tg').onclick=e=>{e.stopPropagation();menu.classList.toggle('open')};
addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.classList.remove('open')});
document.querySelector('.mode-bar').addEventListener('click',()=>menu.classList.remove('open'));
const sideIcon=()=>{const shut=document.body.classList.contains('shut');$('side').textContent=shut?'›':'‹';$('side').title=shut?'فتح الشريط':'إغلاق الشريط'};
new MutationObserver(sideIcon).observe(document.body,{attributes:true,attributeFilter:['class']});sideIcon();
new ResizeObserver(fit).observe(view);
for(const id of ['nx','msg']){const n=$(id),pop=()=>{n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop')};new MutationObserver(pop).observe(n,{childList:true});pop()}
