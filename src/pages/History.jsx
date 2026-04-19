import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Stethoscope,
  ChevronRight,
  Clock,
  Trash2,
  FolderOpen,
  Search,
  Filter,
  FileText,
  X,
} from 'lucide-react';
import {
  loadHistory,
  clearAllHistory,
  removeFromHistory,
  formatRelativeDate,
  formatFullDate,
} from '../data/mockHistory';

const FILTER_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: 'student', label: 'Student' },
  { key: 'medical', label: 'Medical' },
];

export default function History() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // Derived filtered + searched list
  const filteredHistory = useMemo(() => {
    let items = history;
    if (filter !== 'all') {
      items = items.filter((item) => item.type === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (item) =>
          item.fileName.toLowerCase().includes(q) ||
          (item.preview && item.preview.toLowerCase().includes(q))
      );
    }
    return items;
  }, [history, filter, search]);

  // Stats
  const totalStudent = history.filter((h) => h.type === 'student').length;
  const totalMedical = history.filter((h) => h.type === 'medical').length;

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000); // auto-reset after 3s
      return;
    }
    setHistory(clearAllHistory());
    setConfirmClear(false);
  };

  const handleRemoveItem = (e, id) => {
    e.stopPropagation();
    setHistory(removeFromHistory(id));
  };

  return (
    <div className="history-page">
      {/* ─── HEADER ─── */}
      <div className="history-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="badge badge-neutral" style={{ marginBottom: 'var(--space-sm)' }}>
            <Clock size={12} />
            Recent Activity
          </div>
          <h1 className="page-title">Analysis History</h1>
          <p className="page-subtitle">
            Browse your previous analyses. Click any entry to view full results.
          </p>
        </div>

        {history.length > 0 && (
          <button
            className={`btn btn-sm ${confirmClear ? 'btn-danger' : 'btn-ghost'}`}
            onClick={handleClearAll}
          >
            <Trash2 size={14} />
            {confirmClear ? 'Confirm clear?' : 'Clear All'}
          </button>
        )}
      </div>

      {/* ─── STATS BAR ─── */}
      {history.length > 0 && (
        <div className="history-stats-bar">
          <div className="history-stat-chip">
            <FileText size={14} />
            <span>{history.length} total</span>
          </div>
          <div className="history-stat-chip student">
            <BookOpen size={14} />
            <span>{totalStudent} student</span>
          </div>
          <div className="history-stat-chip medical">
            <Stethoscope size={14} />
            <span>{totalMedical} medical</span>
          </div>
        </div>
      )}

      {/* ─── SEARCH + FILTER BAR ─── */}
      {history.length > 0 && (
        <div className="history-toolbar">
          <div className="history-search">
            <Search size={16} className="history-search-icon" />
            <input
              type="text"
              placeholder="Search by filename or content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="history-search-input"
            />
            {search && (
              <button className="history-search-clear" onClick={() => setSearch('')}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="history-filters">
            <Filter size={14} className="text-muted" />
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                className={`history-filter-btn ${filter === opt.key ? 'active' : ''}`}
                onClick={() => setFilter(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── LIST ─── */}
      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FolderOpen size={28} />
          </div>
          <p className="empty-state-title">No analyses yet</p>
          <p>Upload an image to get started — your results will appear here.</p>
          <button className="btn btn-primary mt-lg" onClick={() => navigate('/')}>
            Go to Home
          </button>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Search size={28} />
          </div>
          <p className="empty-state-title">No matching results</p>
          <p>Try adjusting your search or filter.</p>
          <button
            className="btn btn-outline mt-lg"
            onClick={() => { setSearch(''); setFilter('all'); }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="history-list">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="history-item"
              onClick={() => navigate(`/results/${item.id}?type=${item.type}`)}
            >
              <div className={`history-item-icon ${item.type}`}>
                {item.type === 'medical' ? <Stethoscope size={20} /> : <BookOpen size={20} />}
              </div>

              <div className="history-item-content">
                <div className="history-item-title-row">
                  <span className="history-item-title">{item.fileName}</span>
                  <span className={`badge ${item.type === 'medical' ? 'badge-medical' : 'badge-accent'}`}>
                    {item.type === 'medical' ? 'Medical' : 'Student'}
                  </span>
                </div>

                {item.preview && (
                  <p className="history-item-preview">{item.preview}</p>
                )}

                <div className="history-item-meta">
                  <span title={formatFullDate(item.date)}>
                    <Clock size={12} /> {formatRelativeDate(item.date)}
                  </span>
                  {item.status && (
                    <span className="history-item-status completed">
                      ● {item.status}
                    </span>
                  )}
                </div>
              </div>

              <div className="history-item-actions">
                <button
                  className="history-item-remove"
                  onClick={(e) => handleRemoveItem(e, item.id)}
                  title="Remove from history"
                >
                  <X size={14} />
                </button>
                <ChevronRight size={18} className="history-item-arrow" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
