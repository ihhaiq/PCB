window.MBDisassembly = {
  remove(id){
    const core=window.MBLab;
    if(!core||!core.parts[id])return;
    if(document.getElementById('strict').checked&&id!==core.next()){
      core.say('لا يمكن فكها الآن. فك أولاً: '+core.name(core.next()),true);
      return;
    }
    if(id==='ram'&&!core.parts.dimm0?.userData?.latchesOpen){
      core.say('افتح أقفال شق الذاكرة أولاً بالضغط على المشبكين الأبيضين.',true);
      core.hint('dimm0');
      return;
    }
    const group=core.parts[id];
    core.on.delete(id);
    core.anim[id]={x:14,z:-10,y:group.userData.y+7,hide:true};
    core.say('تم رفع '+core.name(id)+' وإرساله إلى مخزن القطع');
    core.render();
    core.finished();
  }
};
