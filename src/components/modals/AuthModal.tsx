import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { t } = useApp();
  if (!isOpen) return null;

  const [phone, setPhone] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => {
      onClose();
      setIsSent(false);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-sm bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text">

        <button
          onClick={onClose}
          className="absolute top-4 ltr:right-4 rtl:left-4 p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSent ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-text">{t('authSuccessTitle')}</h3>
            <p className="text-xs text-text-muted">{t('authSuccessDesc')}</p>
          </div>
        ) : (
          <div>
            <div className="mb-5 border-b border-border pb-3">
              <span className="text-xs font-semibold text-accent">{t('brandName')}</span>
              <h2 className="text-base font-bold text-text">{t('authTitle')}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-text mb-1">{t('authPhone')}</label>
                <input
                  type="tel"
                  required
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2.5 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-accent hover:bg-accent-hover text-white font-bold transition-colors shadow-sm"
              >
                {t('authSendCode')}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
