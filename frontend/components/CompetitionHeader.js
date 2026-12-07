'use client';

import { useEffect, useRef, useState } from 'react';

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand when Clipboard API is blocked.
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    ta.remove();
  }
  return ok;
}

/** Title block with share URL, inline rename, and delete for a league or cup. */
export default function CompetitionHeader({ kind, item, subtitle, share, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [season, setSeason] = useState(item.season);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function markCopied() {
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2500);
  }

  async function handleCopyUrl() {
    setError('');
    try {
      const ok = await copyText(window.location.href);
      if (!ok) throw new Error('Browser tidak mengizinkan salin otomatis.');
      markCopied();
    } catch (err) {
      setError(`Gagal menyalin URL: ${err.message}`);
    }
  }

  async function handleShareUrl() {
    setError('');
    const url = window.location.href;
    try {
      await navigator.share({
        title: share?.title || item.name,
        text: share?.text || subtitle,
        url,
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      await handleCopyUrl();
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ name, season });
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Hapus ${kind} "${item.name}"? Semua data pertandingan akan hilang.`)) return;
    setBusy(true);
    try {
      await onDelete();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <form className="card form-card" onSubmit={save} style={{ marginBottom: 'var(--s6)' }}>
        {error && <div className="alert error">{error}</div>}
        <div className="row">
          <div className="field">
            <label>Nama {kind}</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>Musim</label>
            <input type="text" value={season} onChange={(e) => setSeason(e.target.value)} />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn primary" disabled={busy}>Simpan</button>
          <button
            type="button"
            className="btn"
            onClick={() => { setEditing(false); setName(item.name); setSeason(item.season); }}
          >
            Batal
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      {error && <div className="alert error">{error}</div>}
      <div className="page-head">
        <div>
          <h1>{item.name}</h1>
          <div className="sub">
            {item.season && <>Musim {item.season} · </>}
            {subtitle}
          </div>
        </div>
        <div className="btn-row">
          <button
            type="button"
            className={`btn sm${copied ? ' copied' : ''}`}
            onClick={handleCopyUrl}
            disabled={busy}
            title="Salin tautan ke clipboard"
          >
            {copied ? '✓ URL disalin' : '🔗 Salin URL'}
          </button>
          {canShare && (
            <button
              type="button"
              className="btn sm"
              onClick={handleShareUrl}
              disabled={busy}
              title="Bagikan tautan"
            >
              📤 Bagikan URL
            </button>
          )}
          <button
            type="button"
            className="btn sm"
            onClick={() => { setName(item.name); setSeason(item.season); setEditing(true); }}
            disabled={busy}
          >
            ✏️ Ubah
          </button>
          <button type="button" className="btn sm danger" onClick={remove} disabled={busy}>🗑 Hapus</button>
        </div>
      </div>
    </>
  );
}
