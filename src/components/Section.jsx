import { useState } from 'react';

const mono = "'DM Mono', monospace";

export default function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ background: 'var(--card)', borderRadius: 12, border: '1px solid var(--bdr)', marginBottom: 16, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', padding: '14px 20px', background: 'none', border: 'none', cursor: 'pointer',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontSize: 12, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--acc)' }}>{title}</span>
        <span style={{ fontSize: 14, color: 'var(--mut)', fontFamily: mono, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>{'\u25BC'}</span>
      </button>
      {open && <div style={{ padding: '0 20px 20px' }}>{children}</div>}
    </div>
  );
}
