import { useState, useEffect } from 'react'
import { Save, FolderOpen, FilePlus, Trash2, X, Edit3, Check } from 'lucide-react'

export default function SessionManager({ onClose, onLoad, onNew, onSave, currentSessionId, currentSessionName, setSessionName }) {
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)
    const [saveName, setSaveName] = useState(currentSessionName)
    const [editingId, setEditingId] = useState(null)
    const [editName, setEditName] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchSessions()
    }, [])

    const fetchSessions = async () => {
        setLoading(true)
        try {
            const resp = await fetch('/api/sessions')
            setSessions(await resp.json())
        } catch { setSessions([]) }
        setLoading(false)
    }

    const handleSave = async () => {
        setSaving(true)
        await onSave(saveName)
        await fetchSessions()
        setSaving(false)
    }

    const handleDelete = async (id) => {
        await fetch(`/api/sessions/${id}`, { method: 'DELETE' })
        await fetchSessions()
    }

    const handleRename = async (id) => {
        await fetch(`/api/sessions/${id}/name`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: editName })
        })
        setEditingId(null)
        await fetchSessions()
    }

    const handleLoad = (id) => {
        onLoad(id)
        onClose()
    }

    const handleNew = () => {
        onNew()
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box session-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-title">
                    <FolderOpen size={16} /> Session Manager
                    <div style={{ flex: 1 }} />
                    <button className="btn-icon" onClick={onClose}><X size={14} /></button>
                </div>

                {/* Save current session */}
                <div className="session-save-section">
                    <div className="form-label">Save Current Session</div>
                    <div className="session-save-row">
                        <input
                            className="form-input"
                            value={saveName}
                            onChange={e => setSaveName(e.target.value)}
                            placeholder="Session name…"
                        />
                        <button className="btn btn-scan" onClick={handleSave} disabled={saving || !saveName.trim()}>
                            <Save size={12} /> {saving ? 'Saving…' : 'Save'}
                        </button>
                    </div>
                </div>

                <hr className="session-divider" />

                {/* Saved sessions list */}
                <div className="form-label" style={{ marginBottom: 8 }}>Saved Sessions</div>

                {loading ? (
                    <div className="text-muted" style={{ padding: 12, textAlign: 'center' }}>Loading…</div>
                ) : sessions.length === 0 ? (
                    <div className="text-muted" style={{ padding: 12, textAlign: 'center' }}>No saved sessions yet</div>
                ) : (
                    <div className="session-list">
                        {sessions.map(s => (
                            <div key={s.id} className={`session-item ${s.id === currentSessionId ? 'current' : ''}`}>
                                <div className="session-item-info">
                                    {editingId === s.id ? (
                                        <div className="session-edit-row">
                                            <input
                                                className="form-input"
                                                value={editName}
                                                onChange={e => setEditName(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && handleRename(s.id)}
                                                autoFocus
                                                style={{ fontSize: 12, padding: '3px 6px' }}
                                            />
                                            <button className="btn-icon" onClick={() => handleRename(s.id)}><Check size={12} /></button>
                                            <button className="btn-icon" onClick={() => setEditingId(null)}><X size={12} /></button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="session-item-name">
                                                {s.name}
                                                {s.id === currentSessionId && <span className="session-current-badge">Active</span>}
                                            </div>
                                            <div className="session-item-meta">
                                                {s.scanCount} scan{s.scanCount !== 1 ? 's' : ''} ·{' '}
                                                {s.hostCount} host{s.hostCount !== 1 ? 's' : ''} ·{' '}
                                                {s.networks?.join(', ') || 'no targets'} ·{' '}
                                                {new Date(s.updatedAt).toLocaleDateString()}
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="session-item-actions">
                                    {editingId !== s.id && (
                                        <>
                                            <button className="btn btn-ghost" onClick={() => handleLoad(s.id)} title="Load">
                                                <FolderOpen size={11} /> Load
                                            </button>
                                            <button className="btn-icon" onClick={() => { setEditingId(s.id); setEditName(s.name) }} title="Rename">
                                                <Edit3 size={11} />
                                            </button>
                                            <button className="btn-icon" style={{ color: 'var(--red)' }} onClick={() => handleDelete(s.id)} title="Delete">
                                                <Trash2 size={11} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <hr className="session-divider" />

                <div className="modal-actions">
                    <button className="btn btn-ghost" onClick={handleNew}>
                        <FilePlus size={12} /> New Empty Session
                    </button>
                </div>
            </div>
        </div>
    )
}
