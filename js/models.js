
const $=i=>document.getElementById(i);
document.querySelector('h1').textContent=LabTexts.title;
document.querySelector('#mA').textContent=LabTexts.modes.assemble;
document.querySelector('#mD').textContent=LabTexts.modes.disassemble;
document.querySelector('#mE').textContent=LabTexts.modes.explore;
document.querySelector('[data-t="parts"]').textContent=LabTexts.tabs.parts;
document.querySelector('[data-t="list"]').textContent=LabTexts.tabs.steps;
document.querySelector('[data-t="info"]').textContent=LabTexts.tabs.info;
document.querySelector('#info p').textContent=LabTexts.infoIntro;
document.querySelector('label').childNodes[1].textContent=' '+LabTexts.strictLabel;
document.querySelector('#list h3').textContent=LabTexts.safetyTitle;
document.querySelector('#list h3+p').textContent=LabTexts.safety;

const view=$('view'),R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;view.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);
S.add(new THREE.HemisphereLight(0xfff1d2,0x26384c,.72));
const L=new THREE.DirectionalLight(0xffe7b3,1.15);L.position.set(8,16,10);S.add(L);
const fill=new THREE.DirectionalLight(0x88b9d8,.42);fill.position.set(-10,7,-8);S.add(fill);
const rim=new THREE.DirectionalLight(0xfff3d5,.72);rim.position.set(10,5,-12);S.add(rim);
L.castShadow=true;
L.shadow.mapSize.set(2048,2048);
L.shadow.bias=-0.0008;
Object.assign(L.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.1,far:60});
R.toneMapping=THREE.ACESFilmicToneMapping;
R.toneMappingExposure=1.08;

const workSurface=new THREE.Mesh(
  new THREE.PlaneGeometry(34,29),
  new THREE.MeshStandardMaterial({color:0x050607,roughness:.95,metalness:.04})
);
workSurface.rotation.x=-Math.PI/2;
workSurface.position.y=-.72;
workSurface.receiveShadow=true;
S.add(workSurface);

