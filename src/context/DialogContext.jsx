import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';

const Ctx = createContext(null);

export function DialogProvider({ children }) {
  const [dlg, setDlg] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((o) => new Promise((res) => {
    resolver.current = res;
    setDlg({ open: true, ...o });
  }), []);

  const finish = (v) => {
    setDlg((d) => (d ? { ...d, open: false } : d));
    if (resolver.current) resolver.current(v);
    resolver.current = null;
  };

  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Modal
        open={!!dlg && dlg.open}
        onClose={() => finish(false)}
        title={dlg ? dlg.title : ''}
        size="sm"
        footer={dlg && (
          <>
            <Button variant="ghost" onClick={() => finish(false)}>{dlg.cancelLabel || 'Cancel'}</Button>
            <Button variant={dlg.danger ? 'danger' : 'primary'} onClick={() => finish(true)}>{dlg.confirmLabel || 'Confirm'}</Button>
          </>
        )}
      >
        {dlg && <p>{dlg.message}</p>}
      </Modal>
    </Ctx.Provider>
  );
}

export function useConfirm() {
  return useContext(Ctx);
}
