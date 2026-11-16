import React from 'react';
import { servicesData } from '../../data/services';
import { Car, CreditCard, MapPin, Wrench, ShieldCheck, ArrowUpLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ServicesSectionProps {
  onOpenService: (actionType: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing') => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onOpenService }) => {
  const { t, lang } = useApp();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Car': return <Car className="w-5 h-5 text-accent" />;
      case 'CreditCard': return <CreditCard className="w-5 h-5 text-accent" />;
      case 'MapPin': return <MapPin className="w-5 h-5 text-accent" />;
      case 'Wrench': return <Wrench className="w-5 h-5 text-accent" />;
      default: return <ShieldCheck className="w-5 h-5 text-accent" />;
    }
  };

  return (
    <section id="services" className="py-16 bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-semibold text-accent uppercase tracking-wider">{t('servicesTag')}</span>
          <h2 className="text-2xl font-bold text-text mt-1">{t('servicesTitle')}</h2>
          <p className="text-xs sm:text-sm text-text-muted mt-2 leading-relaxed">
            {t('servicesDesc')}
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {servicesData.map((srv) => {
            const title = lang === 'en' ? srv.titleEn : srv.titleAr;
            const desc = lang === 'en' ? srv.descriptionEn : srv.descriptionAr;

            return (
              <div
                key={srv.id}
                onClick={() => onOpenService(srv.actionType as any)}
                className="bg-bg p-5 rounded-lg border border-border card-hover flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="w-10 h-10 rounded bg-surface border border-border flex items-center justify-center mb-4 shadow-subtle">
                    {getIcon(srv.iconName)}
                  </div>
                  <h3 className="text-sm font-bold text-text mb-1.5 group-hover:text-accent transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs text-text-muted leading-relaxed">
                    {desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-border/60 flex items-center justify-between text-xs text-accent font-semibold">
                  <span>{t('servicesCTA')}</span>
                  <ArrowUpLeft className={`w-4 h-4 ${lang === 'en' ? 'rotate-90' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
