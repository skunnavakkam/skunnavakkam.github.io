// A detached floor borrows the campus camera, paw physics and journal. Only
// the active floor participates in collisions, navigation or illumination.
let floor = null;

export function annexFloor() {
  return floor;
}

export function setAnnexFloor(next) {
  floor = next;
}
