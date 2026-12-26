window.MPBoardLoader={
  async init(scene,THREE,parts){
    try{
      const data=window.MPData;
      this.addMissingDetails(scene,THREE,parts,data.components);
    }catch(error){
      console.error('تعذر توزيع قطع mp.json',error);
    }
  },
  addMissingDetails(scene,THREE,parts,components){
    const represented=new Set([
      'cpu_socket','dimm_slot','isa_slot','pci_slot','agp_slot','bga_ic','qfp_ic',
      'dip_ic','ide_header','fdd_header','atx_20pin','at_12pin','din5_port','coin_battery',
      'tqfp_ic','soic_ic'
    ]);
    components.forEach(item=>{
      if(represented.has(item.type)||!item.normalized_pcb)return;
      const p=item.normalized_pcb;
      const m=item.physical_mm;
      const x=m?m.x_mm/244*20.6:(p.cx-.5)*20.6;
      const z=m?m.z_mm/220*17:(p.cz-.5)*17;
      const w=m?Math.max(.12,m.width_mm/244*20.6):Math.max(.12,p.width*20.6);
      const d=m?Math.max(.12,m.depth_mm/220*17):Math.max(.12,p.depth*17);
      const group=new THREE.Group();
      group.position.set(x,.09,z);
      group.userData={id:item.id,name:item.name_ar,info:item.description_ar};
      parts[item.id]=group;

      if(item.type.includes('cap')){
        this.makeCapacitor(THREE,group,item.visual?.color_hex||'#1d3f8f');
      }else if(item.type.includes('coil')){
        this.makeCoil(THREE,group,item.visual?.color_hex||'#8b5a28');
      }else if(item.type==='mosfet'){
        this.makeBox(THREE,group,w,d,.26,'#202a32');
      }else if(item.type.includes('pin_header')||item.type.includes('jumper')||item.type==='white_3pin_header'){
        this.makeHeader(THREE,group,w,d,item.type);
      }else if(item.type==='crystal_oscillator'){
        this.makeBox(THREE,group,w,d,.18,'#aeb4b6');
      }else if(item.type==='mounting_hole'){
        this.makeMountingHole(THREE,group);
      }else{
        this.makeBox(THREE,group,w,d,.12,item.visual?.color_hex||'#d4af37');
      }
      scene.add(group);
    });
  },
  makeBox(THREE,group,w,d,h,color){
    const mesh=new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d),
      new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.12})
    );
    mesh.position.y=h/2;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    group.add(mesh);
  },
  makeCapacitor(THREE,group,color){
    const shell=new THREE.Mesh(
      new THREE.CylinderGeometry(.25,.25,.62,24),
      new THREE.MeshStandardMaterial({color:'#162E63',roughness:.32,metalness:.18})
    );
    shell.position.y=.31;
    shell.castShadow=true;
    group.add(shell);
    const top=new THREE.Mesh(
      new THREE.CylinderGeometry(.205,.205,.018,24),
      new THREE.MeshStandardMaterial({color:'#c5c8c7',roughness:.2,metalness:.9})
    );
    top.position.y=.63;
    top.castShadow=true;
    group.add(top);
    for(const x of [-.08,.08]){const vent=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,.17),new THREE.MeshStandardMaterial({color:'#4a4f50',roughness:.25,metalness:.75}));vent.position.set(x,.641,0);vent.rotation.y=Math.PI/4;group.add(vent)}
  },
  makeCoil(THREE,group,color){
    const core=new THREE.Mesh(
      new THREE.CylinderGeometry(.28,.28,.36,20),
      new THREE.MeshStandardMaterial({color:'#3b3024',roughness:.5,metalness:.25})
    );
    core.position.y=.18;
    group.add(core);
    for(let i=0;i<8;i++){
      const turn=new THREE.Mesh(
        new THREE.TorusGeometry(.34,.018,8,32),
        new THREE.MeshStandardMaterial({color:'#B8622E',roughness:.25,metalness:.85})
      );
      turn.rotation.x=Math.PI/2;
      turn.position.y=.06+i*.055;
      group.add(turn);
    }
  },
  makeHeader(THREE,group,w,d,type){
    const cols=Math.max(2,Math.min(8,Math.round(w/.28)));
    const rows=type==='white_3pin_header'?3:2;
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const pin=new THREE.Mesh(
          new THREE.CylinderGeometry(.055,.055,.32,8),
          new THREE.MeshStandardMaterial({color:type.includes('blue')?'#2456c9':'#d4af37',roughness:.4,metalness:.5})
        );
        pin.position.set((c-(cols-1)/2)*.28,.16,(r-(rows-1)/2)*.28);
        pin.castShadow=true;
        group.add(pin);
      }
    }
  },
  makeMountingHole(THREE,group){
    const ring=new THREE.Mesh(
      new THREE.TorusGeometry(.34,.08,8,24),
      new THREE.MeshStandardMaterial({color:'#d0c78d',metalness:.55,roughness:.35})
    );
    ring.rotation.x=Math.PI/2;
    ring.position.y=.02;
    group.add(ring);
  }
};
