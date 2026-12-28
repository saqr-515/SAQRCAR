import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { ApiError, createServiceInquiry } from '../../services/api';

interface ServiceModalProps {
  actionType: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing' | null;
  onClose: () => void;
}

export const ServiceModal: React.FC<ServiceModalProps> = ({ actionType, onClose }) => {
  const { t, lang, settings } = useApp();
  const dialogRef = useModalAccessibility(Boolean(actionType), onClose);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: 'رام الله · الفرع الرئيسي',
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reference, setReference] = useState('');

  // Keep the selected branch valid when Dashboard settings load or change.
  useEffect(() => {
    if (settings.branches.length > 0 && !settings.branches.some((branch) => branch.nameAr === formData.location)) {
      setFormData((current) => ({ ...current, location: settings.branches[0].nameAr }));
    }
  }, [settings.branches, formData.location]);

  if (!actionType) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const result = await createServiceInquiry({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        location: formData.location,
        actionType,
        notes: formData.notes.trim() || undefined
      });
      setReference(result.reference);
      setIsSubmitted(true);
      setTimeout(() => {
        onClose();
        setIsSubmitted(false);
        setReference('');
      }, 5000);
    } catch (error) {
      const databaseMissing = error instanceof ApiError && error.code === 'DATABASE_NOT_CONFIGURED';
      setErrorMessage(
        databaseMissing
          ? (lang === 'ar' ? 'قاعدة البيانات غير مهيأة بعد، لذلك لم يتم حفظ الطلب.' : 'The database is not configured yet, so the request was not saved.')
          : (lang === 'ar' ? 'تعذّر إرسال الطلب. حاول مرة أخرى.' : 'Could not send the request. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
    switch (actionType) {
      case 'test-drive': return t('quickTitle');
      case 'quote': return t('quickQuote');
      case 'showroom': return t('quickShowrooms');
      case 'maintenance': return t('quickMaintenance');
      case 'financing': return t('quickCalculator');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={getTitle()} tabIndex={-1} className="relative w-full max-w-md bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text">

        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          className="absolute top-4 ltr:right-4 rtl:left-4 p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-text">{t('serviceSuccessTitle')}</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              {t('serviceSuccessDesc')}
            </p>
            {reference && (
              <p className="text-xs font-bold text-text" dir="ltr">{reference}</p>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-5 border-b border-border pb-3">
              <span className="text-xs font-semibold text-accent">{t('serviceConcierge')}</span>
              <h2 className="text-lg font-bold text-text">{getTitle()}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="service-full-name" className="block font-semibold text-text mb-1">{t('serviceFullName')}</label>
                <input
                  id="service-full-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="..."
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="service-phone" className="block font-semibold text-text mb-1">{t('servicePhone')}</label>
                <input
                  id="service-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="service-branch" className="block font-semibold text-text mb-1">{t('serviceBranch')}</label>
                <select
                  id="service-branch"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-bg border border-border text-text px-3 py-2 rounded focus:outline-none focus:border-accent"
                >
                  {settings.branches.map((branch) => (
                    <option key={`${branch.nameAr}-${branch.nameEn}`} value={branch.nameAr}>
                      {branch.nameAr} ({branch.nameEn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="service-notes" className="block font-semibold text-text mb-1">{t('serviceNotes')}</label>
                <textarea
                  id="service-notes"
                  rows={3}
                  placeholder="..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted p-2 rounded focus:outline-none focus:border-accent"
                ></textarea>
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errorMessage}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-text font-medium transition-colors"
                >
                  {t('bookingCancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded bg-accent hover:bg-accent-hover text-white font-bold transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {t('serviceSend')}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};
