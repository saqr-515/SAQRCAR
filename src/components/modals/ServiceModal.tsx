import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ServiceModalProps {
  actionType: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing' | null;
  onClose: () => void;
}

export const ServiceModal: React.FC<ServiceModalProps> = ({ actionType, onClose }) => {
  const { t } = useApp();
  if (!actionType) return null;

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: 'Riyadh Branch - King Fahd Rd',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
      setIsSubmitted(false);
    }, 2000);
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
      <div className="relative w-full max-w-md bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 p-6 text-text">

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
            <h3 className="text-base font-bold text-text">{t('serviceSuccessTitle')}</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              {t('serviceSuccessDesc')}
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-5 border-b border-border pb-3">
              <span className="text-xs font-semibold text-accent">{t('serviceConcierge')}</span>
              <h2 className="text-lg font-bold text-text">{getTitle()}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-text mb-1">{t('serviceFullName')}</label>
                <input
                  type="text"
                  required
                  placeholder="..."
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-bg border border-border text-text placeholder-text-muted px-3 py-2 rounded focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">{t('servicePhone')}</label>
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
                <label className="block font-semibold text-text mb-1">{t('serviceBranch')}</label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-bg border border-border text-text px-3 py-2 rounded focus:outline-none focus:border-accent"
                >
                  <option value="Riyadh Branch - King Fahd Rd">الرياض - طريق الملك فهد</option>
                  <option value="Jeddah Branch - Corniche">جدة - الكورنيش</option>
                  <option value="Khobar Branch - Dhahran">الخبر - الظهران</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">{t('serviceNotes')}</label>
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