const benchGrid=new THREE.GridHelper(34,34,0x1c1f26,0x171a20);
benchGrid.position.y=-.705;
benchGrid.material.transparent=true;
benchGrid.material.opacity=.32;
S.add(benchGrid);
R.toneMapping=THREE.NoToneMapping;L.intensity=.4;fill.intensity=.2;rim.intensity=.15;
function applyPcbTheme(){}
const K=20.6/876,PX=x=>(x-578)*K,PZ=y=>(y-438)*K,parts={},order=[];
const mats=(c,m=.1,r=.6)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
function mesh(g,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
const box=(g,w,h,d,c,x=0,y=0,z=0,m,r)=>mesh(g,new THREE.BoxGeometry(w,h,d),mats(c,m,r),x,y+h/2,z);
const cyl=(g,rad,h,c,x=0,y=0,z=0,m,r)=>mesh(g,new THREE.CylinderGeometry(rad,rad,h,28),mats(c,m,r),x,y+h/2,z);
function photoMat(k){const t=new THREE.Texture(MBImages[k]);t.needsUpdate=true;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.75,transparent:true,alphaTest:.1})}
function topFace(g,k,w,d,y,x=0,z=0){mesh(g,new THREE.PlaneGeometry(w,d),photoMat(k),x,y+.006,z).rotation.x=-Math.PI/2}
function part(id,name,info,x,z,build){const g=new THREE.Group();g.position.set(x,0,z);build(g);g.userData={id,name,info};S.add(g);parts[id]=g;return g}
// قطعة ثابتة من مستطيل الصورة [x,y,عرض,عمق]
function at(id,name,info,r,build){const w=r[2]*K,d=r[3]*K;return part(id,name,info,PX(r[0]+r[2]/2),PZ(r[1]+r[3]/2),g=>build(g,w,d))}
part('pcb','اللوحة المطبوعة PCB','لوحة من فئة Socket 7 تحمل جميع القطع وتربطها بمسارات نحاسية.',0,0,g=>{box(g,20.6,.3,795*K,0x8a6a24,0,-.3);topFace(g,'board',20.6,795*K,0)});
// مقبس المعالج
at('socket','مقبس المعالج ZIF (Socket 7)','يثبت المعالج بدون ضغط: ترفع الذراع ثم يوضع المعالج وتنزل الذراع.',[154,418,276,198],(g,w,d)=>{box(g,w,.45,d,0xeee8d6);topFace(g,'socket',w,d,.45);const a=mesh(g,new THREE.CylinderGeometry(.08,.08,w,10),mats(0xc4c9cc,.8,.25),0,.35,-d/2-.12);a.rotation.z=Math.PI/2});
function slot(id,name,info,r,key,c,h){at(id,name,info,r,(g,w,d)=>{box(g,w,h*.6,d,c);for(const s of[-1,1]){box(g,w,h*.4,d*.3,c,0,h*.6,s*d*.35);box(g,.18,h*.4,d*.4,c,s*(w/2-.09),h*.6)}topFace(g,key,w,d,h)})}
[646,680,714].forEach((y,i)=>{slot('dimm'+i,'شق الذاكرة DIMM '+(i+1),'شق 168 إبرة لذاكرة SDRAM، وبطرفيه مشبكان يثبتانها.',[214,y,634,29],'dimm',0x17171a,.6);const latches=[];for(const [idx,x]of[[0,228],[1,832]]){const p=new THREE.Group();p.position.set(PX(x)-parts['dimm'+i].position.x,.5,0);box(p,.55,.5,.45,0xf2efe2,0,0,0);parts['dimm'+i].add(p);latches.push({pivot:p,side:idx===0?-1:1})}parts['dimm'+i].userData.latches=latches});
slot('agp','شق AGP','شق بني مخصص لكارت الشاشة.',[472,380,302,42],'agp',0x5d3b1e,.65);
[164,236,306].forEach((y,i)=>slot('pci'+i,'شق PCI رقم '+(i+1),'شق أبيض لكروت الشبكة والصوت والمودم، يعمل بتردد 33MHz.',[524,y,350,42],'pci',0xeeeadb,.65));
[31,107].forEach((y,i)=>slot('isa'+i,'شق ISA رقم '+(i+1),'ناقل قديم طويل أسود لكروت التوسعة.',[366,y,576,42],'isa',0x141416,.7));
function chip(id,name,info,r,key,h=.3){at(id,name,info,r,(g,w,d)=>{box(g,w,h,d,0x141518,0,.03);if(key)topFace(g,key,w,d,h+.03);for(let x=-w/2+.1;x<w/2-.05;x+=.12)for(const s of[-1,1])box(g,.045,.05,.16,0xcfd2d4,x,0,s*(d/2+.06),.7,.3)})}
chip('nb','الجسر الشمالي (ALi M1541)','يربط المعالج بالذاكرة ومنفذ AGP وناقل PCI.',[613,489,145,125],'nb');
chip('sb','الجسر الجنوبي (ALi M1543C)','يدير IDE والقرص المرن ولوحة المفاتيح وشقوق ISA.',[894,227,108,96],'sb');
chip('cache','ذاكرة الكاش L2','ذاكرة سريعة تقلل انتظار المعالج للذاكرة الرئيسية.',[458,492,68,85],'cache');
[[449,592,76,39],[958,428,40,106],[689,736,40,58],[424,266,34,30],[482,271,50,18],[482,230,30,34],[188,785,36,30]].forEach((r,i)=>chip('ic'+i,'دائرة متكاملة مساعدة','شريحة صغيرة للتحكم وتنظيم الإشارات.',r,null,.18));
[['ide1','منفذ IDE الأساسي','لربط القرص الصلب الرئيسي (40 إبرة).',[830,432,38,213],'ide'],['ide2','منفذ IDE الثانوي','لربط قارئ الأقراص أو قرص ثانٍ (40 إبرة).',[878,432,40,213],'ide'],['fddS','منفذ القرص المرن FDD','لربط مشغل الأقراص المرنة (34 إبرة).',[922,460,32,185],'fdd']].forEach(([id,n,i,r,k])=>at(id,n,i,r,(g,w,d)=>{box(g,w,.3,d,0x151517);for(const s of[-1,1]){box(g,w*.18,.4,d,0x1d1d20,s*w*.41,.3);box(g,w,.4,.12,0x1d1d20,0,.3,s*(d/2-.06))}topFace(g,k,w,d,.3);for(let z=-d/2+.3;z<d/2-.2;z+=.24)for(const s of[-.13,.13])box(g,.05,.32,.05,0xd9b445,s,.3,z,.7,.3)}));
at('atx','مقبس القدرة ATX','20 إبرة يغذي اللوحة بالفولتيات من مجهز القدرة.',[437,746,176,40],(g,w,d)=>{box(g,w,.75,d,0xe9e3c8);topFace(g,'atx',w,d,.75)});
at('at','مقبس القدرة AT','مقبس الطاقة القديم ذو 12 إبرة. لا يستخدم مع ATX بنفس الوقت.',[323,786,238,34],(g,w,d)=>{box(g,w,.55,d,0xf2f0e4);topFace(g,'at',w,d,.55)});
// مكثفات وملفات وترانزستورات
const capFace=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.fillStyle='#101012';k.fillRect(0,0,128,128);k.strokeStyle='#fff';k.lineWidth=4;k.beginPath();k.arc(64,64,58,0,7);k.stroke();k.fillStyle='#fff';k.textAlign='center';k.font='bold 40px Arial';k.fillText('1000',64,58);k.font='bold 34px Arial';k.fillText('µF 16V',64,94);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t})();
[[170,310],[206,310],[220,386],[257,386],[294,386],[328,386],[362,386],[607,362],[440,437],[597,628],[797,625],[179,655],[179,687]].forEach(([x,y],i)=>at('cap'+i,'مكثف كيميائي (متسعة)','ينعّم الفولتية ويثبتها. انتفاخ رأسه علامة عطل.',[x-13,y-13,26,26],(g,w)=>{cyl(g,w/2,.72,0x101012,0,0,0,.2,.4);box(g,.13,.7,.03,0xffffff,0,.01,w/2);mesh(g,new THREE.CircleGeometry(w/2,28),new THREE.MeshStandardMaterial({map:capFace,roughness:.6}),0,.727,0).rotation.x=-Math.PI/2}));
[[187,356],[340,350],[249,775]].forEach(([x,y],i)=>at('coil'+i,'ملف حثي','يعمل مع المكثفات على تنظيم فولتية التغذية.',[x-29,y-29,58,58],(g,w)=>{const t=mesh(g,new THREE.TorusGeometry(w*.32,w*.14,12,32),mats(0x3a3026),0,w*.16,0);t.rotation.x=Math.PI/2;for(let n=0;n<22;n++){const a=n/22*Math.PI*2,c=mesh(g,new THREE.TorusGeometry(w*.16,.035,6,16),mats(0xc0703a,.8,.3),Math.cos(a)*w*.32,w*.16,Math.sin(a)*w*.32);c.rotation.y=-a}}));
[[231,297,50,36],[309,285,48,44],[185,737,36,40]].forEach((r,i)=>at('mos'+i,'ترانزستور MOSFET','مفتاح إلكتروني ضمن دائرة منظم الفولتية.',r,(g,w,d)=>{box(g,w,.06,d,0xbfc3c6,0,0,0,.8,.3);box(g,w*.9,.28,d*.7,0x18191c,0,.06,d*.1)}));
function pins(id,name,info,r,base,pin){at(id,name,info,r,(g,w,d)=>{box(g,w,.22,d,base);const nx=Math.max(1,Math.round(w/.24)),nz=Math.max(1,Math.round(d/.24));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)box(g,.06,.42,.06,pin,(i+.5)*w/nx-w/2,.22,(j+.5)*d/nz-d/2,.7,.3)})}
[[152,48,190,22],[162,85,110,22],[198,224,160,22],[368,300,70,24],[980,578,26,88],[878,685,28,120],[922,685,28,42],[922,745,28,48]].forEach((r,i)=>pins('hdr'+i,'أطراف توصيل','دبابيس لربط أزرار ومصابيح ومنافذ صندوق الحاسوب.',r,0x17171a,0xd9b445));
[[156,219,26,44],[192,627,34,12],[290,746,42,38],[803,759,28,40],[966,764,28,16]].forEach((r,i)=>pins('jmp'+i,'جمبرات','تضبط إعدادات اللوحة مثل سرعة المعالج وفولتيته.',r,0x2456c9,0xd9b445));
[[155,192,22,28],[155,262,22,28],[339,748,34,24]].forEach((r,i)=>pins('fan'+i,'وصلة مروحة','تغذي مروحة التبريد بالكهرباء.',r,0xf1eee0,0xcfd2d4));
at('biosS','قاعدة شريحة BIOS','قاعدة تسمح بنزع شريحة BIOS واستبدالها.',[337,153,172,63],(g,w,d)=>box(g,w,.14,d,0x26262a));
at('batS','حامل بطارية CMOS','يثبت بطارية اللوحة.',[381,320,88,86],(g,w)=>cyl(g,w/2,.18,0x161618));
// القطع القابلة للفك بترتيب التركيب
function rem(id,name,info,how,off,px,py,y,build){const x=PX(px),z=PZ(py),g=part(id,name,info,x,z,build);Object.assign(g.userData,{how,off,x,y,z});g.position.y=y;order.push(id)}
function card(g,len,c){box(g,.18,3,len,c,0,.5);box(g,.2,.45,len*.6,0xd9b445,0,.1,0,.7,.3);box(g,.8,3.4,.15,0xbfc4c8,.2,.3,-len/2,.8,.3);for(let i=0;i<9;i++)box(g,.2,.5,.7,0x141416,.18,1.2+(i%3)*.75,-len/2+.9+i*(len-1.6)/9);g.rotation.y=-Math.PI/2}
function cable(g,len,c){box(g,.65,.55,len,0x222225);box(g,.08,3,len-.3,c,0,.55)}
rem('bios','شريحة BIOS','تخزن برنامج الإقلاع وفحص POST.','طابق حز الشريحة مع حز القاعدة واضغط بالتساوي.','ارفعها من الطرفين بأداة نزع الشرائح دون ثني الأرجل.',423,184,.14,g=>{const w=172*K,d=63*K;box(g,w,.4,d,0x17181a);topFace(g,'bios',w,d,.4)});
rem('bat','بطارية CMOS','تحفظ الوقت والتاريخ وإعدادات BIOS.','ضعها والوجه الموجب (+) إلى الأعلى حتى تسمع النقرة.','اضغط لسان الحامل فترتفع.',425,363,.18,g=>{cyl(g,.9,.28,0xc9ccce,0,0,0,.8,.3);mesh(g,new THREE.CircleGeometry(.9,32),photoMat('bat'),0,.287,0).rotation.x=-Math.PI/2});
rem('cpu','المعالج CPU','ينفذ التعليمات والعمليات الحسابية والمنطقية.','ارفع الذراع، طابق الزاوية المشطوفة، أنزله دون ضغط ثم اقفل الذراع.','ارفع الذراع ثم اسحب المعالج عمودياً.',292,517,.48,g=>{box(g,4.2,.26,4.2,0x4d4a50);topFace(g,'cpu',4.2,4.2,.26)});
rem('cooler','المشتت والمروحة','يسحب حرارة المعالج ويحتاج إلى معجون حراري.','ضع طبقة رقيقة من المعجون، ثبت المشابك، وأوصل سلك المروحة.','افصل سلك المروحة، حرر المشابك ثم ارفعه.',292,517,.86,g=>{box(g,4.8,.3,4.6,0x17171a,0,0,0,.5,.4);for(let i=0;i<11;i++)box(g,4.8,.09,4.6,0x1d1d21,0,.4+i*.14,0,.5,.4);box(g,4,1.6,4,0x0c0c0e,0,.3);box(g,4.3,.7,4.3,0x202023,0,1.9);topFace(g,'fan',4.3,4.3,2.6);box(g,.35,.25,1,0xc4c9cc,0,1.9,-2.6,.8,.3)});
rem('ram','ذاكرة SDRAM','ذاكرة مؤقتة تفقد محتواها عند انقطاع الكهرباء.','افتح المشبكين، طابق الحزين، واضغط من الطرفين حتى ينغلقا.','اضغط المشبكين إلى الخارج فترتفع.',531,660,.6,g=>{box(g,13.4,3.4,.14,0x1d5c33);const m=photoMat('ram');for(const k of[1,-1]){const f=mesh(g,new THREE.PlaneGeometry(13.4,3.46),m.clone(),0,1.7,k*.076);f.rotation.y=k>0?0:Math.PI}});
rem('ideC','كيبل IDE','يربط القرص الصلب باللوحة.','اجعل الخط الأحمر عند الطرف رقم 1.','اسحب من الموصل لا من الشريط.',849,538,.7,g=>{cable(g,4.9,0xb8bcc2);box(g,.1,3,.15,0xd33333,0,.55,-2.2)});
rem('fddC','كيبل القرص المرن','يربط مشغل الأقراص المرنة.','اجعل الخط الأحمر عند الطرف رقم 1.','اسحب من الموصل لا من الشريط.',938,552,.7,g=>cable(g,4.2,0x9aa0a8));
rem('vga','كارت الشاشة AGP','يعالج الصورة ويرسلها إلى الشاشة.','اضغطه عمودياً في شق AGP ثم ثبت البرغي.','فك البرغي ثم اسحبه عمودياً.',623,401,.5,g=>card(g,7,0x1d6b4f));
rem('nic','كارت الشبكة PCI','يربط الحاسوب بالشبكة.','اضغطه في شق PCI ثم ثبت البرغي.','فك البرغي ثم اسحبه من طرفيه.',699,257,.5,g=>card(g,7.8,0x1f5f8b));
rem('snd','كارت الصوت ISA','لإدخال وإخراج الصوت.','اضغطه بالتساوي في شق ISA ثم ثبت البرغي.','فك البرغي وأخرجه بهز خفيف.',654,52,.55,g=>card(g,12.5,0x7a3d52));
// ===== المنافذ الخلفية: مجسمات حقيقية مطابقة لصور اللوحة المرجعية =====
// u على امتداد حافة اللوحة، y الارتفاع، x للخارج من الحافة
const METAL=0xd6d7d3,METAL2=0x9b9da0,HOLE=0x040405,GOLD=0xe0ad45;
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
// محيط استوديو بسيط (سقف فاتح ونوافذ ضوء) تنعكس عليه القطع المعدنية
const ENV=canvasTex(512,256,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);[[0,'#ffffff'],[.3,'#e4e8ee'],[.5,'#b8b6b0'],[.58,'#7d766a'],[1,'#b5a98e']].forEach(([o,c])=>g.addColorStop(o,c));k.fillStyle=g;k.fillRect(0,0,w,h);
for(const[x,y,a,b]of[[20,40,70,60],[170,25,40,90],[300,50,110,35],[450,30,30,80]]){k.fillStyle='#fff';k.fillRect(x,y,a,b)}for(const x of[120,260,400]){k.fillStyle='#2b2b2e';k.fillRect(x,60,24,80)}});
ENV.mapping=THREE.EquirectangularReflectionMapping;ENV.encoding=THREE.sRGBEncoding;
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const GRIME=canvasTex(256,256,(k,w,h)=>{k.fillStyle='#f2f2f0';k.fillRect(0,0,w,h);for(let i=0;i<120;i++){k.fillStyle=`rgba(${90+rnd()*40},${75+rnd()*30},55,${.02+rnd()*.05})`;k.beginPath();k.arc(rnd()*w,rnd()*h,1+rnd()*rnd()*22,0,7);k.fill()}
for(let i=0;i<420;i++){k.fillStyle=rnd()<.5?'rgba(255,255,255,.35)':'rgba(60,60,60,.10)';k.fillRect(rnd()*w,rnd()*h,6+rnd()*30,1)}});
GRIME.wrapS=GRIME.wrapT=THREE.RepeatWrapping;GRIME.encoding=THREE.sRGBEncoding;
const lin=c=>new THREE.Color(c).convertSRGBToLinear(),cache={};
// معدن أو بلاستيك حسب اللون
function pmat(color){const metal=[METAL,METAL2,GOLD].includes(color),key=color;if(cache[key])return cache[key];
return cache[key]=color===HOLE?new THREE.MeshBasicMaterial({color:lin(color)}):new THREE.MeshStandardMaterial({color:lin(color),map:metal&&color!==GOLD?GRIME:null,metalness:metal?.92:0,roughness:color===GOLD?.22:metal?.34:.42,envMap:ENV,envMapIntensity:metal?1.3:.35})}
function pbox(g,w,h,d,color,x=0,y=0,z=0){return mesh(g,new THREE.BoxGeometry(w,h,d),pmat(color).clone(),x,y+h/2,z)}
// حواف مشطوفة صغيرة حتى تلتقط الضوء
function rbox(g,w,h,d,color,x=0,y=0,z=0,r=.05){const o=slab(g,rrect(d-2*r,h-2*r,r,0,0),w-2*r,color,x-w/2+r,r);o.position.y=y+h/2;o.position.z=z;return o}
function rrect(w,h,r,u=0,v=0,P=THREE.Shape){const s=new P(),a=u-w/2,b=v-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);return s}
function circ(r,u=0,v=0,P=THREE.Path){const s=new P();s.absarc(u,v,r,0,Math.PI*2,false);return s}
// شكل حرف D: الضلع العلوي (جهة البعد عن اللوحة) أعرض
function dshape(w,h,v,P=THREE.Shape){const s=new P(),t=w/2,b=w/2-h*.2,r=h*.2,y0=v-h/2,y1=v+h/2;s.moveTo(-t+r,y1);s.lineTo(t-r,y1);s.quadraticCurveTo(t,y1,t-r*.25,y1-r);s.lineTo(b,y0+r*.7);s.quadraticCurveTo(b-r*.15,y0,b-r,y0);s.lineTo(-b+r,y0);s.quadraticCurveTo(-b+r*.15,y0,-b,y0+r*.7);s.lineTo(-t+r*.25,y1-r);s.quadraticCurveTo(-t,y1,-t+r,y1);return s}
// لوح بسمك معين، وجهه باتجاه +x ويبدأ من x
function slab(g,shape,depth,color,x,bevel=.012){const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:0,bevelSegments:2,curveSegments:24});
const o=mesh(g,geo,pmat(color).clone(),x,0,0);o.rotation.y=Math.PI/2;return o}
function rod(g,r,len,color,x,y,z,seg=14){const o=mesh(g,new THREE.CylinderGeometry(r,r,len,seg),pmat(color).clone(),x,y,z);o.rotation.z=Math.PI/2;return o}
function torus(g,r,t,color,x,y,z){const o=mesh(g,new THREE.TorusGeometry(r,t,8,32),pmat(color).clone(),x,y,z);o.rotation.y=Math.PI/2;return o}
function jackScrew(g,x,y,z){rod(g,.205,.04,METAL2,x,y,z,28);
const hex=new THREE.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3+.25;hex[i?'lineTo':'moveTo'](.18*Math.cos(a),.18*Math.sin(a))}hex.holes.push(circ(.095));
const o=slab(g,hex,.22,METAL,x+.03,.018);o.position.y=y;o.position.z=z;rod(g,.1,.02,HOLE,x+.04,y,z);
torus(g,.108,.016,METAL,x+.27,y,z);for(const[i,r]of[.085,.068].entries())torus(g,r,.008,METAL2,x+.2-i*.07,y,z)}
// غلاف D: صفيحة معدنية، إطار بارز، ثم العازل البلاستيكي بأطرافه أو فتحاته
function dPort(g,{w,h,y,z,color,rows,dw,dh,male}){const q=new THREE.Group();q.position.z=z;g.add(q);
const plate=rrect(w,h,.07,0,y);plate.holes.push(dshape(dw+.14,dh+.14,y,THREE.Path));slab(q,plate,.07,METAL,.3,.018);
const rim=dshape(dw+.14,dh+.14,y);rim.holes.push(dshape(dw,dh,y,THREE.Path));slab(q,rim,.28,METAL,.36,.016);
const face=male?.34:.54,ins=dshape(dw,dh,y),at=[];
rows.forEach((n,r)=>{const step=(dw-.34)/(rows[0]-1);for(let i=0;i<n;i++)at.push([(i-(n-1)/2)*step,y+(r?-1:1)*dh*.17])});
if(!male)at.forEach(([u,v])=>ins.holes.push(circ(.045,u,v)));
slab(q,ins,.06,color,face,0);slab(q,dshape(dw,dh,y),.02,male?color:HOLE,face-(male?.04:.08),0);
if(male){for(const v of[-1,1])pbox(q,.04,.05,dw*.34,color,face+.07,y+v*dh*.36-.025,0)}else at.forEach(([u,v])=>torus(q,.052,.009,color,face+.066,v,-u));
if(male)at.forEach(([u,v])=>{rod(q,.052,.02,HOLE,face+.065,v,-u);rod(q,.03,.24,GOLD,face+.16,v,-u);mesh(q,new THREE.SphereGeometry(.031,10,10),pmat(GOLD).clone(),face+.28,v,-u)});
for(const s of[-1,1])jackScrew(q,.38,y,s*(w/2-.22))}
function io(id,name,info,z,build){part(id,name,info,PX(1006),z,build)}

