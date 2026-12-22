import React from 'react';
import { useApp } from '../../context/AppContext';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { X, Shield } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  const { lang } = useApp();
  const dialogRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'} tabIndex={-1} className="relative w-full max-w-2xl bg-surface border border-border rounded-xl shadow-xl overflow-hidden my-6 max-h-[90vh] flex flex-col text-text">

        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface shrink-0">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            <h2 className="text-base sm:text-lg font-bold text-text">
              {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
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
              1. {lang === 'ar' ? 'جمع المعلومات' : 'Information Collection'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'نقوم بجمع بعض البيانات الأساسية مثل الاسم، رقم الجوال، ومعلومات الحجز أو الاستفسار عند استخدامك لخدماتنا أو تعبئة نماذج التواصل.'
                : 'We collect basic personal information such as your name, phone number, and booking or inquiry details when you use our services.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              2. {lang === 'ar' ? 'استخدام البيانات' : 'Use of Data'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'تُستخدم هذه البيانات حصراً لخدمة العميل، تأكيد حجوزات المعاينة، التواصل بشأن معاملات التمويل، وتحسين تجربة التصفح وخدمات المعرض.'
                : 'This data is used exclusively for customer service, confirming inspection bookings, communicating regarding financing, and improving your browsing experience.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              3. {lang === 'ar' ? 'سرية وأمن المعلومات' : 'Data Security & Confidentiality'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'نتخذ كافة التدابير الأمنية والتقنية المشددة لحماية معلوماتك الشخصية من أي وصول غير autorizado أو افشاء.'
                : 'We implement strict security and technical measures to protect your personal information from unauthorized access or disclosure.'}
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-text text-xs sm:text-sm">
              4. {lang === 'ar' ? 'مشاركة البيانات مع الأطراف الثالثة' : 'Sharing with Third Parties'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'لا نقوم ببيع أو تأجير بياناتك الشخصية لأي جهة تجارية، وتتم مشاركة البيانات فقط مع الجهات المصرفية المعتمدة في حال تقديم طلب تمويل رسمي بموافقتك.'
                : 'We do not sell or rent your personal data. Data is only shared with accredited banking partners if you officially request financing with your consent.'}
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
