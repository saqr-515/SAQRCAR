import React from 'react';
import { Car } from '../../types/car';
import { MapPin, ArrowUpLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CarCardProps {
  car: Car;
  onSelect: (car: Car) => void;
  onBookNow: (car: Car) => void;
}

export const CarCard: React.FC<CarCardProps> = ({ car, onSelect, onBookNow }) => {
  const { t, lang } = useApp();

  const formattedPrice = car.price.toLocaleString('en-US');
  const formattedMonthly = car.pricePerMonth ? car.pricePerMonth.toLocaleString('en-US') : null;
  const formattedMileage = car.mileage === 0 ? t('cardZeroKm') : `${car.mileage.toLocaleString('en-US')} km`;

  const carName = lang === 'en' ? car.nameEn : car.nameAr;
  const carBrand = lang === 'en' ? car.brandEn : car.brandAr;
  const carLocation = lang === 'en' ? car.locationEn : car.locationAr;
  const carCondition = lang === 'en' ? car.conditionTagEn : car.conditionTagAr;
  const carDrivetrain = lang === 'en' ? car.drivetrainEn : car.drivetrainAr;

  const carTransmission = car.transmission === 'أوتوماتيك' ? t('transAuto') : t('transManual');
  const carFuel = car.fuelType === 'بنزين' ? t('fuelGasoline') : car.fuelType === 'هجين' ? t('fuelHybrid') : t('fuelElectric');

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'السيدان': return t('catSedan');
      case 'السيارات متعددة الاستخدامات SUV': return t('catSUV');
      case 'الهجينة HEV': return t('catHybrid');
      case 'العائلية والفخمة': return t('catLuxury');
      default: return cat;
    }
  };

  return (
    <div className="bg-surface rounded-lg border border-border shadow-subtle card-hover flex flex-col overflow-hidden group">

      {/* Image container */}
      <div
        onClick={() => onSelect(car)}
        className="relative aspect-[16/10] bg-slate-200 dark:bg-slate-800 overflow-hidden cursor-pointer"
      >
        <img
          src={car.image}
          alt={carName}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop';
          }}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
        />

        {/* High Contrast Condition tag (Top Badge) */}
        <div className="absolute top-3 ltr:left-3 rtl:right-3 flex items-center gap-1.5 z-10">
          <span className="bg-white/95 text-slate-900 font-bold text-[11px] px-2.5 py-1 rounded border border-slate-200/90 shadow-md backdrop-blur-sm">
            {carCondition}
          </span>
        </div>

        {/* High Contrast Category tag (Bottom Badge) */}
        <div className="absolute bottom-3 ltr:left-3 rtl:right-3 z-10">
          <span className="bg-slate-900/90 text-white font-semibold text-[11px] px-2.5 py-1 rounded shadow-md border border-white/10 backdrop-blur-sm">
            {getCategoryLabel(car.category)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Header & Title */}
          <div className="flex items-center justify-between text-xs text-text-muted mb-1">
            <span className="font-medium text-text">{carBrand}</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {carLocation}
            </span>
          </div>

          <h3
            onClick={() => onSelect(car)}
            className="text-base font-semibold text-text hover:text-accent cursor-pointer transition-colors line-clamp-1"
          >
            {carName}
          </h3>

          {/* Single muted specs line */}
          <p className="text-xs text-text-muted mt-1.5 font-normal tracking-tight">
            {formattedMileage} · {carTransmission} · {carFuel} · {carDrivetrain}
          </p>
        </div>

        {/* Pricing & Actions */}
        <div className="pt-3 border-t border-border/70 flex items-end justify-between">
          <div>
            <div className="text-xs text-text-muted">{t('cardTotalPrice')}</div>
            <div className="text-lg font-bold text-text tabular-nums">
              {formattedPrice} <span className="text-xs font-normal text-text-muted">{t('cardTotalCurrency')}</span>
            </div>
            {formattedMonthly && (
              <div className="text-[11px] text-text-muted tabular-nums">
                {t('cardOr')} <span className="font-semibold text-text">{formattedMonthly}</span> {t('cardPerMonth')}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelect(car)}
              className="px-3 py-1.5 bg-bg hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white text-text text-xs font-medium rounded border border-border transition-colors"
            >
              {t('cardDetails')}
            </button>
            <button
              onClick={() => onBookNow(car)}
              className="px-3 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors flex items-center gap-1 shadow-sm hover:text-white"
            >
              <span>{t('cardContact')}</span>
              <ArrowUpLeft className={`w-3.5 h-3.5 ${lang === 'en' ? 'rotate-90' : ''}`} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
