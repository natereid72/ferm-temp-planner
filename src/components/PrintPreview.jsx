import { useRef, useEffect, useCallback } from 'react';
import { buildPrintHTML } from '../print.js';

const mono = "'DM Mono', monospace";

export default function PrintPreview({ result, og, fg, yeastKey, onClose }) {
  const iframeRef = useRef(null);
  const html = buildPrintHTML(result, og, fg, yeastKey);

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      doc.open();
      doc.write(html);
      doc.close();
    }
  }, [html]);

  const doPrint = useCallback(() => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)', zIndex: 1000,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, overflow: 'hidden',
        width: '100%', maxWidth: 560, maxHeight: '85vh',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 16px', borderBottom: '1px solid #ddd', background: '#f8f5f0',
        }}>
          <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: '#333' }}>Print Preview</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={doPrint} style={{
              padding: '6px 16px', fontSize: 12, fontFamily: mono, background: '#d48832',
              border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer', fontWeight: 700,
            }}>Print</button>
            <button onClick={onClose} style={{
              padding: '6px 12px', fontSize: 12, fontFamily: mono, background: '#eee',
              border: '1px solid #ccc', borderRadius: 6, color: '#333', cursor: 'pointer',
            }}>Close</button>
          </div>
        </div>
        <iframe ref={iframeRef} style={{ flex: 1, border: 'none', width: '100%', minHeight: 400 }} title="Print Schedule" />
      </div>
    </div>
  );
}
