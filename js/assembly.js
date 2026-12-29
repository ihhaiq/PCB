window.MBAssembly = {
  slots:{
    bios:['bios','biosS'],
    bat:['bat','batS'],
    cpu:['cpu','socket','cooler'],
    cooler:['cooler','socket','cpu'],
    ram:['ram','dimm0','dimm1','dimm2'],
    ideC:['ideC','ide1','ide2'],
    fddC:['fddC','fddS'],
    vga:['vga','agp'],
    nic:['nic','pci0','pci1','pci2'],
    snd:['snd','isa0','isa1'],
    pw:['pw','atx']
  },
  install(id, slotId=null){
    const core=window.MBLab;
    if(!core||!core.parts[id])return;
    const group=core.parts[id];
    const selected=id==='ram'?core.parts[slotId]:null;
    if(id==='ram'){
      if(!selected||!/^dimm[0-2]$/.test(slotId))return;
      if(!selected.userData?.latchesOpen){
        core.say('افتح قفل شق DIMM '+(Number(slotId.slice(-1))+1)+' أولاً قبل تركيب شريحة RAM.',true);
        core.hint(slotId);
        return;
      }
    }
    if(core.on.has(id))return;
    core.on.add(id);
    group.visible=true;
    group.position.set(group.userData.x,group.userData.y+5,group.userData.z);
    if(id==='ram'){
      group.userData.installedSlot=slotId;
      group.position.x=selected.position.x;
      core.anim[id]={x:selected.position.x,y:group.userData.y,z:selected.position.z,hide:false};
    }else core.anim[id]=group.userData.y;
    core.ghost.visible=false;
    core.say('تم تركيب '+core.name(id)+(id==='ram'?' في شق DIMM '+(Number(slotId.slice(-1))+1):''));
    core.render();
    core.finished();
  },
  drop(id,event){
    const core=window.MBLab;
    if(!core)return;
    const rect=core.cast(event);
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom){
      core.say(LabTexts.wrongPlace+' '+LabTexts.trayAssembly+'.');
      return;
    }
    if(document.getElementById('strict').checked&&id!==core.next()){
      core.say(LabTexts.wrongOrder+' الخطوة الحالية: '+core.name(core.next()),true);
      return;
    }
    // RAM تُركّب في الشق الذي اختاره المستخدم، بشرط أن يكون قفله مفتوحاً.
    if(id==='ram'){
      const slotId=core.dimmSlotAt(event);
      if(!slotId){core.say('ضع شريحة RAM فوق أحد شقوق DIMM الثلاثة.',true);return;}
      const slot=core.parts[slotId],number=Number(slotId.slice(-1))+1;
      if(!slot?.userData?.latchesOpen){
        core.say('افتح قفل شق DIMM '+number+' أولاً قبل تركيب شريحة RAM.',true);
        core.hint(slotId);
        return;
      }
      this.install(id,slotId);
      return;
    }
    const targets=this.slots[id]||[id];
    const at=core.hit(event);
    // افحص إسقاط القطعة على موضعها الحقيقي، وليس موضعها الحالي في صينية القطع.
    const onOwnTarget=core.targetHit(id,event,1.0);
    const onSlot=targets.some(s=>core.parts[s]&&core.targetHit(s,event,.7));
    if(onOwnTarget||targets.includes(at)||onSlot){
      this.install(id);
      return;
    }
    core.say(LabTexts.wrongPlace+(at&&at!=='pcb'?' وضعتها على '+core.name(at)+'. ':'')+' مكان '+core.name(id)+' الصحيح هو المضاء.',true);
    core.hint(id);
  }
};
