import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface FooterProps {
  onNavigateAbout: () => void;
  onNavigateTerms: () => void;
  onNavigatePrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateAbout, onNavigateTerms, onNavigatePrivacy }) => {
  const { t, lang, settings } = useApp();

  return (
    <footer id="contact" className="bg-slate-900 text-slate-300 border-t border-slate-800 text-xs pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Column 1: Brand & Bio */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-accent flex items-center justify-center text-white font-bold text-sm">
                S
              </div>
              <span className="text-base font-bold text-white">{t('brandName')}</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              {t('footerBio')}
            </p>
            <div className="pt-2">
              <button
                onClick={onNavigateAbout}
                className="text-accent hover:underline font-semibold text-xs flex items-center gap-1"
              >
                <span>{lang === 'ar' ? 'عن الشركة (About Us)' : 'About Us'}</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Column 2: Available Brands */}
          <div>
            <h3 className="font-bold text-white text-xs mb-3 ltr:border-l-2 rtl:border-r-2 border-accent ltr:pl-2 rtl:pr-2">
              {t('footerBrands')}
            </h3>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#cars" className="hover:text-white transition-colors">Toyota Cars</a></li>
              <li><a href="#cars" className="hover:text-white transition-colors">Lexus Cars</a></li>
              <li><a href="#cars" className="hover:text-white transition-colors">Nissan Cars</a></li>
              <li><a href="#cars" className="hover:text-white transition-colors">Mercedes-Benz</a></li>
              <li><a href="#cars" className="hover:text-white transition-colors">BMW Cars</a></li>
            </ul>
          </div>

          {/* Column 3: Showroom Services */}
          <div>
            <h3 className="font-bold text-white text-xs mb-3 ltr:border-l-2 rtl:border-r-2 border-accent ltr:pl-2 rtl:pr-2">
              {t('footerServices')}
            </h3>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#offers" className="hover:text-white transition-colors">{t('quickCalculator')}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">{t('quickMaintenance')}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Test Drive Booking</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Certified Vehicle Inspection</a></li>
            </ul>
          </div>

          {/* Column 4: Contact Details */}
          <div>
            <h3 className="font-bold text-white text-xs mb-3 ltr:border-l-2 rtl:border-r-2 border-accent ltr:pl-2 rtl:pr-2">
              {t('footerContact')}
            </h3>
            <ul className="space-y-2.5 text-slate-400">
              {settings.branches.map((branch) => (
                <li key={`${branch.nameAr}-${branch.nameEn}`} className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  <span>{lang === 'ar' ? branch.nameAr : branch.nameEn}</span>
                </li>
              ))}
              {settings.phoneNumbers.map((phone) => (
                <li key={phone} className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-accent shrink-0" />
                  <a href={`tel:${phone.replace(/[^+0-9]/g, '')}`} dir="ltr" className="tabular-nums font-semibold text-slate-200 hover:text-white transition-colors">{phone}</a>
                </li>
              ))}
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <span dir="ltr" className="text-slate-200">mohammeddebes71@gmail.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-400">
          <p>© 2026 mohammed · SAQR</p>
          <div className="flex items-center gap-4 text-[11px]">
            <button onClick={onNavigateTerms} className="hover:underline text-slate-400 hover:text-white transition-colors">
              {t('footerTerms')}
            </button>
            <button onClick={onNavigatePrivacy} className="hover:underline text-slate-400 hover:text-white transition-colors">
              {t('footerPrivacy')}
            </button>
            <button onClick={onNavigateAbout} className="hover:underline text-slate-400 hover:text-white transition-colors">
              {lang === 'ar' ? 'من نحن' : 'About Us'}
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
