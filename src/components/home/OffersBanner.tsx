import React from 'react';
import { ArrowLeft, Percent } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface OffersBannerProps {
  onBookClick: () => void;
}

export const OffersBanner: React.FC<OffersBannerProps> = ({ onBookClick }) => {
  const { t, lang } = useApp();

  return (
    <section id="offers" className="py-12 bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-lg p-6 sm:p-10 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-subtle">

          <div className="space-y-2 ltr:text-left rtl:text-right max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/20 text-blue-200 text-xs font-semibold rounded border border-blue-400/20">
              <Percent className="w-3.5 h-3.5" />
              <span>{t('offersTag')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
              {t('offersTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              {t('offersDesc')}
            </p>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <button
              onClick={onBookClick}
              className="w-full md:w-auto bg-accent hover:bg-accent-hover text-white font-medium px-5 py-3 rounded text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>{t('offersBtn')}</span>
              <ArrowLeft className={`w-4 h-4 ${lang === 'en' ? 'rotate-180' : ''}`} />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
