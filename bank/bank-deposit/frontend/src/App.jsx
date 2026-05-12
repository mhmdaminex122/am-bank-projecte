import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import amBankLogo from './assets/am-bank-logo.png'
import { LogOut, Zap, Sparkles } from 'lucide-react'

const API = '/api/v1'

function parseApiError(data) {
  if (data?.message && typeof data.message === 'string') return data.message
  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat()[0]
    if (first) return first
  }
  return 'Request failed'
}

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('auth_token')
  const res = await fetch(API + path, {
    headers: { 
      'Content-Type': 'application/json', 
      'Accept': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && path !== '/login') {
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')
    window.location.reload()
  }
  if (!res.ok) throw new Error(parseApiError(data))
  return data
}

/* ── Icons ── */
function IconUsers(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function IconBuilding(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
    </svg>
  )
}

function IconWallet(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  )
}

function IconActivity(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  )
}

function IconPlus() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

const TABS = [
  { key: 'clients', label: 'Clients', short: 'Clients', Icon: IconUsers },
  { key: 'accounts', label: 'Accounts', short: 'Accounts', Icon: IconBuilding },
  { key: 'deposits', label: 'Deposits', short: 'Deposits', Icon: IconWallet },
  { key: 'transactions', label: 'Transactions', short: 'Activity', Icon: IconActivity },
]

