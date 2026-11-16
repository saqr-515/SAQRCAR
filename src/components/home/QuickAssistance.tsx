import React from 'react';
import { Calculator, MapPin, Wrench, CreditCard } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface QuickAssistanceProps {
  onOpenService: (actionType: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing') => void;
}

export const QuickAssistance: React.FC<QuickAssistanceProps> = ({ onOpenService }) => {
  const { t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
      <div className="bg-surface rounded-lg border border-border shadow-card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="ltr:text-left rtl:text-right">
            <h3 className="text-sm font-bold text-text">{t('quickTitle')}</h3>
            <p className="text-xs text-text-muted mt-0.5">{t('quickDesc')}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto">
            <button
              onClick={() => onOpenService('quote')}
              className="flex items-center justify-center gap-2 bg-bg hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white text-text border border-border px-3 py-2 rounded text-xs font-medium transition-colors"
            >
              <Calculator className="w-3.5 h-3.5 text-accent" />
              <span>{t('quickQuote')}</span>
            </button>

            <button
              onClick={() => onOpenService('showroom')}
              className="flex items-center justify-center gap-2 bg-bg hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white text-text border border-border px-3 py-2 rounded text-xs font-medium transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span>{t('quickShowrooms')}</span>
            </button>

            <button
              onClick={() => onOpenService('maintenance')}
              className="flex items-center justify-center gap-2 bg-bg hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white text-text border border-border px-3 py-2 rounded text-xs font-medium transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-accent" />
              <span>{t('quickMaintenance')}</span>
            </button>

            <button
              onClick={() => onOpenService('financing')}
              className="flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-3 py-2 rounded text-xs font-medium transition-colors shadow-sm hover:text-white"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>{t('quickCalculator')}</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
