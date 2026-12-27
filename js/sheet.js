// الشريط السفلي: ثلاثة ارتفاعات، عداد التقدم، أيقونات، ودمج الكتالوج مع المعلومات
const aside=document.querySelector('aside'),bar=document.createElement('div'),scroll=document.createElement('div');
bar.id='grip';bar.innerHTML='<i></i><div id="count"><span></span><b><u></u></b></div>';scroll.id='scroll';
['info','parts','catalog','list'].forEach(k=>scroll.append($(k)));aside.prepend(bar,scroll);
document.querySelector('#tabs [data-t="catalog"]').remove();
const H=['min','half','full'],setSheet=s=>document.body.dataset.sheet=s;setSheet('half');
let y0=null;bar.onpointerdown=e=>{y0=e.clientY;bar.setPointerCapture(e.pointerId)};
bar.onpointerup=e=>{if(y0===null)return;const d=e.clientY-y0,i=H.indexOf(document.body.dataset.sheet);y0=null;
setSheet(Math.abs(d)<10?(i===1?'min':'half'):H[Math.max(0,Math.min(2,i+(d<0?1:-1)))])};
const tab0=tab;tab=function(t){if(t==='catalog')t='info';tab0(t);$('catalog').hidden=t!=='info';scroll.scrollTop=0};
document.querySelectorAll('#tabs button').forEach(b=>{b.onclick=()=>{tab(b.dataset.t);if(document.body.dataset.sheet==='min')setSheet('half')}});
const render0=render;render=function(){render0();const n=order.length,done=mode==='a'?MBLab.on.size:n-MBLab.on.size,c=$('count');
c.hidden=mode==='e';$('progress').hidden=true;c.querySelector('span').textContent=`${done} من ${n}`;c.querySelector('u').style.width=done/n*100+'%';
if(mode==='a')for(const id of order)if(MBLab.on.has(id)){const b=document.createElement('button');b.className='card done';b.innerHTML=`<img alt="" src="${thumb[id]}">${parts[id].userData.name}`;b.onclick=()=>{show(id);tab('info')};$('tray').append(b)}};
MBLab.render=render;render();tab(mode==='e'?'info':'parts');
