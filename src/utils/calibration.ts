export type CalibrationPoint = {
  ullageCm: number;
  capacityLiters: number;
};

/** Capacity on the straight line through two points, at `ullageCm`. */
function capacityOnLine(a: CalibrationPoint, b: CalibrationPoint, ullageCm: number): number {
  const span = b.ullageCm - a.ullageCm;
  if (span === 0) {
    return a.capacityLiters;
  }
  const t = (ullageCm - a.ullageCm) / span;
  return a.capacityLiters + t * (b.capacityLiters - a.capacityLiters);
}

/**
 * Capacity for an ullage from a per-compartment calibration table (as printed
 * on a BRV calibration certificate), by straight lines between the points.
 * Outside the table the line through its two nearest points is extended, as
 * in the manual calculation; never below 0 L.
 */
export function interpolateCapacityLiters(points: readonly CalibrationPoint[], ullageCm: number): number {
  if (points.length === 0) {
    return 0;
  }

  const sorted = [...points].sort((a, b) => a.ullageCm - b.ullageCm);
  if (sorted.length === 1) {
    return sorted[0].capacityLiters;
  }

  const last = sorted.length - 1;
  if (ullageCm < sorted[0].ullageCm) {
    return Math.max(0, capacityOnLine(sorted[0], sorted[1], ullageCm));
  }
  if (ullageCm > sorted[last].ullageCm) {
    return Math.max(0, capacityOnLine(sorted[last - 1], sorted[last], ullageCm));
  }

  for (let i = 0; i < last; i += 1) {
    if (ullageCm >= sorted[i].ullageCm && ullageCm <= sorted[i + 1].ullageCm) {
      return capacityOnLine(sorted[i], sorted[i + 1], ullageCm);
    }
  }
  return sorted[last].capacityLiters;
}

/** The lowest and highest ullage in a table, or null for an empty one. */
export function calibrationRange(points: readonly CalibrationPoint[]): { minCm: number; maxCm: number } | null {
  if (points.length === 0) {
    return null;
  }
  const ullages = points.map((point) => point.ullageCm);
  return { minCm: Math.min(...ullages), maxCm: Math.max(...ullages) };
}
