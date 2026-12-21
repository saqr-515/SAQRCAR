import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { ApiError, requestPhoneLogin } from '../../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { t, lang } = useApp();
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const dialogRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await requestPhoneLogin(phone.trim());
    } catch (error) {
      const isOtpUnavailable = error instanceof ApiError && error.code === 'OTP_NOT_CONFIGURED';
      setErrorMessage(
        isOtpUnavailable
          ? (lang === 'ar'
              ? 'تسجيل الدخول غير متاح حالياً لأن خدمة رمز التحقق غير مفعّلة بعد.'
              : 'Phone login is unavailable until the verification-code service is configured.')
          : (lang === 'ar'
              ? 'تعذّر الاتصال بالخادم. حاول مرة أخرى لاحقاً.'
              : 'Could not reach the server. Please try again later.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('authTitle')}
        tabIndex={-1}
        className="relative w-full max-w-sm bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text"
      >

        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          className="absolute top-4 ltr:right-4 rtl:left-4 p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

          <div>
            <div className="mb-5 border-b border-border pb-3">
              <span className="text-xs font-semibold text-accent">{t('brandName')}</span>
              <h2 className="text-base font-bold text-text">{t('authTitle')}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="auth-phone" className="block font-semibold text-text mb-1">{t('authPhone')}</label>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2.5 rounded focus:outline-none focus:border-accent"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded bg-accent hover:bg-accent-hover text-white font-bold transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {t('authSendCode')}
              </button>
            </form>
          </div>

      </div>
    </div>
  );
};
