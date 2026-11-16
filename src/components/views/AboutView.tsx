import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Award, Users, MapPin, ArrowLeft } from 'lucide-react';

interface AboutViewProps {
  onBackHome: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onBackHome }) => {
  const { lang } = useApp();

  return (
    <div className="py-12 bg-bg min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Back button */}
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline mb-2"
        >
          <ArrowLeft className={`w-4 h-4 ${lang === 'en' ? 'rotate-180' : ''}`} />
          <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
        </button>

        {/* Header Title */}
        <div className="bg-surface border border-border rounded-xl p-8 shadow-card space-y-4">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">
            {lang === 'ar' ? 'من نحن' : 'About Us'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            {lang === 'ar' ? 'شركة المملكة للسيارات (Al-Mamlaka Automotive)' : 'Al-Mamlaka Automotive Company'}
          </h1>
          <p className="text-sm text-text-muted leading-relaxed">
            {lang === 'ar'
              ? 'تأسست شركة المملكة للسيارات لتكون الوجهة الأولى والريادية في قطاع تجارة السيارات الجديدة والمستعملة المعتمدة في المملكة العربية السعودية. نلتزم بتقديم تجربة شراء راقية تتسم بالشفافية المطلقة والاحترافية العالية.'
              : 'Al-Mamlaka Automotive was established to be the premier destination for new and certified pre-owned vehicles in the Kingdom of Saudi Arabia. We are committed to delivering a refined purchasing experience defined by absolute transparency and high professionalism.'}
          </p>
        </div>

        {/* Core Values / Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface p-6 rounded-xl border border-border space-y-3">
            <div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-accent">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-text">
              {lang === 'ar' ? 'فحص شامل 100%' : '100% Certified Inspection'}
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              {lang === 'ar'
                ? 'تخضع كل سيارة في أسطولنا لأكثر من 150 نقطة فحص دقيقة لضمان أعلى معايير الاعتمادية والجودة.'
                : 'Every car in our fleet undergoes over 150 meticulous inspection points to ensure the highest standards of reliability and quality.'}
            </p>
          </div>

          <div className="bg-surface p-6 rounded-xl border border-border space-y-3">
            <div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-accent">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-text">
              {lang === 'ar' ? 'شفافية الأسعار' : 'Transparent Pricing'}
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              {lang === 'ar'
                ? 'أسعار نهائية وواضحة بدون أي رسوم مخفية، مع خيارات تمويل ميسرة بالتعاون مع كبرى البنوك.'
                : 'Final and clear pricing with no hidden fees, along with flexible financing options in partnership with major banks.'}
            </p>
          </div>

          <div className="bg-surface p-6 rounded-xl border border-border space-y-3">
            <div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-accent">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-text">
              {lang === 'ar' ? 'خدمة عملاء VIP' : 'VIP Concierge Service'}
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              {lang === 'ar'
                ? 'فريق استشاري محترف يرافقك طوال رحلة الاختيار، المعاينة، وإنهاء إجراءات التسجيل والتسليم.'
                : 'A professional advisory team accompanies you throughout your journey of selection, inspection, and registration.'}
            </p>
          </div>
        </div>

        {/* Showroom Branches */}
        <div className="bg-surface border border-border rounded-xl p-8 shadow-card space-y-4">
          <h2 className="text-lg font-bold text-text flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent" />
            <span>{lang === 'ar' ? 'فروعنا الرئيسية بالمملكة' : 'Our Main Branches in KSA'}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-bg rounded-lg border border-border">
              <strong className="block text-text font-bold mb-1">{lang === 'ar' ? 'فرع الرياض (الرئيسي)' : 'Riyadh Branch (Main)'}</strong>
              <span className="text-text-muted">طريق الملك فهد الرئيسي</span>
            </div>
            <div className="p-4 bg-bg rounded-lg border border-border">
              <strong className="block text-text font-bold mb-1">{lang === 'ar' ? 'فرع جدة' : 'Jeddah Branch'}</strong>
              <span className="text-text-muted">طريق الكورنيش النموذجي</span>
            </div>
            <div className="p-4 bg-bg rounded-lg border border-border">
              <strong className="block text-text font-bold mb-1">{lang === 'ar' ? 'فرع المنطقة الشرقية' : 'Eastern Province Branch'}</strong>
              <span className="text-text-muted">الخبر - الظهران</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