io('usb','منافذ USB','منفذان فوق بعض. ناقل توالي يدعم التوصيل أثناء التشغيل ويغذي الأجهزة بالطاقة.',6.75,g=>{
const face=rrect(1.18,1.26,.04,0,.66),slots=[.37,.95];slots.forEach(v=>face.holes.push(rrect(.98,.4,.02,0,v,THREE.Path)));slab(g,face,.52,METAL,-.06);
rbox(g,.86,1.26,1.18,METAL,-.49,.03,0,.035);
for(const v of slots){pbox(g,.02,.4,.98,HOLE,-.04,v-.2,0);pbox(g,.48,.14,.82,0x17181b,.19,v-.01,0);for(let i=0;i<4;i++){pbox(g,.42,.016,.075,GOLD,.2,v-.026,(i-1.5)*.18)}
// إطار الفتحة البارز ونوابض التثبيت
const lip=rrect(1.08,.5,.04,0,v);lip.holes.push(rrect(.98,.4,.02,0,v,THREE.Path));slab(g,lip,.025,METAL,.475,.008);
for(const u of[-1,1]){pbox(g,.3,.035,.17,METAL2,.28,v+.158,u*.24);pbox(g,.2,.035,.14,METAL2,.28,v-.19,u*.24)}}
for(const u of[-1,1]){pbox(g,.05,.16,.24,METAL,.5,1.28,u*.3).rotation.z=-.5;pbox(g,.34,.006,.2,HOLE,-.28,1.288,u*.28);pbox(g,.3,.012,.08,METAL,-.25,1.292,u*.28);pbox(g,.012,.9,.03,METAL2,-.34,.22,u*.592);pbox(g,.1,.3,.06,METAL,-.6,-.02,u*.6)}
const txt=canvasTex(256,64,k=>{k.fillStyle='#3a3a3c';k.font='bold 40px monospace';k.fillText('P221  A3',20,46)});const m=mesh(g,new THREE.PlaneGeometry(.5,.125),new THREE.MeshBasicMaterial({map:txt,transparent:true,depthWrite:false}),-.72,1.296,0);m.rotation.set(-Math.PI/2,0,Math.PI/2)});

