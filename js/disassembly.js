window.MBDisassembly = {
  remove(id){
    const core=window.MBLab;
    if(!core||!core.parts[id])return;
    if(document.getElementById('strict').checked&&id!==core.next()){
      core.say('لا يمكن فكها الآن. فك أولاً: '+core.name(core.next()),true);
      return;
    }
    const group=core.parts[id];
    if(id==='ram'){
      const slotId=group.userData.installedSlot||'dimm0';
      const slot=core.parts[slotId],number=Number(slotId.slice(-1))+1;
      if(!slot?.userData?.latchesOpen){
        core.say('افتح قفل شق DIMM '+number+' أولاً لفك شريحة RAM.',true);
        core.hint(slotId);
        return;
      }
      group.userData.installedSlot=null;
    }
    core.on.delete(id);
    core.anim[id]={x:14,z:-10,y:group.userData.y+7,hide:true};
    core.say('تم رفع '+core.name(id)+' وإرساله إلى مخزن القطع');
    core.render();
    core.finished();
  }
};
