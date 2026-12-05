import React, { useEffect } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  Check,
  Info,
  X,
} from 'lucide-react';

export function IconButton({ label, children, onClick, className = '', type = 'button', disabled = false }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`icon-button ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function PageHeading({ eyebrow, title, description, action, onAction, actionIcon: ActionIcon, actionVariant = 'button-dark' }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && (
        <button className={`button ${actionVariant}`} onClick={onAction}>
          {ActionIcon && <ActionIcon size={16} />}
          {action}
        </button>
      )}
    </div>
  );
}

export function StatCard({ label, value, delta, icon: Icon, tone = 'green', subline, deltaTone }) {
  const direction = deltaTone || (String(delta || '').startsWith('+') ? 'up' : String(delta || '').startsWith('-') ? 'down' : 'neutral');
  const DeltaIcon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : null;
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={18} strokeWidth={1.9} />
      </div>
      <div className="stat-label">
        {label}
        {subline && <span className="tiny-info" title={subline}>i</span>}
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-footer">
        {delta && (
          <span className={`change ${direction}`}>
            {DeltaIcon && <DeltaIcon size={13} />}
            {delta}
          </span>
        )}
        {subline && <span>{subline}</span>}
      </div>
    </article>
  );
}

export function StatusPill({ status }) {
  return (
    <span className={`status-pill ${String(status).toLowerCase().replaceAll(' ', '-')}`}>
      <i />
      {status}
    </span>
  );
}

export function EmptyState({ emoji = '🥐', title, description, action, onAction }) {
  return (
    <div className="empty-state">
      <span className="empty-emoji">{emoji}</span>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action && (
        <button className="button button-dark" onClick={onAction}>
          {action} <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

export function Modal({ eyebrow, title, onClose, children, footer, actions, size = '', className = '' }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section className={`modal ${size} ${className}`} role="dialog" aria-modal="true" aria-label={title || eyebrow || 'Dialog'}>
        {(title || eyebrow || actions) && (
          <header className="modal-head">
            <div>
              {eyebrow && <span className="modal-eyebrow">{eyebrow}</span>}
              {title && <h2>{title}</h2>}
            </div>
            <div className="modal-head-actions">
              {actions}
              <IconButton label="Close" onClick={onClose}><X size={18} /></IconButton>
            </div>
          </header>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </section>
    </div>
  );
}

export function Toast({ toast, onClose }) {
  if (!toast?.message) return null;
  const ToastIcon = toast.type === 'error' ? AlertTriangle : toast.type === 'info' ? Info : Check;
  return (
    <div className={`toast ${toast.type || 'success'}`} role="status">
      <span className="toast-icon"><ToastIcon size={15} /></span>
      <span className="toast-message">{toast.message}</span>
      <button aria-label="Dismiss notification" onClick={onClose}><X size={15} /></button>
    </div>
  );
}

export function ConfirmDialog({ config, onClose }) {
  if (!config) return null;
  const tone = config.tone || 'default';
  return (
    <Modal
      eyebrow="PLEASE CONFIRM"
      title={config.title}
      onClose={onClose}
      size="modal-small"
      footer={(
        <>
          <button className="button button-light" onClick={onClose}>Cancel</button>
          <button
            className={`button ${tone === 'danger' ? 'button-danger' : 'button-dark'}`}
            onClick={() => {
              config.onConfirm?.();
              onClose();
            }}
          >
            {config.confirmLabel || 'Confirm'}
          </button>
        </>
      )}
    >
      <p className="confirm-copy">{config.message}</p>
    </Modal>
  );
}

export function Field({ label, hint, className = '', children }) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
