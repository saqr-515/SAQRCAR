import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, FileText } from 'lucide-react';

interface TermsViewProps {
  onBackHome: () => void;
}

export const TermsView: React.FC<TermsViewProps> = ({ onBackHome }) => {
  const { lang } = useApp();

  return (
    <div className="py-12 bg-bg min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline mb-2"
        >
          <ArrowLeft className={`w-4 h-4 ${lang === 'en' ? 'rotate-180' : ''}`} />
          <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
        </button>

        <div className="bg-surface border border-border rounded-xl p-8 shadow-card space-y-6 text-text">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-accent">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                {lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
              </h1>
              <p className="text-xs text-text-muted">
                {lang === 'ar' ? 'آخر تحديث: يناير 2026' : 'Last updated: January 2026'}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-text-muted leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                1. {lang === 'ar' ? 'قبول الشروط' : 'Acceptance of Terms'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'من خلال تصفحك أو استخدامك لموقع وخدمات شركة المملكة للسيارات، فإنك توافق تماماً على الالتزام بهذه الشروط والأحكام والقوانين المعمول بها في المملكة العربية السعودية.'
                  : 'By accessing or using the Al-Mamlaka Cars website and services, you fully agree to comply with these terms and conditions and applicable laws in the Kingdom of Saudi Arabia.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                2. {lang === 'ar' ? 'سياسة الحجز والمعاينة' : 'Booking & Inspection Policy'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'طلبات الحجز عبر الموقع تعتبر حجوزات مبدئية تخضع لتأكيد فريق المبيعات عبر الاتصال الهاتفي وتوقيع العقود الرسمية داخل أحد فروعنا مع إمكانية استرداد العربون وفق السياسة المعتمدة.'
                  : 'Booking requests via the platform are preliminary and subject to sales team confirmation via phone call and signing official contracts at our branches.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                3. {lang === 'ar' ? 'برامج التمويل والأسعار' : 'Financing & Pricing'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'جميع الأسعار المعروضة قابلة للتغيير وفقاً لتوفر المخزون، وتخضع عروض التمويل ونسبة المرابحة لشروط وأحكام الجهات المصرفية المتمولة.'
                  : 'All displayed prices are subject to change based on inventory availability. Financing offers and profit rates are subject to banking partner terms.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                4. {lang === 'ar' ? 'الضمان والصيانة' : 'Warranty & Maintenance'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'تأتي السيارات الجديدة بضمان الوكالة المعتمد، بينما تتمتع السيارات المستعملة المعتمدة بفحص شامل وضمان ممتد حسب المتفق عليه في العقد.'
                  : 'New vehicles come with authorized manufacturer warranty, while certified pre-owned cars feature comprehensive inspection and extended warranty as per contract.'}
              </p>
            </section>
          </div>
        </div>

      </div>
    </div>
  );
};
