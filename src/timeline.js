import YEAST_PROFILES from '../data/yeast-profiles.json';
import { calcSugarG, phaseHeatW, r1 } from './physics.js';

/**
 * Build the full fermentation timeline with per-phase ambient targets.
 *
 * Active fermentation is split into ramp/peak/tail sub-phases to model
 * the non-uniform heat curve. Peak 24h generates ~50% of active sugar
 * consumption, matching real-world 5-10°F rises.
 *
 * @param {Object} p - All calculation parameters
 * @returns {Object} Timeline result with phases, temps, and stats
 */
export function buildTimeline(p) {
  const y = YEAST_PROFILES[p.yk];
  const pf = p.pfOvr ?? y.pf;
  const opt = p.optOvr ?? y.optimal;
  const isL = y.cat === 'lager';
  const isK = y.cat === 'kveik';

  const sG = calcSugarG(p.og, p.fg, p.vL);
  const tJ = sG * (p.hpg || 600);

  // Phase durations (hours)
  const lH = p.lHO ?? (isK ? 4 : isL ? 24 : 12);
  const aH = p.aHO ?? (isK ? 24 : isL ? 96 : 72);
  const dH = p.dHO ?? (isK ? 12 : isL ? 72 : 48);
  const cH = p.cHO ?? (isL ? 72 : 48);

  // Temp bumps above optimal
  const dB = p.dBO ?? (isL ? 0 : 2);
  const cB = p.cBO ?? (isL ? 13 : 3);

  // Active sub-phase sugar distribution
  const rP = p.arP / 100;
  const pP = p.apP / 100;
  const tP = p.atP / 100;

  // Active sub-phase time split (equal thirds)
  const rH = Math.round(aH / 3);
  const pH = Math.round(aH / 3);
  const tH = aH - rH - pH;

  const defs = [
    { name: 'Lag Phase',
      ff: p.lF * pf, hours: lH, target: opt, act: 'Low',
      desc: 'Yeast acclimatizing. Minimal heat.' },
    { name: 'Active \u2014 Ramp Up',
      ff: p.aF * rP * pf, hours: rH, target: opt, act: 'Medium',
      desc: 'Fermentation accelerating. Kr\u00e4usen forming.' },
    { name: 'Active \u2014 Peak',
      ff: p.aF * pP * pf, hours: pH, target: opt, act: 'High',
      desc: 'Maximum heat output. Most critical for temp control.' },
    { name: 'Active \u2014 Tail',
      ff: p.aF * tP * pf, hours: tH, target: opt, act: 'Medium',
      desc: 'Rate declining from peak.' },
    { name: 'Deceleration',
      ff: p.deF * pf, hours: dH, target: opt + dB, act: 'Low',
      desc: 'Slowing. Allow slight rise for cleanup.' },
    { name: isL ? 'Diacetyl Rest' : 'Conditioning',
      ff: p.coF * pf, hours: cH, target: opt + cB, act: 'Low',
      desc: isL ? 'Raise temp for diacetyl reabsorption.' : 'Yeast cleanup of byproducts.' },
  ];

  if (isL) {
    defs.push({
      name: 'Cold Conditioning', ff: 0, hours: 336, target: 34, act: 'None',
      desc: 'Lager near-freezing 2\u20136 weeks.',
    });
  }

  let cum = 0;
  const phases = defs.map(d => {
    const qW = phaseHeatW(tJ, d.ff, d.hours);
    const rise = p.cs > 0 ? qW / p.cs : 0;
    const s = cum;
    cum += d.hours;
    return {
      ...d,
      hours: [s, cum],
      heatRateW: r1(qW),
      heatRise: r1(rise),
      ambientTemp: r1(d.target - rise),
      targetBeerTemp: r1(d.target),
    };
  });

  const pk = phases.find(x => x.act === 'High');

  return {
    yeast: y,
    abv: r1((p.og - p.fg) * 131.25),
    optimalTemp: opt,
    peakRise: pk?.heatRise || 0,
    peakWatts: pk?.heatRateW || 0,
    phases,
    startWortTemp: phases[0].ambientTemp,
    coolingStrength: p.cs,
    sugarG: Math.round(sG),
    totalBTU: Math.round(tJ / 1055),
  };
}
