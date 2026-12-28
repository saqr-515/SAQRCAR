import React, { useEffect, useState } from 'react';
import { Car } from '../../types/car';
import { X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { ApiError, createBooking } from '../../services/api';

interface BookingModalProps {
  car: Car | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ car, onClose, onSuccess }) => {
  const { t, lang, settings } = useApp();
  const dialogRef = useModalAccessibility(Boolean(car), onClose);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    pickupLocation: 'رام الله · الفرع الرئيسي',
    notes: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reference, setReference] = useState('');

  // Keep the selected branch valid when Dashboard settings load or change.
  useEffect(() => {
    if (settings.branches.length > 0 && !settings.branches.some((branch) => branch.nameAr === formData.pickupLocation)) {
      setFormData((current) => ({ ...current, pickupLocation: settings.branches[0].nameAr }));
    }
  }, [settings.branches, formData.pickupLocation]);

  if (!car) return null;

  const carName = lang === 'en' ? car.nameEn : car.nameAr;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const result = await createBooking({
        carId: car.id,
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        pickupLocation: formData.pickupLocation,
        notes: formData.notes.trim() || undefined
      });
      setReference(result.reference);
      setIsSubmitted(true);
      setTimeout(() => {
        onSuccess();
        setIsSubmitted(false);
        setReference('');
      }, 5000);
    } catch (error) {
      const databaseMissing = error instanceof ApiError && error.code === 'DATABASE_NOT_CONFIGURED';
      setErrorMessage(
        databaseMissing
          ? (lang === 'ar' ? 'قاعدة البيانات غير مهيأة بعد، لذلك لم يتم حفظ طلب الحجز.' : 'The database is not configured yet, so the booking request was not saved.')
          : (lang === 'ar' ? 'تعذّر إرسال طلب الحجز. حاول مرة أخرى.' : 'Could not send the booking request. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t('bookingTitle')} tabIndex={-1} className="relative w-full max-w-lg bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text">

        {/* Close Button */}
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
            <h3 className="text-lg font-bold text-text">{t('bookingSuccessTitle')}</h3>
            <p className="text-xs text-text-muted max-w-sm mx-auto leading-relaxed">
              {t('bookingSuccessDesc')}
            </p>
            {reference && (
              <p className="text-xs font-bold text-text" dir="ltr">{reference}</p>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-5 border-b border-border pb-3">
              <span className="text-xs font-semibold text-accent">{t('bookingTitle')}</span>
              <h2 className="text-lg font-bold text-text">{carName}</h2>
              <p className="text-xs text-text-muted mt-0.5 tabular-nums">
                {t('cardTotalPrice')}: <span className="font-semibold text-text">{car.price.toLocaleString()} {t('cardTotalCurrency')}</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="booking-full-name" className="block font-semibold text-text mb-1">{t('bookingFullName')}</label>
                <input
                  id="booking-full-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Ahmad Mohammad"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="booking-phone" className="block font-semibold text-text mb-1">{t('bookingPhone')}</label>
                <input
                  id="booking-phone"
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
                <label htmlFor="booking-branch" className="block font-semibold text-text mb-1">{t('bookingBranch')}</label>
                <select
                  id="booking-branch"
                  value={formData.pickupLocation}
                  onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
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
                <label htmlFor="booking-notes" className="block font-semibold text-text mb-1">{t('bookingNotes')}</label>
                <textarea
                  id="booking-notes"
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
                  {t('bookingConfirm')}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};
