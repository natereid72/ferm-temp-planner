import Stat from './Stat';

const serif = "'Playfair Display', serif";
const mono = "'DM Mono', monospace";

function fmtDH(totalHours) {
  const d = Math.floor(totalHours / 24) + 1;
  const h = totalHours % 24;
  return `Day ${d} Hour ${h}`;
}

function fmtRange(a) {
  return `${fmtDH(a[0])}  \u2192  ${fmtDH(a[1])}`;
}

export default function PhaseCard({ phase, index }) {
  const c = { High: 'var(--warn)', Medium: '#d4a24e', Low: 'var(--green)', None: '#7a8a9e' }[phase.act];
  return (
    <div style={{ background: 'var(--card)', borderRadius: 10, border: '1px solid var(--bdr)', padding: 16, marginBottom: 12, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: c, borderRadius: '10px 0 0 10px' }} />
      <div style={{ paddingLeft: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: serif, color: 'var(--txt)' }}>{index + 1}. {phase.name}</div>
        <div style={{ fontSize: 11, fontFamily: mono, color: 'var(--mut)', marginTop: 4, marginBottom: 4 }}>{fmtRange(phase.hours)}</div>
        <div style={{ fontSize: 12, color: 'var(--mut)', marginBottom: 6, lineHeight: 1.5 }}>{phase.desc}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: 8 }}>
          <Stat label="Target Beer Temp" value={`${phase.targetBeerTemp}\u00b0F`} />
          <Stat label="Ferm. Heat Rise" value={`+${phase.heatRise}\u00b0F`} accent={phase.heatRise > 0} />
          <Stat label="Heat Output" value={`${phase.heatRateW} W`} small />
          <Stat label={'\u2192 Set Ambient To'} value={`${phase.ambientTemp}\u00b0F`} hl />
        </div>
      </div>
    </div>
  );
}
