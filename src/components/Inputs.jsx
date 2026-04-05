const mono = "'DM Mono', monospace";

export function Field({ label, value, onChange, unit, step, min, max, help, disabled, helpPopup }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'flex', alignItems: 'center', fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--lbl)', marginBottom: 3 }}>
        {label}{helpPopup}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input type="number" value={value} disabled={disabled}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          step={step || 1} min={min} max={max}
          style={{ width: '100%', padding: '7px 10px', fontSize: 15, fontFamily: mono,
            background: disabled ? 'var(--stat)' : 'var(--input)', border: '1px solid var(--bdr)',
            borderRadius: 6, color: disabled ? 'var(--mut)' : 'var(--txt)', outline: 'none',
            opacity: disabled ? 0.6 : 1 }} />
        {unit && <span style={{ fontSize: 12, color: 'var(--lbl)', fontFamily: mono, whiteSpace: 'nowrap' }}>{unit}</span>}
      </div>
      {help && <div style={{ fontSize: 10, color: 'var(--mut)', marginTop: 2 }}>{help}</div>}
    </div>
  );
}

export function Sel({ label, value, onChange, options, help }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--lbl)', marginBottom: 3 }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: '100%', padding: '7px 10px', fontSize: 13, fontFamily: mono,
          background: 'var(--input)', border: '1px solid var(--bdr)', borderRadius: 6,
          color: 'var(--txt)', outline: 'none', appearance: 'auto' }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {help && <div style={{ fontSize: 10, color: 'var(--mut)', marginTop: 2 }}>{help}</div>}
    </div>
  );
}

export function Toggle({ label, checked, onChange, helpPopup }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 10 }}>
      <div onClick={() => onChange(!checked)} style={{
        width: 36, height: 20, borderRadius: 10, background: checked ? 'var(--acc)' : 'var(--bdr)',
        position: 'relative', transition: 'background 0.2s', cursor: 'pointer', flexShrink: 0,
      }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: 'var(--txt)',
          position: 'absolute', top: 2, left: checked ? 18 : 2, transition: 'left 0.2s' }} />
      </div>
      <span style={{ fontSize: 11, fontFamily: mono, color: 'var(--lbl)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
      {helpPopup}
    </label>
  );
}
