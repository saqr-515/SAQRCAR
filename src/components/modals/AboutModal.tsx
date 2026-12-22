import React from 'react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { X, ShieldCheck, Award, Users, MapPin } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  const { lang } = useApp();
  const dialogRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={lang === 'ar' ? 'عن الشركة' : 'About Us'} tabIndex={-1} className="relative w-full max-w-2xl bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 max-h-[90vh] flex flex-col text-text">

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface shrink-0">
          <h2 className="text-base sm:text-lg font-bold text-text">
            {lang === 'ar' ? 'عن الشركة (About Us)' : 'About Us'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-text-muted leading-relaxed">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-text">
              {lang === 'ar' ? 'شركة SAQR للسيارات (SAQR Automotive)' : 'SAQR Automotive Company'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'تأسست شركة SAQR للسيارات لتكون الوجهة الأولى والريادية في قطاع تجارة السيارات الجديدة والمستعملة المعتمدة في فلسطين. نلتزم بتقديم تجربة شراء راقية تتسم بالشفافية المطلقة والاحترافية العالية.'
                : 'SAQR Automotive was established to be the premier destination for new and certified pre-owned vehicles in Palestine. We are committed to delivering a refined purchasing experience defined by absolute transparency.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-bg p-4 rounded-lg border border-border space-y-2">
              <ShieldCheck className="w-5 h-5 text-accent" />
              <h4 className="font-bold text-text text-xs">{lang === 'ar' ? 'فحص شامل 100%' : '100% Inspection'}</h4>
              <p className="text-[11px]">{lang === 'ar' ? 'أكثر من 150 نقطة فحص دقيقة لكل سيارة.' : 'Over 150 inspection points per car.'}</p>
            </div>

            <div className="bg-bg p-4 rounded-lg border border-border space-y-2">
              <Award className="w-5 h-5 text-accent" />
              <h4 className="font-bold text-text text-xs">{lang === 'ar' ? 'شفافية الأسعار' : 'Transparent Prices'}</h4>
              <p className="text-[11px]">{lang === 'ar' ? 'أسعار نهائية بدون رسوم مخفية.' : 'Final prices with no hidden fees.'}</p>
            </div>

            <div className="bg-bg p-4 rounded-lg border border-border space-y-2">
              <Users className="w-5 h-5 text-accent" />
              <h4 className="font-bold text-text text-xs">{lang === 'ar' ? 'خدمة عملاء VIP' : 'VIP Concierge'}</h4>
              <p className="text-[11px]">{lang === 'ar' ? 'فريق استشاري محترف لخدمتكم.' : 'Professional advisory team.'}</p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-border">
            <h4 className="font-bold text-text flex items-center gap-1.5 text-xs">
              <MapPin className="w-4 h-4 text-accent" />
              <span>{lang === 'ar' ? 'مقر الشركة' : 'Company Location'}</span>
            </h4>
            <p className="text-xs">
              {lang === 'ar' ? 'فلسطين · إشراف وتطوير المهندس محمد (SAQR)' : 'Palestine · Developed & Designed by mohammad · SAQR'}
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-surface border-t border-border flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded text-xs font-bold transition-colors"
          >
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