io('ps2','منفذا PS/2','الأخضر للماوس والبنفسجي للوحة المفاتيح، وهما فوق بعض. يوصلان والحاسوب مطفأ.',8.08,g=>{
const face=rrect(1.18,2.3,.04,0,1.17),jacks=[[.62,0x5a4d9c],[1.72,0x12a386]];jacks.forEach(([v])=>face.holes.push(circ(.41,0,v)));slab(g,face,.4,METAL,.06,.018);
rbox(g,1.28,2.3,1.18,METAL,-.58,.02,0,.04);
for(const[v,color]of jacks){rod(g,.41,.02,HOLE,.07,v,0,32);torus(g,.415,.028,METAL,.475,v,0);torus(g,.36,.014,METAL2,.4,v,0);
const ins=circ(.31,0,v,THREE.Shape);for(const[u,d]of[[-.2,.04],[.2,.04],[-.17,-.13],[.17,-.13],[-.07,-.22],[.07,-.22]])ins.holes.push(circ(.045,u,v+d));
ins.holes.push(rrect(.14,.18,.02,0,v+.13,THREE.Path));slab(g,ins,.24,color,.16,.012);
// أخاديد حافة العازل، وتماسات معدنية داخل الفتحات
for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.39;rod(g,.028,.03,HOLE,.405,v+.3*Math.sin(a),.3*Math.cos(a))}
for(const[u,d]of[[-.2,.04],[.2,.04],[-.17,-.13],[.17,-.13],[-.07,-.22],[.07,-.22]])rod(g,.018,.08,GOLD,.17,v+d,-u);rod(g,.02,.02,HOLE,.415,v,0)}
// خطوط الكبس على الغلاف
for(const x of[-.22,-.72]){pbox(g,.035,.018,.9,METAL,x,2.318,0);pbox(g,.012,.012,.9,METAL2,x-.04,2.318,0)}
for(const u of[-1,1]){pbox(g,.012,1.7,.01,METAL2,-.35,.3,u*.592);pbox(g,.14,.28,.07,METAL,-.9,-.02,u*.6)}});

