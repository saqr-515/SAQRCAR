import React, { useEffect, useState } from 'react';
import { Car } from '../../types/car';
import { X, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';

interface CarDetailsModalProps {
  car: Car | null;
  onClose: () => void;
  onBook: (car: Car) => void;
}

export const CarDetailsModal: React.FC<CarDetailsModalProps> = ({ car, onClose, onBook }) => {
  const { t, lang } = useApp();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const dialogRef = useModalAccessibility(Boolean(car), onClose);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [car?.id]);

  if (!car) return null;

  const images = [car.image, ...(car.gallery ?? []).filter((image) => image && image !== car.image)].filter(Boolean);
  const activeImage = images[activeImageIndex] || car.image;

  const formattedPrice = car.price.toLocaleString('en-US');
  const formattedMonthly = car.pricePerMonth ? car.pricePerMonth.toLocaleString('en-US') : null;
  const formattedMileage = car.mileage === 0 ? t('cardZeroKm') : `${car.mileage.toLocaleString('en-US')} km`;

  const carName = lang === 'en' ? car.nameEn : car.nameAr;
  const carBrand = lang === 'en' ? car.brandEn : car.brandAr;
  const carCondition = lang === 'en' ? car.conditionTagEn : car.conditionTagAr;
  const carDesc = lang === 'en' ? car.descriptionEn : car.descriptionAr;
  const featuresList = lang === 'en' ? car.featuresEn : car.featuresAr;

  const carTransmission = car.transmission === 'أوتوماتيك' ? t('transAuto') : t('transManual');
  const carFuel = car.fuelType === 'بنزين' ? t('fuelGasoline') : car.fuelType === 'هجين' ? t('fuelHybrid') : t('fuelElectric');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={lang === 'en' ? car.nameEn : car.nameAr} tabIndex={-1} className="relative w-full max-w-4xl bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 max-h-[90vh] flex flex-col text-text">

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface shrink-0">
          <div>
            <span className="text-xs font-semibold text-accent">{carBrand} · {car.category}</span>
            <h2 className="text-lg font-bold text-text line-clamp-1">{carName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">

          {/* 1. Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] bg-slate-200 dark:bg-slate-800 rounded-lg overflow-hidden border border-border">
              <img
                src={activeImage}
                alt={carName}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop';
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 ltr:left-3 rtl:right-3 bg-slate-900/80 text-white text-xs font-medium px-2.5 py-1 rounded tabular-nums z-10">
                {activeImageIndex + 1} / {images.length}
              </div>
              <div className="absolute top-3 ltr:right-3 rtl:left-3 bg-white/95 text-slate-900 text-xs font-bold px-2.5 py-1 rounded border border-slate-200/90 shadow-md backdrop-blur-sm z-10">
                {carCondition}
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    type="button"
                    key={idx}
                    aria-label={`${carName} ${idx + 1}`}
                    aria-pressed={activeImageIndex === idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-14 rounded overflow-hidden border transition-all shrink-0 ${
                      activeImageIndex === idx ? 'border-accent ring-2 ring-accent/20' : 'border-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Facts Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-bg rounded-lg border border-border text-center text-xs">
            <div>
              <span className="text-text-muted block">{t('modalMileage')}</span>
              <span className="font-semibold text-text tabular-nums">{formattedMileage}</span>
            </div>
            <div>
              <span className="text-text-muted block">{t('modalTransmission')}</span>
              <span className="font-semibold text-text">{carTransmission}</span>
            </div>
            <div>
              <span className="text-text-muted block">{t('modalFuelType')}</span>
              <span className="font-semibold text-text">{carFuel}</span>
            </div>
            <div>
              <span className="text-text-muted block">{t('modalYear')}</span>
              <span className="font-semibold text-text tabular-nums">{car.year}</span>
            </div>
          </div>

          {/* 2. Structured Specs Table */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-text ltr:border-l-4 rtl:border-r-4 border-accent ltr:pl-2.5 rtl:pr-2.5">
              {t('modalTechSpecs')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {car.specs.map((group, idx) => {
                const groupName = lang === 'en' ? group.groupNameEn : group.groupNameAr;
                return (
                  <div key={idx} className="bg-bg p-4 rounded-lg border border-border space-y-2">
                    <h4 className="text-xs font-bold text-accent pb-1 border-b border-border">
                      {groupName}
                    </h4>
                    <dl className="space-y-1.5 text-xs">
                      {group.items.map((item, itemIdx) => {
                        const key = lang === 'en' ? item.keyEn : item.keyAr;
                        const val = lang === 'en' ? item.valueEn : item.valueAr;
                        return (
                          <div key={itemIdx} className="flex justify-between py-0.5 border-b border-border/50 last:border-0">
                            <dt className="text-text-muted">{key}</dt>
                            <dd className="font-semibold text-text tabular-nums">{val}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Features List */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-text ltr:border-l-4 rtl:border-r-4 border-accent ltr:pl-2.5 rtl:pr-2.5">
              {t('modalFeatures')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {featuresList.map((feat, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-bg rounded border border-border/60">
                  <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="text-text font-medium">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1 text-xs">
            <h4 className="font-bold text-text">{t('modalAboutCar')}</h4>
            <p className="text-text-muted leading-relaxed">{carDesc}</p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-4 bg-surface border-t border-border flex items-center justify-between gap-4 shrink-0 shadow-lg">
          <div>
            <span className="text-xs text-text-muted block">{t('modalFinalPrice')}</span>
            <div className="text-xl font-bold text-text tabular-nums">
              {formattedPrice} <span className="text-xs font-normal text-text-muted">{t('cardTotalCurrency')}</span>
            </div>
            {formattedMonthly && (
              <span className="text-xs text-text-muted tabular-nums">{t('cardOr')} {formattedMonthly} {t('cardPerMonth')}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onBook(car);
              }}
              className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded transition-colors shadow-sm"
            >
              {t('modalBookCTA')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
