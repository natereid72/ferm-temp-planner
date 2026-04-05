import { useState, useMemo, useEffect } from 'react';

import YEAST_PROFILES from '../data/yeast-profiles.json';
import MATERIALS from '../data/materials.json';
import AIRFLOW from '../data/airflow.json';

import { estimateFG, saFromVol, saFromDims, csFromSA, r1, galToL, lToGal } from './physics.js';
import { buildTimeline } from './timeline.js';
import { Section, Field, Sel, Toggle, Stat, PhaseCard, HelpPopup, PrintPreview } from './components';

const mono = "'DM Mono', monospace";
const serif = "'Playfair Display', serif";

const CSS = {
  '--bg': '#1a1510', '--card': '#231e17', '--input': '#2a2319', '--stat': '#2a231a',
  '--bdr': '#3d3328', '--txt': '#ede4d4', '--lbl': '#c4a76c', '--mut': '#9a8b72',
  '--hlBg': '#2d2a14', '--hlBdr': '#5c5220', '--hl': '#f0d060', '--acc': '#d48832',
  '--warn': '#e85d26', '--green': '#6a9f5c', '--blue': '#8ab4f8',
};

export default function App() {
  const [og, setOg] = useState(1.055);
  const [fgManual, setFgManual] = useState(null);
  const [volGal, setVolGal] = useState(5);
  const [unitGal, setUnitGal] = useState(true);
  const [yeastKey, setYeastKey] = useState('US-05 (American Ale)');

  const [materialKey, setMaterialKey] = useState('HDPE Plastic');
  const [wallThickMm, setWallThickMm] = useState(3.0);
  const [vesselGal, setVesselGal] = useState(6.5);
  const [vesselUnitGal, setVesselUnitGal] = useState(true);
  const [airflowKey, setAirflowKey] = useState('Still air (no fan)');

  const [overrideDims, setOverrideDims] = useState(false);
  const [vesselDIn, setVesselDIn] = useState(12);
  const [vesselHIn, setVesselHIn] = useState(15);

  const [overrideCS, setOverrideCS] = useState(false);
  const [csManual, setCsManual] = useState(5.0);
  const [overrideOpt, setOverrideOpt] = useState(false);
  const [optManual, setOptManual] = useState(66);
  const [overridePF, setOverridePF] = useState(false);
  const [pfManual, setPfManual] = useState(1.0);
  const [overrideHeat, setOverrideHeat] = useState(false);
  const [hpg, setHpg] = useState(600);

  const [lF, setLF] = useState(0.02);
  const [aF, setAF] = useState(0.65);
  const [deF, setDeF] = useState(0.25);
  const [coF, setCoF] = useState(0.08);
  const [arP, setArP] = useState(20);
  const [apP, setApP] = useState(50);
  const [atP, setAtP] = useState(30);

  const [overrideH, setOverrideH] = useState(false);
  const [lH, setLH] = useState(12);
  const [aH, setAH] = useState(72);
  const [dH, setDH] = useState(48);
  const [cH, setCH] = useState(48);
  const [dB, setDB] = useState(2);
  const [cB, setCB] = useState(3);

  const [showRes, setShowRes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  const y = YEAST_PROFILES[yeastKey];
  const autoFG = useMemo(() => estimateFG(og, y.att), [og, y.att]);
  const fg = fgManual !== null ? fgManual : autoFG;
  const fgIsAuto = fgManual === null;
  useEffect(() => { setFgManual(null); }, [yeastKey]);

  const vL = unitGal ? galToL(volGal) : volGal;
  const vesselVL = vesselUnitGal ? galToL(vesselGal) : vesselGal;

  const sa = useMemo(() =>
    overrideDims ? saFromDims(vesselDIn, vesselHIn) : saFromVol(vesselVL).sa,
    [overrideDims, vesselDIn, vesselHIn, vesselVL]);

  const autoDims = useMemo(() => {
    const { r, h } = saFromVol(vesselVL);
    return { d: r1((r * 2) / 0.0254), h: r1(h / 0.0254) };
  }, [vesselVL]);

  const compCS = useMemo(() => csFromSA(sa, materialKey, wallThickMm, airflowKey),
    [sa, materialKey, wallThickMm, airflowKey]);
  const cs = overrideCS ? csManual : r1(compCS);

  const result = useMemo(() => {
    if (og <= fg || og < 1 || fg < 1 || vL <= 0) return null;
    return buildTimeline({
      og, fg, vL, yk: yeastKey, cs,
      hpg: overrideHeat ? hpg : 600,
      lF, aF, deF, coF, arP, apP, atP,
      lHO: overrideH ? lH : undefined,
      aHO: overrideH ? aH : undefined,
      dHO: overrideH ? dH : undefined,
      cHO: overrideH ? cH : undefined,
      optOvr: overrideOpt ? optManual : undefined,
      dBO: dB, cBO: cB,
      pfOvr: overridePF ? pfManual : undefined,
    });
  }, [og, fg, vL, yeastKey, cs, hpg, overrideHeat, lF, aF, deF, coF, arP, apP, atP,
      overrideH, lH, aH, dH, cH, overrideOpt, optManual, overridePF, pfManual, dB, cB]);

  const fS = r1(lF + aF + deF + coF);
  const sPS = arP + apP + atP;

  return (
    <div style={{ ...CSS, fontFamily: "'Lora', 'Georgia', serif", background: 'var(--bg)', color: 'var(--txt)', minHeight: '100vh', padding: '20px 12px' }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Mono:wght@400;500&family=Lora:wght@400;500;700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 640, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.35em', color: 'var(--acc)', marginBottom: 6 }}>Ambient-Air Fermentation Control</div>
          <h1 style={{ fontSize: 26, fontFamily: serif, fontWeight: 900, margin: 0, lineHeight: 1.2, background: 'linear-gradient(135deg, #ede4d4, #d48832)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fermentation<br />Temperature Planner</h1>
          <div style={{ width: 40, height: 2, background: 'var(--acc)', margin: '10px auto 0' }} />
          <div style={{ fontSize: 11, color: 'var(--mut)', marginTop: 8, maxWidth: 440, margin: '8px auto 0', lineHeight: 1.6 }}>Physics-based thermal model. Control chamber air temp to keep your beer on target across each fermentation sub-phase.</div>
        </div>

        {/* Batch */}
        <Section title="Batch Parameters">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            <Field label="Original Gravity" value={og} onChange={setOg} step={0.001} min={1.0} max={1.16} help="Pre-fermentation" />
            <div>
              <Field label="Expected Final Gravity" value={fg} onChange={v => setFgManual(v)} step={0.001} min={0.99} max={1.06}
                help={fgIsAuto ? `Auto: ${Math.round(y.att * 100)}% att. \u2014 edit to override` : `Override (auto: ${autoFG})`} />
              {!fgIsAuto && <button onClick={() => setFgManual(null)} style={{ background: 'none', border: 'none', color: 'var(--acc)', fontFamily: mono, fontSize: 10, cursor: 'pointer', padding: 0, marginTop: -8, marginBottom: 8, textDecoration: 'underline' }}>Reset to auto ({autoFG})</button>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <Field label={`Wort Volume (${unitGal ? 'gal' : 'L'})`} value={unitGal ? volGal : vL} onChange={v => unitGal ? setVolGal(v) : setVolGal(lToGal(v))} step={0.5} min={0.5} max={500} help={unitGal ? `= ${vL} L` : `= ${lToGal(vL)} gal`} />
            </div>
            <div style={{ marginBottom: 14 }}><button onClick={() => setUnitGal(!unitGal)} style={{ padding: '7px 12px', fontSize: 11, fontFamily: mono, background: 'var(--input)', border: '1px solid var(--bdr)', borderRadius: 6, color: 'var(--lbl)', cursor: 'pointer' }}>{unitGal ? 'Use L' : 'Use gal'}</button></div>
          </div>
          <Sel label="Yeast Strain" value={yeastKey} onChange={setYeastKey} options={Object.keys(YEAST_PROFILES)}
            help={`${y.minTemp}\u2013${y.maxTemp}\u00b0F | Optimal: ${y.optimal}\u00b0F | PF: ${y.pf} | Att: ${Math.round(y.att * 100)}%`} />
          <Toggle label="Override optimal fermentation temp" checked={overrideOpt} onChange={setOverrideOpt}
            helpPopup={<HelpPopup><div><strong style={{ color: 'var(--acc)' }}>Optimal Temp Override</strong><br /><br />Each yeast has a manufacturer-recommended optimal temp. Override to target a different point within the range.<br /><br /><em>Example:</em> US-05 optimal is 66{'\u00b0'}F. Target 62{'\u00b0'}F for cleaner profile or 70{'\u00b0'}F for more esters.</div></HelpPopup>} />
          {overrideOpt && <Field label="Custom Optimal Temp" value={optManual} onChange={setOptManual} unit={'\u00b0F'} step={1} min={32} max={110} />}
          <Toggle label="Override peak factor (yeast vigor)" checked={overridePF} onChange={setOverridePF}
            helpPopup={<HelpPopup><div><strong style={{ color: 'var(--acc)' }}>Peak Factor</strong><br /><br />Multiplier on heat output reflecting fermentation aggressiveness.<br /><br /><strong>Defaults:</strong><br />{'\u2022'} Ales: 1.0<br />{'\u2022'} Belgians: 1.1{'\u2013'}1.2<br />{'\u2022'} Lagers: 0.7<br />{'\u2022'} Kveik: 1.4<br /><br />Increase for large starters. Decrease for underpitch or low O{'\u2082'}.</div></HelpPopup>} />
          {overridePF && <Field label="Peak Factor" value={pfManual} onChange={setPfManual} step={0.05} min={0.1} max={3.0} help={`Default: ${y.pf}`} />}
          <Toggle label="Override heat per gram of sugar" checked={overrideHeat} onChange={setOverrideHeat}
            helpPopup={<HelpPopup><div><strong style={{ color: 'var(--acc)' }}>Heat Per Gram</strong><br /><br />Energy per gram of sugar fermented.<br />{'\u2022'} Glucose: ~628 J/g<br />{'\u2022'} Maltose: ~661 J/g<br />{'\u2022'} Default: 600 J/g<br /><br />Increase for high-maltose worts.</div></HelpPopup>} />
          {overrideHeat && <Field label="Heat per gram" value={hpg} onChange={setHpg} unit="J/g" step={10} min={100} max={1000} />}
        </Section>

        {/* Vessel */}
        <Section title="Fermenter & Cooling">
          <Sel label="Wall Material" value={materialKey} onChange={v => { setMaterialKey(v); setWallThickMm(MATERIALS[v].defaultThickMm); }} options={Object.keys(MATERIALS)} help={`k = ${MATERIALS[materialKey].k} W/(m\u00b7K)`} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            <Field label="Wall Thickness" value={wallThickMm} onChange={setWallThickMm} unit="mm" step={0.5} min={0.5} max={100} help={`Default: ${MATERIALS[materialKey].defaultThickMm} mm`} />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
              <div style={{ flex: 1 }}>
                <Field label={`Vessel Capacity (${vesselUnitGal ? 'gal' : 'L'})`} value={vesselUnitGal ? vesselGal : vesselVL} onChange={v => vesselUnitGal ? setVesselGal(v) : setVesselGal(lToGal(v))} step={0.5} min={1} max={500} help={vesselUnitGal ? `= ${vesselVL} L` : `= ${lToGal(vesselVL)} gal`} />
              </div>
              <div style={{ marginBottom: 14 }}><button onClick={() => setVesselUnitGal(!vesselUnitGal)} style={{ padding: '7px 8px', fontSize: 10, fontFamily: mono, background: 'var(--input)', border: '1px solid var(--bdr)', borderRadius: 6, color: 'var(--lbl)', cursor: 'pointer' }}>{vesselUnitGal ? 'L' : 'gal'}</button></div>
            </div>
          </div>
          <Toggle label="Override vessel dimensions" checked={overrideDims} onChange={setOverrideDims} />
          {overrideDims ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
              <Field label="Diameter" value={vesselDIn} onChange={setVesselDIn} unit="in" step={0.5} min={4} max={60} help={`= ${r1(vesselDIn * 2.54)} cm`} />
              <Field label="Height" value={vesselHIn} onChange={setVesselHIn} unit="in" step={0.5} min={6} max={80} help={`= ${r1(vesselHIn * 2.54)} cm`} />
            </div>
          ) : (
            <div style={{ fontSize: 10, color: 'var(--mut)', marginBottom: 10, fontFamily: mono }}>Est. from volume: {autoDims.d}" dia {'\u00d7'} {autoDims.h}" tall</div>
          )}
          <Sel label="Airflow / Cooling Method" value={airflowKey} onChange={setAirflowKey} options={Object.keys(AIRFLOW)} help={`h = ${AIRFLOW[airflowKey]} W/(m\u00b2\u00b7K)`} />
          <div style={{ padding: '10px 12px', background: 'var(--stat)', borderRadius: 8, marginTop: 4, marginBottom: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <div><div style={{ fontSize: 9, fontFamily: mono, textTransform: 'uppercase', color: 'var(--mut)' }}>Surface Area</div><div style={{ fontSize: 14, fontFamily: mono, color: 'var(--txt)', fontWeight: 700 }}>{r1(sa)} m{'\u00b2'}</div></div>
              <div><div style={{ fontSize: 9, fontFamily: mono, textTransform: 'uppercase', color: 'var(--mut)' }}>Cooling Str.</div><div style={{ fontSize: 14, fontFamily: mono, color: overrideCS ? 'var(--mut)' : 'var(--hl)', fontWeight: 700, textDecoration: overrideCS ? 'line-through' : 'none' }}>{r1(compCS)} W/{'\u00b0'}F</div></div>
              {overrideCS && <div><div style={{ fontSize: 9, fontFamily: mono, textTransform: 'uppercase', color: 'var(--mut)' }}>Manual CS</div><div style={{ fontSize: 14, fontFamily: mono, color: 'var(--hl)', fontWeight: 700 }}>{csManual} W/{'\u00b0'}F</div></div>}
            </div>
          </div>
          <Toggle label="Override cooling strength" checked={overrideCS} onChange={setOverrideCS} />
          {overrideCS && <Field label="Manual Cooling Strength" value={csManual} onChange={setCsManual} unit={`W/\u00b0F`} step={0.1} min={0.1} max={100} help="Calibrated from your setup" />}
        </Section>

        {/* Phase Tuning */}
        <Section title="Phase Tuning (Advanced)" defaultOpen={false}>
          <div style={{ fontSize: 11, color: 'var(--mut)', marginBottom: 12, lineHeight: 1.6 }}>Sugar fractions control heat per phase. Active is split into ramp/peak/tail.</div>
          <div style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', color: 'var(--lbl)', marginBottom: 6 }}>Phase Sugar Fractions</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            <Field label="Lag" value={lF} onChange={setLF} step={0.01} min={0} max={1} />
            <Field label="Active (total)" value={aF} onChange={setAF} step={0.01} min={0} max={1} />
            <Field label="Deceleration" value={deF} onChange={setDeF} step={0.01} min={0} max={1} />
            <Field label="Conditioning" value={coF} onChange={setCoF} step={0.01} min={0} max={1} />
          </div>
          <div style={{ fontSize: 11, fontFamily: mono, color: Math.abs(fS - 1) < 0.02 ? 'var(--green)' : 'var(--warn)', marginBottom: 14 }}>Sum: {fS} {Math.abs(fS - 1) < 0.02 ? '\u2713' : '\u2014 ~1.0'}</div>
          <div style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', color: 'var(--lbl)', marginBottom: 6 }}>Active Sub-Phase (%)</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 10px' }}>
            <Field label="Ramp %" value={arP} onChange={setArP} step={5} min={5} max={80} />
            <Field label="Peak %" value={apP} onChange={setApP} step={5} min={5} max={80} />
            <Field label="Tail %" value={atP} onChange={setAtP} step={5} min={5} max={80} />
          </div>
          <div style={{ fontSize: 11, fontFamily: mono, color: Math.abs(sPS - 100) < 2 ? 'var(--green)' : 'var(--warn)', marginBottom: 14 }}>Sum: {sPS}% {Math.abs(sPS - 100) < 2 ? '\u2713' : '\u2014 ~100%'}</div>
          <Toggle label="Override phase durations" checked={overrideH} onChange={setOverrideH} />
          {overrideH && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            <Field label="Lag" value={lH} onChange={setLH} unit="hrs" step={1} min={1} max={72} />
            <Field label="Active (total)" value={aH} onChange={setAH} unit="hrs" step={1} min={6} max={336} help="Split into 3 sub-phases" />
            <Field label="Deceleration" value={dH} onChange={setDH} unit="hrs" step={1} min={4} max={336} />
            <Field label="Conditioning" value={cH} onChange={setCH} unit="hrs" step={1} min={4} max={336} />
          </div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px', marginTop: 8 }}>
            <Field label="Decel Temp Bump" value={dB} onChange={setDB} unit={'\u00b0F'} step={1} min={0} max={10} help="Above optimal" />
            <Field label="Cond. Temp Bump" value={cB} onChange={setCB} unit={'\u00b0F'} step={1} min={0} max={20} help="Above optimal" />
          </div>
        </Section>

        <button onClick={() => setShowRes(true)} style={{ width: '100%', padding: '14px 0', marginBottom: 20, background: 'linear-gradient(135deg, #d48832, #b5691d)', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontFamily: mono, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1a1510' }}>Calculate Fermentation Plan</button>

        {/* Results */}
        {showRes && result && (<div>
          <div style={{ background: 'var(--hlBg)', border: '2px solid var(--hlBdr)', borderRadius: 12, padding: 20, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--mut)', marginBottom: 4 }}>Target Wort Temperature at Pitch</div>
            <div style={{ fontSize: 36, fontWeight: 900, fontFamily: mono, color: 'var(--hl)' }}>{result.startWortTemp}{'\u00b0'}F</div>
            <div style={{ fontSize: 12, color: 'var(--mut)', marginTop: 6, lineHeight: 1.5, maxWidth: 440, margin: '6px auto 0' }}>Cool wort to this temp before pitching. Place fermenter in chamber already at lag ambient.</div>
          </div>

          <Section title="Batch Overview">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: 8 }}>
              <Stat label="Est. ABV" value={`${result.abv}%`} />
              <Stat label="Optimal Temp" value={`${result.optimalTemp}\u00b0F`} hl />
              <Stat label="Peak Heat Rise" value={`+${result.peakRise}\u00b0F`} accent />
              <Stat label="Peak Output" value={`${result.peakWatts} W`} small />
              <Stat label="Sugar Consumed" value={`${result.sugarG} g`} small />
              <Stat label="Total Heat" value={`${result.totalBTU} BTU`} small />
              <Stat label="Cooling Str." value={`${r1(cs)} W/\u00b0F`} small />
              <Stat label="Yeast Range" value={`${result.yeast.minTemp}\u2013${result.yeast.maxTemp}\u00b0F`} small />
            </div>
            {result.peakRise > 5 && <div style={{ marginTop: 12, padding: '10px 12px', background: '#2d1a14', border: '1px solid #5c2a18', borderRadius: 8, fontSize: 12, color: '#e8a080', lineHeight: 1.5 }}>
              {'\u26a0\ufe0f'} <strong>High peak offset ({result.peakRise}{'\u00b0'}F).</strong> Chamber must hold {result.phases.find(p => p.act === 'High')?.ambientTemp}{'\u00b0'}F during peak.
            </div>}
          </Section>

          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 4, paddingRight: 4, marginBottom: 6 }}>
              <div style={{ fontSize: 12, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--acc)' }}>Ambient Temperature Schedule</div>
              <button onClick={() => setShowPrint(true)} style={{ padding: '6px 14px', fontSize: 11, fontFamily: mono, background: 'var(--input)', border: '1px solid var(--bdr)', borderRadius: 6, color: 'var(--lbl)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 14 }}>{'\u2399'}</span> Print
              </button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--mut)', marginBottom: 14, paddingLeft: 4, lineHeight: 1.5 }}>
              Set chamber air to <strong style={{ color: 'var(--hl)' }}>{'\u2192'} Set Ambient To</strong> each phase.
            </div>
            {result.phases.map((p, i) => <PhaseCard key={i} phase={p} index={i} />)}
          </div>

          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <button onClick={() => setShowForm(!showForm)} style={{ background: 'none', border: '1px solid var(--bdr)', borderRadius: 6, padding: '8px 16px', color: 'var(--lbl)', fontFamily: mono, fontSize: 11, cursor: 'pointer' }}>{showForm ? 'Hide' : 'Show'} Thermal Model</button>
          </div>
          {showForm && <Section title="Thermal Model" defaultOpen={true}>
            <div style={{ fontFamily: mono, fontSize: 11, color: 'var(--txt)', lineHeight: 2.4, overflowX: 'auto' }}>
              <div style={{ color: 'var(--mut)' }}>// Sugar (Plato)</div>
              <div><span style={{ color: 'var(--green)' }}>sugar_g</span> = (OE%{'\u00d7'}OG{'\u00d7'}1000 {'\u2212'} AE%{'\u00d7'}FG{'\u00d7'}1000) {'\u00d7'} vol_L</div>
              <div style={{ color: 'var(--mut)', marginTop: 6 }}>// Heat per sub-phase</div>
              <div><span style={{ color: 'var(--warn)' }}>Q(W)</span> = sugar_g {'\u00d7'} 600 {'\u00d7'} frac {'\u00d7'} sub% {'\u00d7'} pf / sec</div>
              <div style={{ color: 'var(--mut)', marginTop: 6 }}>// Cooling</div>
              <div>U = 1/(1/h_air + wall/k) | <span style={{ color: 'var(--blue)' }}>CS</span> = U{'\u00d7'}SA/1.8</div>
              <div style={{ color: 'var(--mut)', marginTop: 6 }}>// Result</div>
              <div><span style={{ color: 'var(--hl)' }}>{'\u0394'}T</span> = Q/CS | <span style={{ color: 'var(--hl)' }}>T_amb</span> = T_target {'\u2212'} {'\u0394'}T</div>
            </div>
          </Section>}

          <Section title="Notes" defaultOpen={false}>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--mut)', lineHeight: 1.9 }}>
              <li><strong style={{ color: 'var(--lbl)' }}>Step chamber temp</strong> between phases.</li>
              <li><strong style={{ color: 'var(--lbl)' }}>Steady-state.</strong> Wort lags 6{'\u2013'}12h behind ambient changes.</li>
              <li><strong style={{ color: 'var(--lbl)' }}>Airflow dominates.</strong> A fan helps more than vessel material.</li>
              <li><strong style={{ color: 'var(--lbl)' }}>Pitch temp</strong> = lag ambient. Place in chamber first, then pitch.</li>
            </ul>
          </Section>
        </div>)}

        {showPrint && result && <PrintPreview result={result} og={og} fg={fg} yeastKey={yeastKey} onClose={() => setShowPrint(false)} />}
      </div>
    </div>
  );
}
