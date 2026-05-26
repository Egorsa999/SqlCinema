import { useEffect, useState } from 'react'
import { Play, Database, Table } from 'lucide-react'
import api from '../../api.js'

export default function AdminDbViewer() {
  const [meta, setMeta] = useState({ tables: [], views: [] })
  const [target, setTarget] = useState(null)
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('SELECT * FROM v_content_details LIMIT 5;')
  const [queryResult, setQueryResult] = useState(null)
  const [queryError, setQueryError] = useState('')

  useEffect(() => { api.get('/admin/db/tables').then(({ data }) => setMeta(data)) }, [])

  const browse = async (name) => {
    setTarget(name)
    setLoading(true)
    try {
      const { data } = await api.get(`/admin/db/table/${name}`, { params: { limit: 100 } })
      setRows(data.items || [])
      setTotal(data.total || 0)
    } finally {
      setLoading(false)
    }
  }

  const runQuery = async () => {
    setQueryError('')
    setQueryResult(null)
    try {
      const { data } = await api.post('/admin/db/query', { query })
      setQueryResult(data)
    } catch (e) {
      setQueryError(e.response?.data?.detail || 'Query failed')
    }
  }

  const columns = (rows && rows.length > 0) ? Object.keys(rows[0]) : []

  return (
    <div className="p-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 min-h-screen">
      <aside className="card p-4 h-fit lg:sticky lg:top-6">
        <div className="text-xs uppercase tracking-wider text-cream/50 mb-2 flex items-center gap-2">
          <Database className="w-4 h-4" /> Tables
        </div>
        <ul className="space-y-1 mb-4">
          {meta.tables.map((t) => (
            <li key={t}>
              <button
                onClick={() => browse(t)}
                className={`w-full text-left px-2 py-1.5 rounded text-sm transition ${
                  target === t ? 'bg-red-500/15 text-red-300' : 'text-cream/70 hover:bg-ink-700'
                }`}
              >
                {t}
              </button>
            </li>
          ))}
        </ul>
        <div className="text-xs uppercase tracking-wider text-cream/50 mb-2 flex items-center gap-2">
          <Table className="w-4 h-4" /> Views
        </div>
        <ul className="space-y-1">
          {meta.views.map((v) => (
            <li key={v}>
              <button
                onClick={() => browse(v)}
                className={`w-full text-left px-2 py-1.5 rounded text-sm transition ${
                  target === v ? 'bg-red-500/15 text-red-300' : 'text-cream/70 hover:bg-ink-700'
                }`}
              >
                {v}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div>
        <div className="card p-4 mb-6">
          <div className="text-xs uppercase tracking-wider text-cream/50 mb-2">SQL Console (SELECT only)</div>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input font-mono min-h-[120px] text-sm"
            spellCheck={false}
          />
          <div className="flex justify-between items-center mt-3">
            <div className="text-xs text-cream/40">
              Only <code className="text-red-400">SELECT</code> / <code className="text-red-400">WITH</code> statements are allowed.
            </div>
            <button className="btn-primary" onClick={runQuery}><Play className="w-4 h-4 fill-current" /> Run</button>
          </div>
          {queryError && <div className="mt-3 text-sm text-red-400">{queryError}</div>}
          {queryResult && (
            <div className="mt-4 max-h-96 overflow-auto border border-ink-700 rounded-sm">
              <table className="w-full text-xs">
                <thead className="bg-ink-800/80 sticky top-0">
                  <tr>
                    {Object.keys(queryResult.items[0] || {}).map((k) => (
                      <th key={k} className="text-left px-3 py-2 font-medium text-red-400">{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {queryResult.items.map((row, i) => (
                    <tr key={i} className="border-t border-ink-700">
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="px-3 py-2 text-cream/80 max-w-xs truncate" title={JSON.stringify(v)}>
                          {formatVal(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-3 py-2 text-xs text-cream/40 border-t border-ink-700">
                {queryResult.count} rows
              </div>
            </div>
          )}
        </div>

        {target ? (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-ink-700">
              <div>
                <div className="text-xs uppercase tracking-wider text-cream/50">Browsing</div>
                <div className="font-display text-2xl">{target}</div>
              </div>
              <div className="text-sm text-cream/50">{total} rows · showing first {rows.length}</div>
            </div>
            <div className="overflow-auto max-h-[60vh]">
              {loading ? (
                <div className="p-6 text-cream/50">Loading…</div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-ink-800/80 sticky top-0">
                    <tr>
                      {columns.map((c) => (
                        <th key={c} className="text-left px-3 py-2 font-medium text-red-400 whitespace-nowrap">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i} className="border-t border-ink-700 hover:bg-ink-800/40">
                        {columns.map((c) => (
                          <td key={c} className="px-3 py-2 text-cream/80 max-w-xs truncate" title={JSON.stringify(row[c])}>
                            {formatVal(row[c])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        ) : (
          <div className="card p-10 text-center text-cream/40">
            Choose a table or view from the sidebar, or run a query above.
          </div>
        )}
      </div>
    </div>
  )
}

function formatVal(v) {
  if (v === null || v === undefined) return <span className="text-cream/30 italic">null</span>
  if (typeof v === 'boolean') return v ? '✓' : '×'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}
