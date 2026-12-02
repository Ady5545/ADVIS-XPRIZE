export type CadVector3 = [number, number, number];

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));

/**
 * Compute a stable viewer-space offset for one imported component.
 * Source-defined component centres move radially away from the assembly centre.
 * Components centred on the assembly origin receive a deterministic spherical
 * fallback direction so they can still be inspected separately.
 */
export function resolveCadExplosionOffset(
  componentCenter: CadVector3,
  assemblyCenter: CadVector3,
  spread: number,
  index: number,
  componentCount: number,
  factor: number,
): CadVector3 {
  const progress = clamp(factor, 0, 1);
  if (componentCount <= 1 || progress <= 0) return [0, 0, 0];

  let x = componentCenter[0] - assemblyCenter[0];
  let y = componentCenter[1] - assemblyCenter[1];
  let z = componentCenter[2] - assemblyCenter[2];
  let length = Math.hypot(x, y, z);

  if (!Number.isFinite(length) || length < 1e-9) {
    const safeIndex = Math.max(0, Math.min(componentCount - 1, Math.floor(index)));
    const vertical = 1 - (2 * safeIndex) / Math.max(1, componentCount - 1);
    const ringRadius = Math.sqrt(Math.max(0, 1 - vertical * vertical));
    const angle = safeIndex * 2.399963229728653;
    x = Math.cos(angle) * ringRadius;
    y = vertical;
    z = Math.sin(angle) * ringRadius;
    length = Math.hypot(x, y, z) || 1;
  }

  const distance = Math.max(0, Number.isFinite(spread) ? spread : 0) * progress;
  return [
    (x / length) * distance,
    (y / length) * distance,
    (z / length) * distance,
  ];
}