/* ── Toast ── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3800)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className={`toast toast-${type}`} role="status">
      <span className="toast-icon" aria-hidden>
        {type === 'success' ? '✓' : '!'}
      </span>
      <span>{msg}</span>
    </div>
  )
}

/* ── Modal ── */
function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3 id="modal-title">{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">
            <IconClose />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

/* ── Stat Card ── */
function Stat({ Icon, label, value, variant }) {
  return (
    <div className={`stat stat--${variant}`}>
      <div className="stat-icon-wrap">
        <Icon />
      </div>
      <div>
        <div className="stat-val">{value}</div>
        <div className="stat-lbl">{label}</div>
      </div>
    </div>
  )
}

/* ════════════ CLIENTS ════════════ */
function Clients({ toast }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ name: '', email: '', phone: '', address: '' })
  const [busy, setBusy] = useState(false)

  const load = () => {
    setLoading(true)
    apiFetch('/clients')
      .then(setRows)
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await apiFetch('/clients', { method: 'POST', body: JSON.stringify(f) })
      toast('Client added successfully.', 'success')
      setOpen(false)
      setF({ name: '', email: '', phone: '', address: '' })
      load()
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const del = async (id) => {
    if (!confirm('Delete this client? This cannot be undone.')) return
    try {
      await apiFetch('/clients/' + id, { method: 'DELETE' })
      toast('Client removed.', 'success')
      load()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="pane">
      <div className="pane-head">
        <h2>
          <IconUsers />
          Clients
        </h2>
        <button type="button" className="btn-add" onClick={() => setOpen(true)}>
          <IconPlus />
          Add client
        </button>
      </div>
      {loading ? (
        <div className="spin" />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Accounts</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    No clients yet. Add your first client to get started.
                  </td>
                </tr>
              )}
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>
                    <span className="av">{(r.name || '?')[0].toUpperCase()}</span>
                    {r.name}
                  </td>
                  <td>{r.email}</td>
                  <td>{r.phone || '—'}</td>
                  <td>
                    <span className="chip">{r.accounts?.length ?? 0}</span>
                  </td>
                  <td>
                    <button type="button" className="btn-icon" onClick={() => del(r.id)} title="Remove client">
                      <IconTrash />
                      <span className="sr-only">Remove client</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && (
        <Modal title="New client" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <label>
              Full name
              <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Amine El Idrissi" />
            </label>
            <label>
              Email
              <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@company.com" />
            </label>
            <label>
              Phone
              <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+212 6XX XXX XXX" />
            </label>
            <label>
              Address
              <input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} placeholder="City, country" />
            </label>
            <button type="submit" className="btn-add" disabled={busy}>
              {busy ? 'Saving…' : 'Save client'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

/* ════════════ ACCOUNTS ════════════ */
function Accounts({ toast, user }) {
  const [rows, setRows] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ client_id: '', currency: 'MAD' })
  const [busy, setBusy] = useState(false)

  const load = () => {
    setLoading(true)
    const calls = user.role === 'admin' 
      ? [apiFetch('/accounts'), apiFetch('/clients')]
      : [apiFetch('/accounts'), Promise.resolve([])]

    Promise.all(calls)
      .then(([a, c]) => {
        setRows(a)
        setClients(c)
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await apiFetch('/accounts', { method: 'POST', body: JSON.stringify(f) })
      toast('Account opened successfully.', 'success')
      setOpen(false)
      setF({ client_id: '', currency: 'MAD' })
      load()
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const statusClr = { active: '#34d399', inactive: '#fbbf24', frozen: '#60a5fa' }

  return (
    <div className="pane">
      <div className="pane-head">
        <h2>
          <IconBuilding />
          Accounts
        </h2>
        {user.role === 'admin' && (
          <button type="button" className="btn-add" onClick={() => setOpen(true)}>
            <IconPlus />
            New account
          </button>
        )}
      </div>
      {loading ? (
        <div className="spin" />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Account number</th>
                <th>Client</th>
                <th>Balance</th>
                <th>CCY</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    No accounts yet. Create an account for a client.
                  </td>
                </tr>
              )}
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>
                    <code>{r.account_number}</code>
                  </td>
                  <td>{r.client?.name || '—'}</td>
                  <td className="pos">+{parseFloat(r.balance).toLocaleString('fr-MA', { minimumFractionDigits: 2 })}</td>
                  <td>{r.currency}</td>
                  <td>
                    <span className="status-pill">
                      <span className="dot" style={{ background: statusClr[r.status] }} />
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && (
        <Modal title="New account" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <label>
              Client
              <select required value={f.client_id} onChange={(e) => setF({ ...f, client_id: e.target.value })}>
                <option value="">Select a client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Currency
              <select value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })}>
                <option>MAD</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
            </label>
            <button type="submit" className="btn-add" disabled={busy}>
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

/* ════════════ DEPOSITS ════════════ */
function Deposits({ toast, user }) {
  const [rows, setRows] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ account_id: '', amount: '', notes: '' })
  const [busy, setBusy] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([apiFetch('/deposits'), apiFetch('/accounts')])
      .then(([d, a]) => {
        setRows(d)
        setAccounts(a)
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await apiFetch('/deposits', {
        method: 'POST',
        body: JSON.stringify({ ...f, amount: parseFloat(f.amount) }),
      })
      toast('Deposit recorded.', 'success')
      setOpen(false)
      setF({ account_id: '', amount: '', notes: '' })
      load()
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pane">
      <div className="pane-head">
        <h2>
          <IconWallet />
          Deposits
        </h2>
        {user.role === 'admin' && (
          <button type="button" className="btn-add" onClick={() => setOpen(true)}>
            <IconPlus />
            New deposit
          </button>
        )}
      </div>
      {loading ? (
        <div className="spin" />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Reference</th>
                <th>Account</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    No deposits yet. Post a deposit to an active account.
                  </td>
                </tr>
              )}
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>
                    <code>{r.reference}</code>
                  </td>
                  <td>
                    <code>{r.account?.account_number}</code>
                  </td>
                  <td>{r.account?.client?.name || '—'}</td>
                  <td className="pos">
                    +{parseFloat(r.amount).toLocaleString('fr-MA', { minimumFractionDigits: 2 })} {r.currency}
                  </td>
                  <td>
                    <span className={`chip chip-${r.status}`}>{r.status}</span>
                  </td>
                  <td>{new Date(r.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && (
        <Modal title="New deposit" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <label>
              Account
              <select required value={f.account_id} onChange={(e) => setF({ ...f, account_id: e.target.value })}>
                <option value="">Select account</option>
                {accounts
                  .filter((a) => a.status === 'active')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_number} — {a.client?.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Amount
              <input required type="number" min="1" step="0.01" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} placeholder="0.00" />
            </label>
            <label>
              Notes
              <textarea rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Optional reference or memo" />
            </label>
            <button type="submit" className="btn-add" disabled={busy}>
              {busy ? 'Processing…' : 'Confirm deposit'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

/* ════════════ TRANSACTIONS ════════════ */
function Transactions({ toast }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    apiFetch('/transactions')
      .then(setRows)
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false))
  }, [])

  const meta = {
    deposit: { sym: '↓', fg: '#6ee7b7', bg: 'rgba(52,211,153,0.12)' },
    withdrawal: { sym: '↑', fg: '#fda4af', bg: 'rgba(251,113,133,0.12)' },
    transfer: { sym: '↔', fg: '#c4b5fd', bg: 'rgba(167,139,250,0.12)' },
  }

  return (
    <div className="pane">
      <div className="pane-head">
        <h2>
          <IconActivity />
          Transactions
        </h2>
      </div>
      {loading ? (
        <div className="spin" />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Account</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Balance after</th>
                <th>Description</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    No ledger activity yet. Deposits will appear here automatically.
                  </td>
                </tr>
              )}
              {rows.map((r, i) => {
                const m = meta[r.type] || meta.deposit
                const sign = r.type === 'withdrawal' ? '-' : '+'
                return (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>
                      <span className="tx-type" style={{ color: m.fg }}>
                        <span className="tx-type-badge" style={{ background: m.bg, borderColor: 'rgba(255,255,255,0.08)' }}>
                          {m.sym}
                        </span>
                        {r.type}
                      </span>
                    </td>
                    <td>
                      <code>{r.account?.account_number}</code>
                    </td>
                    <td>{r.account?.client?.name || '—'}</td>
                    <td style={{ color: m.fg, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                      {sign}
                      {parseFloat(r.amount).toLocaleString('fr-MA', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{parseFloat(r.balance_after || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 })}</td>
                    <td>{r.description || '—'}</td>
                    <td>{new Date(r.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function SmallStatIconUsers() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </svg>
  )
}

function SmallStatIconBuilding() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M9 22v-4h6v4" />
    </svg>
  )
}

function SmallStatIconWallet() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    </svg>
  )
}

function SmallStatIconTrend() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 7l-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </svg>
  )
}

/* ════════════ LOGIN ════════════ */
function Login({ onLogin, toast }) {
  const [mode, setMode] = useState('login') // 'login' | 'register' | 'forgot'
  const [f, setF] = useState({ email: '', password: '', password_confirmation: '', name: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      let res
      if (mode === 'login') {
        res = await apiFetch('/login', { method: 'POST', body: JSON.stringify({ email: f.email, password: f.password }) })
        localStorage.setItem('auth_token', res.access_token)
        localStorage.setItem('auth_user', JSON.stringify(res.user))
        onLogin(res.user)
        toast('Welcome back!', 'success')
      } else if (mode === 'register') {
        res = await apiFetch('/register', { method: 'POST', body: JSON.stringify(f) })
        localStorage.setItem('auth_token', res.access_token)
        localStorage.setItem('auth_user', JSON.stringify(res.user))
        onLogin(res.user)
        toast('Account created successfully!', 'success')
      } else {
        await apiFetch('/forgot-password', { method: 'POST', body: JSON.stringify({ email: f.email }) })
        toast('Reset link sent to your email.', 'success')
        setMode('login')
      }
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const titles = { login: 'Sign in', register: 'Create account', forgot: 'Reset password' }
  const subs = { 
    login: 'Access your banking dashboard', 
    register: 'Join AM-Bank today', 
    forgot: 'Enter your email to recover your account' 
  }

  return (
    <div className="login-screen">
      <div className="glass-panel login-card">
        <div className="login-logo-box">
          <img src={amBankLogo} alt="Logo" width={160} className="login-logo" />
        </div>
        <h2>{titles[mode]}</h2>
        <p>{subs[mode]}</p>
        
        <form className="form" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Full name
              <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="John Doe" />
            </label>
          )}
          
          <label>
            Email address
            <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@ambank.ma" />
          </label>

          {mode !== 'forgot' && (
            <label>
              Password
              <input required type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="••••••••" />
            </label>
          )}

          {mode === 'register' && (
            <label>
              Confirm password
              <input required type="password" value={f.password_confirmation} onChange={(e) => setF({ ...f, password_confirmation: e.target.value })} placeholder="••••••••" />
            </label>
          )}

          <button type="submit" className="btn-add" style={{ width: '100%', marginTop: '0.5rem' }} disabled={busy}>
            {busy ? 'Processing…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Sign up' : 'Send reset link'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <>
              <button className="auth-link" onClick={() => setMode('register')}>Don't have an account? Sign up</button>
              <button className="auth-link" onClick={() => setMode('forgot')}>Forgot password?</button>
            </>
          ) : (
            <button className="auth-link" onClick={() => setMode('login')}>Already have an account? Sign in</button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ════════════ DASHBOARD ════════════ */
function Dashboard({ user, onLogout, theme, onToggleTheme }) {
  const [tab, setTab] = useState('transactions')
  const [toastData, setToastData] = useState(null)
  const [stats, setStats] = useState({ clients: 0, accounts: 0, deposits: 0, total: 0 })
  const location = useLocation()

  // If we are at /admin but not an admin, we should probably redirect
  // But let's assume the router handles the route selection.

  const showToast = (msg, type = 'success') => setToastData({ msg, type })

  useEffect(() => {
    // If user lands on /admin, default to 'clients' tab if they are admin
    if (location.pathname === '/admin' && user.role === 'admin') {
      setTab('clients')
    }
  }, [location.pathname, user.role])

  useEffect(() => {
    if (!user) return
    const endpoints = user.role === 'admin' 
      ? [apiFetch('/clients'), apiFetch('/accounts'), apiFetch('/deposits')]
      : [Promise.resolve([]), apiFetch('/accounts'), apiFetch('/deposits')]

    Promise.all(endpoints)
      .then(([c, a, d]) =>
        setStats({
          clients: c.length,
          accounts: a.length,
          deposits: d.length,
          total: d.reduce((s, x) => s + parseFloat(x.amount), 0),
        })
      )
      .catch(() => {})
  }, [tab, user])

  const filteredTabs = TABS.filter(t => {
    if (user.role === 'admin') return true
    return ['accounts', 'deposits', 'transactions'].includes(t.key)
  })

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <div className="brand-logo-wrap">
            <img src={amBankLogo} alt="AM-Bank" className="brand-logo" width={220} height={120} />
          </div>
        </div>
        <nav>
          {filteredTabs.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`nav-btn${tab === t.key ? ' active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              <t.Icon />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div style={{ marginBottom: '10px', color: '#fff' }}>{user.name}</div>
          <button className="btn-icon" style={{ width: '100%', gap: '8px' }} onClick={onLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{user.role === 'admin' ? 'Admin Management' : `Hello, ${user.name.split(' ')[0]} 👋`}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{user.role === 'admin' ? 'Overseeing bank operations' : 'Welcome to your secure banking area'}</p>
          </div>
          <div className="topbar-meta">
            <button className="nav-btn" style={{ padding: '8px', height: 'auto', background: 'rgba(var(--accent-rgb), 0.1)', color: 'var(--accent)' }} onClick={onToggleTheme} title="Toggle Theme">
              {theme === 'dark' ? <Sparkles size={16} /> : <Zap size={16} />}
            </button>
            <span className="topbar-pill">{user.role}</span>
            <button className="nav-btn" style={{ padding: '8px 12px', height: 'auto', background: 'rgba(255,255,255,0.05)' }} onClick={onLogout}>
              <LogOut size={14} />
            </button>
          </div>
        </header>

        <div className="mobile-tabs" role="tablist" aria-label="Sections">
          <div className="mobile-tabs-track">
            {filteredTabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                className={`mobile-tab${tab === t.key ? ' active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                <span className="mobile-tab-inner">
                  <span className="mobile-tab-icon" aria-hidden>
                    <t.Icon />
                  </span>
                  <span className="mobile-tab-label">{t.short}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="stats">
          {user.role === 'admin' && <Stat Icon={SmallStatIconBuilding} label="Accounts" value={stats.accounts} variant="emerald" />}
          {user.role === 'admin' && <Stat Icon={SmallStatIconUsers} label="Clients" value={stats.clients} variant="indigo" />}
          <Stat Icon={SmallStatIconWallet} label="Deposits" value={stats.deposits} variant="amber" />
          <Stat
            Icon={SmallStatIconTrend}
            label={user.role === 'admin' ? 'Bank Volume' : 'Current Balance'}
            value={`${stats.total.toLocaleString('fr-MA', { minimumFractionDigits: 2 })} MAD`}
            variant="violet"
          />
        </div>

        {tab === 'clients' && user.role === 'admin' && <Clients toast={showToast} />}
        {tab === 'accounts' && <Accounts toast={showToast} user={user} />}
        {tab === 'deposits' && <Deposits toast={showToast} user={user} />}
        {tab === 'transactions' && <Transactions toast={showToast} />}
      </main>

      {toastData && <Toast msg={toastData.msg} type={toastData.type} onClose={() => setToastData(null)} />}
    </div>
  )
}

/* ════════════ ROOT APP ════════════ */
export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('auth_user') || 'null'))
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  const [toastData, setToastData] = useState(null)
  const showToast = (msg, type = 'success') => setToastData({ msg, type })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark')

  const handleLogout = async () => {
    try { await apiFetch('/logout', { method: 'POST' }) } catch {}
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to={user.role === 'admin' ? '/admin' : '/'} /> : 
          <div className="app app-login">
            <Login onLogin={setUser} toast={showToast} />
            {toastData && <Toast msg={toastData.msg} type={toastData.type} onClose={() => setToastData(null)} />}
          </div>
        } />

        <Route path="/admin" element={
          !user ? <Navigate to="/login" /> : 
          user.role !== 'admin' ? <Navigate to="/" /> :
          <Dashboard user={user} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme} />
        } />

        <Route path="/" element={
          !user ? <Navigate to="/login" /> : 
          user.role === 'admin' ? <Navigate to="/admin" /> :
          <Dashboard user={user} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme} />
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
