import { Clock, Layers, X, ChevronRight, Trash2 } from 'lucide-react'

export default function ScanHistoryPanel({ scans, activeScanIndex, onSelect, onRemove, scanning }) {
    if (scans.length === 0) {
        return (
            <div className="scan-history">
                <div className="scan-history-header">
                    <Layers size={12} />
                    <span>Scan Stack</span>
                    <span className="scan-history-count">0</span>
                </div>
                <div className="scan-history-empty">
                    Run scans to build your stack
                </div>
            </div>
        )
    }

    return (
        <div className="scan-history">
            <div className="scan-history-header">
                <Layers size={12} />
                <span>Scan Stack</span>
                <span className="scan-history-count">{scans.length}</span>
            </div>
            <div className="scan-history-list">
                {/* All Combined view */}
                <button
                    className={`scan-history-item ${activeScanIndex === -1 ? 'active' : ''}`}
                    onClick={() => onSelect(-1)}
                >
                    <div className="scan-history-item-icon combined">
                        <Layers size={10} />
                    </div>
                    <div className="scan-history-item-info">
                        <div className="scan-history-item-name">All Combined</div>
                        <div className="scan-history-item-meta">{scans.length} scans merged</div>
                    </div>
                </button>

                {/* Individual scans (newest first) */}
                {[...scans].reverse().map((scan, ri) => {
                    const realIndex = scans.length - 1 - ri
                    return (
                        <button
                            key={scan.id}
                            className={`scan-history-item ${activeScanIndex === realIndex ? 'active' : ''}`}
                            onClick={() => onSelect(realIndex)}
                        >
                            <div className={`scan-history-item-icon ${scan.status || 'done'}`}>
                                {scan.status === 'running'
                                    ? <span className="spinner" style={{ width: 10, height: 10 }} />
                                    : <ChevronRight size={10} />
                                }
                            </div>
                            <div className="scan-history-item-info">
                                <div className="scan-history-item-name">
                                    {scan.profileName || 'Custom'}{' '}
                                    <span className="scan-history-item-target">→ {scan.target}</span>
                                </div>
                                <div className="scan-history-item-meta">
                                    <Clock size={9} />
                                    {new Date(scan.timestamp).toLocaleTimeString()}
                                    {scan.hosts?.length > 0 && (
                                        <span className="scan-history-hosts"> · {scan.hosts.length} host{scan.hosts.length !== 1 ? 's' : ''}</span>
                                    )}
                                </div>
                            </div>
                            {!scanning && (
                                <button
                                    className="scan-history-remove"
                                    onClick={e => { e.stopPropagation(); onRemove(scan.id) }}
                                    title="Remove from stack"
                                >
                                    <Trash2 size={10} />
                                </button>
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
