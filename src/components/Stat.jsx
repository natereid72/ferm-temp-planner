const mono = "'DM Mono', monospace";

export default function Stat({ label, value, hl, accent, color, small }) {
  return (
    <div style={{
      background: hl ? 'var(--hlBg)' : 'var(--stat)', borderRadius: 6, padding: '8px 10px',
      border: hl ? '1px solid var(--hlBdr)' : '1px solid transparent',
    }}>
      <div style={{ fontSize: 9, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--mut)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: small ? 14 : 17, fontWeight: 700, fontFamily: mono, color: color || (accent ? 'var(--warn)' : hl ? 'var(--hl)' : 'var(--txt)') }}>{value}</div>
    </div>
  );
}
