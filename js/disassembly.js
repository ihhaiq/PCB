window.MBDisassembly = {
  remove(id) {
    const core = window.MBLab;

    if (!core || !core.parts[id]) return;

    // التحقق من ترتيب الفك
    if (
      document.getElementById('strict').checked &&
      id !== core.next()
    ) {
      core.say(
        'لا يمكن فكها الآن. فك أولاً: ' +
        core.name(core.next()),
        true
      );
      return;
    }

    // يجب فتح أقفال DIMM قبل فك RAM
    if (
      id === 'ram' &&
      !core.parts.dimm0?.userData?.latchesOpen
    ) {
      core.say(
        'افتح مشبكي شق DIMM أولاً بالضغط على الشق قبل فك شريحة RAM.',
        true
      );

      core.hint('dimm0');
      return;
    }

    const group = core.parts[id];

    core.on.delete(id);

    core.anim[id] = {
      x: 14,
      z: -10,
      y: group.userData.y + 7,
      hide: true
    };

    core.say(
      'تم رفع ' + core.name(id) +
      ' وإرساله إلى مخزن القطع'
    );

    core.render();
    core.finished();
  }
};
