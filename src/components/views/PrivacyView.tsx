import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Shield } from 'lucide-react';

interface PrivacyViewProps {
  onBackHome: () => void;
}

export const PrivacyView: React.FC<PrivacyViewProps> = ({ onBackHome }) => {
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
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
              </h1>
              <p className="text-xs text-text-muted">
                {lang === 'ar' ? 'آخر تحديث: يناير 2026' : 'Last updated: January 2026'}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-text-muted leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                1. {lang === 'ar' ? 'جمع المعلومات' : 'Information Collection'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'نقوم بجمع بعض البيانات الأساسية مثل الاسم، رقم الجوال، ومعلومات الحجز أو الاستفسار عند استخدامك لخدماتنا أو تعبئة نماذج التواصل.'
                  : 'We collect basic personal information such as your name, phone number, and booking or inquiry details when you use our services or fill out contact forms.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                2. {lang === 'ar' ? 'استخدام البيانات' : 'Use of Data'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'تُستخدم هذه البيانات حصراً لخدمة العميل، تأكيد حجوزات المعاينة، التواصل بشأن معاملات التمويل، وتحسين تجربة التصفح وخدمات المعرض.'
                  : 'This data is used exclusively for customer service, confirming inspection bookings, communicating regarding financing, and improving your browsing experience.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                3. {lang === 'ar' ? 'سرية وأمن المعلومات' : 'Data Security & Confidentiality'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'نتخذ كافة التدابير الأمنية والتقنية المشددة لحماية معلوماتك الشخصية من أي وصول غير autorizado أو افشاء.'
                  : 'We implement strict security and technical measures to protect your personal information from unauthorized access or disclosure.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-text text-sm sm:text-base">
                4. {lang === 'ar' ? 'مشاركة البيانات مع الأطراف الثالثة' : 'Sharing with Third Parties'}
              </h2>
              <p>
                {lang === 'ar'
                  ? 'لا نقوم ببيع أو تأجير بياناتك الشخصية لأي جهة تجارية، وتتم مشاركة البيانات فقط مع الجهات المصرفية المعتمدة في حال تقديم طلب تمويل رسمي بموافقتك.'
                  : 'We do not sell or rent your personal data. Data is only shared with accredited banking partners if you officially request financing with your consent.'}
              </p>
            </section>
          </div>
        </div>

      </div>
    </div>
  );
};
