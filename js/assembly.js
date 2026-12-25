window.MBAssembly = {
  install(id){
    const core=window.MBLab;
    if(!core||!core.parts[id])return;
    const group=core.parts[id];
    core.on.add(id);
    group.visible=true;
    group.position.y=group.userData.y+5;
    core.anim[id]=group.userData.y;
    core.ghost.visible=false;
    core.say('تم تركيب '+core.name(id));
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
    if(core.ray.intersectsBox(core.target(id).expandByScalar(.7))){
      this.install(id);
      return;
    }
    const at=core.hit(event);
    core.say(LabTexts.wrongPlace+(at&&at!=='pcb'?' وضعتها على '+core.name(at)+'. ':'')+' مكان '+core.name(id)+' الصحيح هو المضاء.',true);
    core.hint(id);
  }
};
