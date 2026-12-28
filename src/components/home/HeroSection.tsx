import React from 'react';
import { ArrowLeft, Car, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface HeroSectionProps {
  onExploreClick: () => void;
  onOffersClick?: () => void;
  onOpenTestDrive?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreClick, onOffersClick }) => {
  const { t, lang, settings } = useApp();

  return (
    <section className="relative bg-slate-900 text-white overflow-hidden py-20 lg:py-28">
      {/* Background Hero Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1920&auto=format&fit=crop"
          alt="SAQR Cars Showroom"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-slate-900/30"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl space-y-6">

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded text-xs font-semibold text-blue-200 border border-white/15">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>{t('heroBadge')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
            {t('heroTitle')}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl">
            {t('heroDesc')}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onExploreClick}
              className="bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3.5 rounded-lg text-xs transition-colors shadow-sm flex items-center gap-2 hover:text-white"
            >
              <Car className="w-4 h-4" />
              <span>{t('heroExploreBtn')}</span>
              <ArrowLeft className={`w-4 h-4 ${lang === 'en' ? 'rotate-180' : ''}`} />
            </button>

            {onOffersClick && (
              <button
                onClick={onOffersClick}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3.5 rounded-lg text-xs transition-colors border border-white/20 backdrop-blur-sm hover:text-white"
              >
                {t('heroOffersBtn')}
              </button>
            )}
          </div>

        </div>

        {/* Quick Stats Bar */}
        <div className="mt-12 flex flex-wrap items-center gap-6 text-xs text-slate-300 border-t border-white/15 pt-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>{lang === 'ar' ? settings.heroStatAr : settings.heroStatEn}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            <span>{t('heroStat2')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>{t('heroStat3')}</span>
          </div>
        </div>

      </div>
    </section>
  );
};
