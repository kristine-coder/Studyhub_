import { createContext, useContext, useEffect, useRef, useState } from 'react';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);
  const confirmBtnRef = useRef(null);

  function confirm({
    title = 'Are you sure?',
    message = 'This action cannot be undone.',
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    danger = true,
  } = {}) {
    return new Promise((resolve) => {
      resolver.current = resolve;
      setDialog({ title, message, confirmLabel, cancelLabel, danger });
    });
  }

  function close(result) {
    setDialog(null);
    resolver.current?.(result);
    resolver.current = null;
  }

  useEffect(() => {
    if (!dialog) return undefined;
    confirmBtnRef.current?.focus();
    function onKey(e) {
      if (e.key === 'Escape') close(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="confirm-overlay" role="presentation" onClick={() => close(false)}>
          <div
            className="confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`confirm-icon ${dialog.danger ? 'danger' : ''}`} aria-hidden="true">
              !
            </div>
            <h2 id="confirm-title">{dialog.title}</h2>
            <p id="confirm-message">{dialog.message}</p>
            <div className="confirm-actions">
              <button type="button" className="btn secondary" onClick={() => close(false)}>
                {dialog.cancelLabel}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                className={`btn ${dialog.danger ? 'danger' : ''}`}
                onClick={() => close(true)}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error('useConfirm must be used inside ConfirmProvider');
  }
  return confirm;
}