// منفذا التوالي قرب اللوحة، ومنفذ التوازي فوقهما
io('com1','منفذا التوالي COM1 و COM2 (9 أطراف)','منفذان ذكر ينقلان البيانات بتاً بعد بت، ويستخدمان للمودم والأجهزة القديمة.',3.1,g=>{
for(const z of[1.55,-1.55]){dPort(g,{w:2.56,h:1.04,y:.57,z,color:0x0b3438,rows:[5,4],dw:1.5,dh:.7,male:true});
rbox(g,.82,.98,1.9,0x0d5256,-.11,.06,z,.03);rbox(g,.72,.09,1.94,METAL,-.04,1.02,z,.02);for(const u of[-1,1]){rbox(g,.5,.8,.08,METAL,-.02,.1,z+u*.99,.015);rod(g,.06,.04,METAL2,.24,.2,z+u*.99)}}});

io('lpt','منفذ التوازي LPT (25 طرف)','منفذ أنثى ينقل 8 بتات معاً، ويستخدم للطابعات القديمة.',3.1,g=>{
const Y=2.18,C=0xb01f8e;dPort(g,{w:4.5,h:1.12,y:Y,z:0,color:C,rows:[13,12],dw:3.42,dh:.66,male:false});
rbox(g,.16,1.12,4.5,C,.22,Y-.56,0,.025);rbox(g,.9,.92,3.7,C,-.29,Y-.46,0,.06);rbox(g,.16,1.04,3.86,C,.08,Y-.52,0,.025);
// كتابة AMP المنقوشة على الغطاء، وأسنان الحافة الخلفية
const amp=canvasTex(512,128,k=>{k.font='bold 96px Arial';k.textAlign='center';k.fillStyle='rgba(60,0,45,.55)';k.fillText('AMP',259,100);k.fillStyle='rgba(255,190,235,.6)';k.fillText('AMP',255,96)});
const m=mesh(g,new THREE.PlaneGeometry(1.6,.4),new THREE.MeshBasicMaterial({map:amp,transparent:true,depthWrite:false}),-.28,Y+.466,0);m.rotation.set(-Math.PI/2,0,Math.PI/2);
for(let i=0;i<14;i++)rbox(g,.12,.1,.13,C,-.78,Y+.34,(i-6.5)*.25,.012);
// دبابيس دائرية في صفين تنزل إلى اللوحة، ومشطها البلاستيكي
for(let i=0;i<25;i++){const x=i%2?-.66:-.5,z=(i-12)*.135;mesh(g,new THREE.CylinderGeometry(.022,.022,Y-.4,8),pmat(METAL).clone(),x,(Y-.4)/2,z);pbox(g,.3,.04,.04,METAL,x+.12,Y-.43,z)}
rbox(g,.4,.34,3.6,C,-.57,.02,0,.03);for(let i=0;i<26;i++)pbox(g,.03,.14,.05,C,-.79,.36,(i-12.5)*.135);
// الأكتاف الجانبية والشرائح المعدنية بثقوب البرشام
for(const u of[-1,1]){rbox(g,.34,Y-.3,.16,C,.04,0,u*1.86,.03);rbox(g,.1,.86,.46,METAL,-.25,Y-.6,u*2.05,.015);for(const v of[Y-.4,Y+.08]){rod(g,.085,.04,METAL2,-.31,v,u*2.05);rod(g,.04,.045,HOLE,-.315,v,u*2.05)}}});

