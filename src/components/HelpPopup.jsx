import { useState, useEffect, useRef } from 'react';

const mono = "'DM Mono', monospace";

export default function HelpPopup({ children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <span style={{ position: 'relative', display: 'inline-block' }} ref={ref}>
      <span
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(!open); }}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 16, height: 16, borderRadius: 8, fontSize: 10, fontWeight: 700,
          background: open ? 'var(--acc)' : 'var(--bdr)',
          color: open ? '#1a1510' : 'var(--lbl)',
          cursor: 'pointer', marginLeft: 6, fontFamily: mono, lineHeight: 1,
        }}
      >?</span>
      {open && (
        <div style={{
          position: 'absolute', bottom: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)',
          width: 280, padding: 14, background: '#2e2820', border: '1px solid var(--bdr)',
          borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.5)', zIndex: 100,
          fontSize: 12, color: 'var(--txt)', lineHeight: 1.6, fontFamily: "'Lora', serif",
        }}>
          <div style={{
            position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%) rotate(45deg)',
            width: 12, height: 12, background: '#2e2820',
            borderRight: '1px solid var(--bdr)', borderBottom: '1px solid var(--bdr)',
          }} />
          {children}
        </div>
      )}
    </span>
  );
}
