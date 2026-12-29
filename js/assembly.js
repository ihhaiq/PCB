window.MBAssembly = {
  slots: {
    bios: ['bios', 'biosS'],
    bat: ['bat', 'batS'],
    cpu: ['cpu', 'socket', 'cooler'],
    cooler: ['cooler', 'socket', 'cpu'],
    ram: ['ram', 'dimm0', 'dimm1', 'dimm2'],
    ideC: ['ideC', 'ide1', 'ide2'],
    fddC: ['fddC', 'fddS'],
    vga: ['vga', 'agp'],
    nic: ['nic', 'pci0', 'pci1', 'pci2'],
    snd: ['snd', 'isa0', 'isa1'],
    pw: ['pw', 'atx']
  },

  install(id) {
    const core = window.MBLab;
    if (!core || !core.parts[id]) return;

    const group = core.parts[id];

    core.on.add(id);
    group.visible = true;

    group.position.set(
      group.userData.x,
      group.userData.y + 5,
      group.userData.z
    );

    core.anim[id] = group.userData.y;

    // إغلاق أقفال DIMM بعد تركيب RAM
    if (id === 'ram' && core.parts.dimm0?.userData) {
      core.parts.dimm0.userData.latchesOpen = false;
    }

    core.ghost.visible = false;
    core.say('تم تركيب ' + core.name(id));
    core.render();
    core.finished();
  },

  drop(id, event) {
    const core = window.MBLab;
    if (!core) return;

    const rect = core.cast(event);

    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      core.say(
        LabTexts.wrongPlace + ' ' +
        LabTexts.trayAssembly + '.'
      );
      return;
    }

    if (
      document.getElementById('strict').checked &&
      id !== core.next()
    ) {
      core.say(
        LabTexts.wrongOrder +
        ' الخطوة الحالية: ' +
        core.name(core.next()),
        true
      );
      return;
    }

    const targets = this.slots[id] || [id];
    const at = core.hit(event);

    const ray = core.ray.ray;

    const correctPosition =
      ray.intersectsBox(
        core.target(id).expandByScalar(1.0)
      ) ||
      targets.includes(at) ||
      targets.some(slot =>
        core.parts[slot] &&
        ray.intersectsBox(
          core.target(slot).expandByScalar(0.7)
        )
      );

    if (!correctPosition) {
      core.say(
        LabTexts.wrongPlace +
        (at && at !== 'pcb'
          ? ' وضعتها على ' + core.name(at) + '. '
          : '') +
        ' مكان ' + core.name(id) +
        ' الصحيح هو المضاء.',
        true
      );

      core.hint(id);
      return;
    }

    // لا يسمح بتركيب RAM قبل فتح المشبكين
    if (
      id === 'ram' &&
      !core.parts.dimm0?.userData?.latchesOpen
    ) {
      core.say(
        'لا يمكن تركيب شريحة RAM قبل فتح مشبكي شق DIMM. اضغط على شق الذاكرة لفتح القفل أولاً.',
        true
      );

      core.hint('dimm0');
      return;
    }

    this.install(id);
  }
};
