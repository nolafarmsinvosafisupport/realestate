'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

type ImportResult = { imported: number; skipped: number; errors: string[] }

export default function ImportClient() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [jsonText, setJsonText] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleImport() {
    setError(null)
    let data: unknown
    try {
      data = JSON.parse(jsonText)
    } catch {
      setError('Invalid JSON. Paste the clients array from your exported HTML file.')
      return
    }

    startTransition(async () => {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clients: data }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error); return }
      setResult(json)
      router.refresh()
    })
  }

  return (
    <div className="flex-1 overflow-y-auto p-7 max-w-3xl">
      <div className="rounded-xl p-6 border mb-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <h2 className="font-[family-name:var(--font-head)] font-bold text-lg mb-2">Import from HTML File</h2>
        <ol className="text-sm space-y-1.5 mb-4" style={{ color: 'var(--muted)' }}>
          <li>1. Open your existing <code className="text-xs px-1 py-0.5 rounded" style={{ background: 'var(--surface2)' }}>yusuf-crm.html</code> file in a browser</li>
          <li>2. Open the browser console (F12 → Console tab)</li>
          <li>3. Type: <code className="text-xs px-1 py-0.5 rounded" style={{ background: 'var(--surface2)' }}>JSON.stringify(JSON.parse(localStorage.getItem('yk_crm_clients_v3')))</code></li>
          <li>4. Copy the entire output and paste it below</li>
        </ol>

        <label className="block text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>
          PASTE JSON ARRAY HERE
        </label>
        <textarea
          value={jsonText}
          onChange={e => setJsonText(e.target.value)}
          className="w-full rounded-lg px-3 py-2.5 text-xs outline-none resize-y min-h-[160px] font-[family-name:var(--font-mono)] mb-3"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
          placeholder='[{"id":1,"name":"Grace",...}]'
        />

        {error && (
          <div className="text-xs mb-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,77,106,0.1)', color: 'var(--red)', border: '1px solid rgba(255,77,106,0.3)' }}>
            {error}
          </div>
        )}

        <button onClick={handleImport} disabled={pending || !jsonText.trim()}
          className="px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50 hover:opacity-90"
          style={{ background: 'var(--accent)', color: '#000' }}>
          {pending ? 'Importing…' : 'Import Clients'}
        </button>
      </div>

      {result && (
        <div className="rounded-xl p-5 border" style={{ background: 'var(--surface)', borderColor: 'var(--green)', borderWidth: '1px' }}>
          <div className="font-bold mb-2" style={{ color: 'var(--green)' }}>✅ Import complete</div>
          <div className="text-sm space-y-1" style={{ color: 'var(--text)' }}>
            <div>Imported: {result.imported} clients</div>
            {result.skipped > 0 && <div style={{ color: 'var(--muted)' }}>Skipped (already exist): {result.skipped}</div>}
            {result.errors.length > 0 && (
              <div style={{ color: 'var(--red)' }}>Errors: {result.errors.join(', ')}</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
