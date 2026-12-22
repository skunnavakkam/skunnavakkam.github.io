// The garden breaker feeds the grounds and the ground floor at Bayes.
// A fixture can share a source model with another lamp on a different line.
// Isolate its glass before the campus meshes get folded into static batches.
export function gardenCircuit() {
  const fixtures = new Map();

  function lamp(original, unlit = 0xa3a9aa) {
    let socket = fixtures.get(original);
    if (!socket) {
      const material = original.clone();
      material.userData.live = true;
      socket = { material, unlit };
      fixtures.set(original, socket);
    }
    return socket.material;
  }

  function fixture(group) {
    function connect(m) {
      return m.emissive?.getHex() ? lamp(m) : m;
    }
    group.traverse((o) => {
      if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(connect) : connect(o.material);
    });
    return group;
  }

  function switchPower(on) {
    for (const [original, { material, unlit }] of fixtures) {
      if (on) material.color.copy(original.color);
      else material.color.setHex(unlit);
      material.emissiveIntensity = on ? original.emissiveIntensity : 0;
    }
  }

  return { lamp, fixture, switchPower };
}
