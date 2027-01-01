/**
 * Mobile Thumb Suite calculation and UI helpers.
 */

export function calculateArcPoint(percentage: number): { x: number; y: number } {
  // Angle sweeps from ~160 deg to ~20 deg
  const startAngle = 160;
  const endAngle = 20;
  const currentAngle = startAngle - (percentage / 100) * (startAngle - endAngle);
  const rad = (currentAngle * Math.PI) / 180;
  const radius = 95;
  const cx = 120;
  const cy = 105;

  return {
    x: Math.round(cx + radius * Math.cos(rad)),
    y: Math.round(cy - radius * Math.sin(rad))
  };
}

export function formatCrfLabel(crf: number): { title: string; desc: string; ratioStr: string } {
  if (crf <= 18) {
    return { title: `CRF ${crf} ARCHIVE`, desc: 'Lossless Sensor Fidelity', ratioStr: '(-35%)' };
  }
  if (crf <= 22) {
    return { title: `CRF ${crf} PRO MASTER`, desc: 'Near-Lossless Master Grade', ratioStr: '(-60%)' };
  }
  if (crf <= 26) {
    return { title: `CRF ${crf} SWEET-SPOT`, desc: 'Optimized Hardware AV1/HEVC', ratioStr: '(-73%)' };
  }
  if (crf <= 30) {
    return { title: `CRF ${crf} COMPACT`, desc: 'High Efficiency Web Stream', ratioStr: '(-82%)' };
  }
  return { title: `CRF ${crf} ULTRA SLIM`, desc: 'Maximum Cellular Footprint', ratioStr: '(-90%)' };
}
