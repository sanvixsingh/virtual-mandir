// Maps a diya's slot number to a spot in the courtyard between the steps and the gate.
// x runs 62..94 (east of the steps), z fills ±10..±30 on both sides of the path.
const XS = Array.from({ length: 17 }, (_, i) => 62 + i * 2);
const ZS = Array.from({ length: 11 }, (_, i) => 10 + i * 2).flatMap((z) => [-z, z]);
export const SLOT_COUNT = XS.length * ZS.length;

export function slotToPosition(slot) {
  const i = slot % SLOT_COUNT;
  return { x: XS[i % XS.length], z: ZS[Math.floor(i / XS.length)] };
}