rem('pw','كيبل القدرة ATX','ينقل الكهرباء إلى اللوحة. يوصل آخراً ويفصل أولاً.','طابق لسان القفل واضغط حتى ينقفل.','اضغط لسان القفل ثم اسحب.',525,766,.75,g=>{box(g,4.1,.7,.95,0xe8e4d4);[0xd33333,0xf2c318,0x222222,0xe8761d,0x222222,0xd33333,0xf2c318,0x222222].forEach((c,i)=>box(g,.16,2.6,.16,c,i*.48-1.7,.7))});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
Object.values(parts).forEach(g=>g.traverse(m=>{if(m.isMesh){m.castShadow=m.geometry.type!=='PlaneGeometry';m.receiveShadow=true}}));
// بدل الأرضية والمربعات: هالة ناعمة تنسجم مع الخلفية الداكنة
S.remove(benchGrid);
{const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d'),g=k.createRadialGradient(256,256,40,256,256,256);
g.addColorStop(0,'rgba(96,130,190,.22)');g.addColorStop(.55,'rgba(80,110,165,.10)');g.addColorStop(1,'rgba(80,110,165,0)');k.fillStyle=g;k.fillRect(0,0,512,512);
workSurface.geometry=new THREE.PlaneGeometry(38,36);workSurface.material=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false})}
