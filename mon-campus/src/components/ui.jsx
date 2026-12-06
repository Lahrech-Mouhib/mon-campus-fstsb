import { X } from 'lucide-react';

export function Modal({ title, description, onClose, children, footer, wide = false }) {
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${wide ? '' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Fermer" style={{ margin: '-4px -4px 0 0' }}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && <div className="empty-state-icon"><Icon size={28} /></div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    actif: { label: 'Actif', cls: 'badge-green' },
    deplace: { label: 'Déplacé', cls: 'badge-amber' },
    annule: { label: 'Annulé', cls: 'badge-red' },
  };
  const s = map[status] || { label: status, cls: 'badge-gray' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

export function CategoryBadge({ category }) {
  const map = {
    'Scolarité': 'badge-blue',
    'Club': 'badge-green',
    'Événement': 'badge-amber',
    'Urgent': 'badge-red',
  };
  return <span className={`badge ${map[category] || 'badge-gray'}`}>{category}</span>;
}
