import React, { useState } from 'react';
import { Car } from '../../types/car';
import { X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BookingModalProps {
  car: Car | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ car, onClose, onSuccess }) => {
  const { t, lang } = useApp();
  if (!car) return null;

  const carName = lang === 'en' ? car.nameEn : car.nameAr;

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    pickupLocation: 'فرع الرياض الرئيسي - طريق الملك فهد',
    notes: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      onSuccess();
      setIsSubmitted(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text">

        {/* Close Button */}
        <button
          onClick={onClose}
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
                <label className="block font-semibold text-text mb-1">{t('bookingFullName')}</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Abdullah Al-Otaibi"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">{t('bookingPhone')}</label>
                <input
                  type="tel"
                  required
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">{t('bookingBranch')}</label>
                <select
                  value={formData.pickupLocation}
                  onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                  className="w-full bg-bg border border-border text-text px-3 py-2 rounded focus:outline-none focus:border-accent"
                >
                  <option value="فرع الرياض الرئيسي - طريق الملك فهد">الرياض - طريق الملك فهد (Riyadh)</option>
                  <option value="فرع جدة النموذجي - الكورنيش">جدة - الكورنيش (Jeddah)</option>
                  <option value="فرع الظهران - الخبر">الخبر - الظهران (Khobar)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">{t('bookingNotes')}</label>
                <textarea
                  rows={3}
                  placeholder="..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted p-2 rounded focus:outline-none focus:border-accent"
                ></textarea>
              </div>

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
                  className="px-5 py-2 rounded bg-accent hover:bg-accent-hover text-white font-bold transition-colors shadow-sm"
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
