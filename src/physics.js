import MATERIALS from '../data/materials.json';
import AIRFLOW from '../data/airflow.json';

/**
 * Convert specific gravity to degrees Plato.
 * Standard polynomial approximation.
 */
export function sgToPlato(sg) {
  return -676.0 + 1286.4 * sg - 800.4 * sg * sg + 190.7 * sg * sg * sg;
}

/**
 * Estimate final gravity from OG and yeast apparent attenuation.
 * FG = OG - attenuation × (OG - 1)
 */
export function estimateFG(og, attenuation) {
  return Math.round((og - attenuation * (og - 1)) * 1000) / 1000;
}

/**
 * Calculate grams of sugar consumed during fermentation.
 * Uses Plato conversion of OG/FG to find extract consumed per liter.
 */
export function calcSugarG(og, fg, volumeL) {
  const oe = sgToPlato(og);
  const ae = sgToPlato(fg);
  return ((oe / 100) * og * 1000 - (ae / 100) * fg * 1000) * volumeL;
}

/**
 * Calculate fermenter surface area from volume (liters).
 * Assumes cylinder geometry with height = 1.5 × diameter (h = 3r).
 * Returns { sa (m²), r (m), h (m) }.
 */
export function saFromVol(volumeL) {
  const v = volumeL / 1000;
  const r = Math.pow(v / (3 * Math.PI), 1 / 3);
  const h = 3 * r;
  return { sa: 2 * Math.PI * r * r + 2 * Math.PI * r * h, r, h };
}

/**
 * Calculate surface area from explicit dimensions (inches → meters).
 * Cylinder: SA = 2πr² + 2πrh
 */
export function saFromDims(diameterIn, heightIn) {
  const r = (diameterIn * 0.0254) / 2;
  const h = heightIn * 0.0254;
  return 2 * Math.PI * r * r + 2 * Math.PI * r * h;
}

/**
 * Calculate cooling strength (W/°F) from surface area and vessel properties.
 *
 * U = 1 / (1/h_air + wall_thickness/k_material)   [W/(m²·K)]
 * CS = U × SA / 1.8                                [W/°F]
 *
 * The /1.8 converts W/K to W/°F (since 1°F = 5/9 K).
 */
export function csFromSA(sa, materialKey, wallThickMm, airflowKey) {
  const U = 1 / (1 / AIRFLOW[airflowKey] + (wallThickMm / 1000) / MATERIALS[materialKey].k);
  return (U * sa) / 1.8;
}

/**
 * Calculate heat generation rate (Watts) for a fermentation phase.
 *
 * Q = totalHeatJ × fermFraction / (phaseHours × 3600)
 */
export function phaseHeatW(totalHeatJ, fermFraction, phaseHours) {
  return phaseHours > 0 ? (totalHeatJ * fermFraction) / (phaseHours * 3600) : 0;
}

// --- Unit helpers ---

export function r1(v) { return Math.round(v * 10) / 10; }
export function galToL(g) { return r1(g * 3.78541); }
export function lToGal(l) { return r1(l / 3.78541); }
