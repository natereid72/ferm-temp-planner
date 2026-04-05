import { r1 } from './physics.js';

/**
 * Build a printer-friendly HTML page with the day-by-day ambient temp schedule.
 * Each phase shows its time range (Day X Hr Y – Day X Hr Y), ambient temp, and phase name.
 */
export function buildPrintHTML(result, og, fg, yeastKey) {
  const rows = [];
  let lastPhase = '';

  for (const phase of result.phases) {
    const s = phase.hours[0];
    const e = phase.hours[1];
    const sd = Math.floor(s / 24) + 1;
    const sh = s % 24;
    const ed = Math.floor(e / 24) + 1;
    const eh = e % 24;
    const changed = phase.name !== lastPhase;

    const rangeStr = sd === ed
      ? `Day ${sd}, Hr ${sh}\u2013${eh}`
      : `Day ${sd} Hr ${sh} \u2013 Day ${ed} Hr ${eh}`;

    rows.push({
      range: rangeStr,
      temp: phase.ambientTemp,
      phase: changed ? phase.name : '',
    });
    lastPhase = phase.name;
  }

  let tableRows = '';
  for (const r of rows) {
    const cls = r.phase ? 'class="pc"' : '';
    tableRows += `<tr ${cls}><td>${r.range}</td><td class="t">${r.temp}\u00b0F</td><td class="p">${r.phase}</td></tr>`;
  }

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Ferm Schedule</title>
<style>
@media print{@page{margin:0.5in}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Courier New',monospace;font-size:12px;color:#222;padding:20px;max-width:560px;margin:0 auto}
h1{font-size:15px;font-weight:700;margin-bottom:2px}
.s{font-size:11px;color:#666;margin-bottom:3px}
.pitch{font-size:13px;font-weight:700;margin:8px 0;padding:8px;background:#f5f0e0;border:1px solid #d4c090}
table{width:100%;border-collapse:collapse;margin-top:8px}
th{text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#888;border-bottom:2px solid #333;padding:4px 6px}
td{padding:4px 6px;border-bottom:1px solid #ddd;font-size:12px}
tr.pc td{border-top:2px solid #999}
.t{font-weight:700;font-size:14px}
.p{font-size:10px;color:#666}
.f{margin-top:10px;font-size:9px;color:#aaa}
</style></head><body>
<h1>Fermentation Schedule \u2014 ${yeastKey}</h1>
<div class="s">OG: ${og} | FG: ${fg} | ABV: ${result.abv}% | Cooling: ${r1(result.coolingStrength)} W/\u00b0F</div>
<div class="pitch">\u2192 Pitch wort at ${result.startWortTemp}\u00b0F</div>
<table><tr><th>Time</th><th>Ambient</th><th>Phase</th></tr>${tableRows}</table>
<div class="f">Fermentation Temperature Planner</div>
</body></html>`;
}
