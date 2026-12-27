import { useState, useMemo } from 'react'
import { Search, Monitor, Shield, Clock, ChevronDown, ChevronUp } from 'lucide-react'

export default function HostsViewer({ hosts, scans, onSelectHost }) {
    const [search, setSearch] = useState('')
    const [sortKey, setSortKey] = useState('ip')
    const [sortDir, setSortDir] = useState('asc')
    const [expandedIp, setExpandedIp] = useState(null)

    const filtered = useMemo(() => {
        let list = hosts.filter(h => {
            if (!search) return true
            const q = search.toLowerCase()
            return (h.ip || '').toLowerCase().includes(q)
                || (h.hostname || '').toLowerCase().includes(q)
                || (h.os || '').toLowerCase().includes(q)
                || (h.ports || []).some(p => p.service?.toLowerCase().includes(q) || String(p.port).includes(q))
        })

        list.sort((a, b) => {
            let va, vb
            switch (sortKey) {
                case 'ip':
                    // Sort IPs numerically
                    va = (a.ip || '').split('.').map(n => n.padStart(3, '0')).join('.')
                    vb = (b.ip || '').split('.').map(n => n.padStart(3, '0')).join('.')
                    break
                case 'ports':
                    va = (a.ports || []).filter(p => p.state === 'open').length
                    vb = (b.ports || []).filter(p => p.state === 'open').length
                    break
                case 'scans':
                    va = (a._scanIds || []).length
                    vb = (b._scanIds || []).length
                    break
                case 'lastSeen':
                    va = a._lastScanned || ''
                    vb = b._lastScanned || ''
                    break
                default:
                    va = a[sortKey] || ''
                    vb = b[sortKey] || ''
            }
            return sortDir === 'asc'
                ? (va > vb ? 1 : va < vb ? -1 : 0)
                : (va < vb ? 1 : va > vb ? -1 : 0)
        })

        return list
    }, [hosts, search, sortKey, sortDir])

    const toggleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        else { setSortKey(key); setSortDir('asc') }
    }

    const SortIcon = ({ col }) => {
        if (sortKey !== col) return null
        return sortDir === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />
    }

    if (hosts.length === 0) {
        return (
            <div className="empty-state">
                <Monitor size={32} />
                <div>No hosts discovered yet</div>
                <div className="text-sm text-muted">Run scans to discover hosts</div>
            </div>
        )
    }

    return (
        <div className="hosts-viewer">
            <div className="hosts-viewer-toolbar">
                <div className="hosts-viewer-search">
                    <Search size={13} />
                    <input
                        type="text"
                        placeholder="Filter by IP, hostname, OS, service, port..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="hosts-viewer-stats">
                    <span>{filtered.length} host{filtered.length !== 1 ? 's' : ''}</span>
                    <span className="text-muted">·</span>
                    <span className="text-green">{filtered.filter(h => h.status === 'up').length} up</span>
                    <span className="text-muted">·</span>
                    <span>{filtered.reduce((sum, h) => sum + (h.ports || []).filter(p => p.state === 'open').length, 0)} open ports</span>
                </div>
            </div>

            <div className="data-table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th onClick={() => toggleSort('ip')} style={{ cursor: 'pointer' }}>
                                IP <SortIcon col="ip" />
                            </th>
                            <th onClick={() => toggleSort('hostname')} style={{ cursor: 'pointer' }}>
                                Hostname <SortIcon col="hostname" />
                            </th>
                            <th>Status</th>
                            <th onClick={() => toggleSort('ports')} style={{ cursor: 'pointer' }}>
                                Open Ports <SortIcon col="ports" />
                            </th>
                            <th onClick={() => toggleSort('os')} style={{ cursor: 'pointer' }}>
                                OS <SortIcon col="os" />
                            </th>
                            <th onClick={() => toggleSort('scans')} style={{ cursor: 'pointer' }}>
                                Scans <SortIcon col="scans" />
                            </th>
                            <th onClick={() => toggleSort('lastSeen')} style={{ cursor: 'pointer' }}>
                                Last Seen <SortIcon col="lastSeen" />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(host => {
                            const openPorts = (host.ports || []).filter(p => p.state === 'open')
                            const isExpanded = expandedIp === host.ip
                            return (
                                <>
                                    <tr
                                        key={host.ip}
                                        className="hosts-viewer-row"
                                        onClick={() => onSelectHost(host)}
                                    >
                                        <td className="text-mono" style={{ fontWeight: 600 }}>{host.ip}</td>
                                        <td>{host.hostname || <span className="text-muted">—</span>}</td>
                                        <td>
                                            <span className={`host-badge badge-${host.status === 'up' ? 'up' : 'closed'}`}>
                                                {host.status || 'unknown'}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`hosts-viewer-ports ${openPorts.length > 0 ? 'has-ports' : ''}`}
                                                onClick={e => { e.stopPropagation(); setExpandedIp(isExpanded ? null : host.ip) }}
                                            >
                                                {openPorts.length}
                                                {openPorts.length > 0 && (isExpanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />)}
                                            </span>
                                        </td>
                                        <td className="text-sm">{host.os || <span className="text-muted">—</span>}</td>
                                        <td className="text-sm">{(host._scanIds || []).length}×</td>
                                        <td className="text-sm">
                                            {host._lastScanned ? new Date(host._lastScanned).toLocaleTimeString() : '—'}
                                        </td>
                                    </tr>
                                    {isExpanded && openPorts.length > 0 && (
                                        <tr key={`${host.ip}-ports`} className="hosts-viewer-expanded">
                                            <td colSpan={7}>
                                                <div className="hosts-viewer-port-list">
                                                    {openPorts.map(p => (
                                                        <div key={`${p.port}/${p.protocol}`} className="hosts-viewer-port-chip">
                                                            <span className="port-state-open">{p.port}</span>
                                                            <span className="text-muted">/{p.protocol}</span>
                                                            {p.service && <span>{p.service}</span>}
                                                            {p.product && <span className="text-muted text-sm">{p.product} {p.version || ''}</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
