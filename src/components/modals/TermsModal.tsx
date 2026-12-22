import React from 'react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { X, FileText } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  const { lang } = useApp();
  const dialogRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'} tabIndex={-1} className="relative w-full max-w-2xl bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 max-h-[90vh] flex flex-col text-text">

        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" />
            <h2 className="text-base sm:text-lg font-bold text-text">
              {lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-text-muted leading-relaxed">
          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              1. {lang === 'ar' ? 'قبول الشروط' : 'Acceptance of Terms'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'من خلال تصفحك أو استخدامك لموقع وخدمات SAQR للسيارات في فلسطين، فإنك توافق تماماً على الالتزام بهذه الشروط والأحكام والقوانين المعمول بها في فلسطين.'
                : 'By accessing or using the SAQR Cars website and services in Palestine, you fully agree to comply with these terms and conditions and applicable laws in Palestine.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              2. {lang === 'ar' ? 'سياسة الحجز والمعاينة' : 'Booking & Inspection Policy'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'طلبات الحجز عبر الموقع تعتبر حجوزات مبدئية تخضع لتأكيد فريق المبيعات عبر الاتصال الهاتفي وتوقيع العقود الرسمية داخل أحد فروعنا.'
                : 'Booking requests via the platform are preliminary and subject to sales team confirmation via phone call and signing official contracts at our branches.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              3. {lang === 'ar' ? 'برامج التمويل والأسعار' : 'Financing & Pricing'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'جميع الأسعار المعروضة قابلة للتغيير وفقاً لوفرة المخزون، وتخضع عروض التمويل ونسبة المرابحة لشروط وأحكام الجهات المصرفية المتمولة.'
                : 'All displayed prices are subject to change based on inventory availability. Financing offers and profit rates are subject to banking partner terms.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              4. {lang === 'ar' ? 'الضمان والصيانة' : 'Warranty & Maintenance'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'تأتي السيارات الجديدة بضمان الوكالة المعتمد، بينما تتمتع السيارات المستعملة المعتمدة بفحص شامل وضمان ممتد حسب المتفق عليه في العقد.'
                : 'New vehicles come with authorized manufacturer warranty, while certified pre-owned cars feature comprehensive inspection and extended warranty.'}
            </p>
          </section>
        </div>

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
