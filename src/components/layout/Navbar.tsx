import React, { useState, useRef, useEffect } from 'react';
import { Search, User, MapPin, Menu, X, Phone, Car, ChevronLeft, Globe, Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenService: (action: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing') => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenService,
  searchQuery = '',
  onSearchChange
}) => {
  const { lang, theme, toggleLanguage, toggleTheme, t, settings } = useApp();
  const primaryPhone = settings.phoneNumbers[0] ?? '';
  const primaryPhoneHref = `tel:${primaryPhone.replace(/[^+0-9]/g, '')}`;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus input when search bar opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    }
    const carsSection = document.getElementById('cars');
    if (carsSection && val.trim().length > 0) {
      carsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickTag = (tag: string) => {
    if (onSearchChange) {
      onSearchChange(tag);
    }
    const carsSection = document.getElementById('cars');
    if (carsSection) {
      carsSection.scrollIntoView({ behavior: 'smooth' });
    }
    setIsSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-surface border-b border-border shadow-subtle">

      {/* Main Navbar Header */}
      <div className="max-w-7xl mx-auto px-2 min-[412px]:px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-20 gap-2 min-[412px]:gap-4 sm:gap-6">

          {/* 1. Brand Logo & Crest */}
          <div
            className={`flex items-center gap-2 min-[412px]:gap-2.5 sm:gap-3 cursor-pointer min-w-0 group ${isSearchOpen ? 'max-lg:hidden' : ''}`}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-9 h-9 min-[412px]:w-10 min-[412px]:h-10 shrink-0 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-white shadow-sm group-hover:bg-accent transition-colors">
              <Car className="w-5 h-5 text-accent group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0 max-w-[92px] min-[412px]:max-w-[130px] sm:max-w-none">
              <span className="text-sm min-[412px]:text-base sm:text-lg font-bold text-text tracking-tight block leading-tight truncate group-hover:text-accent transition-colors">
                {t('brandName')}
              </span>
              <span className="hidden min-[480px]:block text-[9px] sm:text-[10px] text-text-muted font-medium tracking-widest truncate">
                {t('brandSub')}
              </span>
            </div>
          </div>

          {/* 2. Main Center Navigation Menu (Hidden when inline search is open) */}
          {!isSearchOpen && (
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-semibold text-text">
              <a
                href="#"
                className="hover:text-accent transition-colors py-1 relative group"
              >
                <span>{t('navHome')}</span>
                <span className="absolute bottom-0 right-0 w-0 h-0.5 bg-accent group-hover:w-full transition-all"></span>
              </a>

              <a
                href="#cars"
                className="hover:text-accent transition-colors py-1 relative group"
              >
                <span>{t('navCars')}</span>
                <span className="absolute bottom-0 right-0 w-0 h-0.5 bg-accent group-hover:w-full transition-all"></span>
              </a>

              <a
                href="#offers"
                className="hover:text-accent transition-colors py-1 relative group flex items-center gap-1"
              >
                <span>{t('navOffers')}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              </a>

              <a
                href="#services"
                className="hover:text-accent transition-colors py-1 relative group"
              >
                <span>{t('navServices')}</span>
              </a>

              <button
                onClick={() => onOpenService('showroom')}
                className="hover:text-accent transition-colors py-1 flex items-center gap-1 text-text-muted"
              >
                <MapPin className="w-3.5 h-3.5 text-accent" />
                <span>{t('navShowrooms')}</span>
              </button>
            </nav>
          )}

          {/* Expanded Inline Search Overlay */}
          {isSearchOpen && (
            <div className="flex-1 min-w-0 max-w-2xl mx-1 min-[412px]:mx-2 sm:mx-4 animate-in fade-in duration-150">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-accent absolute ltr:left-3.5 rtl:right-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchInput}
                  placeholder={t('navSearchPlaceholder')}
                  className="w-full bg-bg border border-accent text-text placeholder-text-muted text-xs ltr:pl-10 ltr:pr-20 rtl:pr-10 rtl:pl-20 min-[412px]:ltr:pr-24 min-[412px]:rtl:pl-24 py-2.5 rounded-lg focus:outline-none ring-2 ring-accent/20"
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute ltr:right-2 rtl:left-2 text-xs font-medium text-text-muted hover:text-text px-2 py-1 rounded bg-bg border border-border transition-colors flex items-center gap-1"
                >
                  <span>{t('navCancel')}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Quick Suggestion Pills */}
              <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-text-muted overflow-x-auto pb-1 no-scrollbar">
                <span>{t('navSuggestions')}</span>
                {['كامري', 'باترول', 'لكسز', 'SUV', 'هجين'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleQuickTag(tag)}
                    className="px-2 py-0.5 bg-bg hover:bg-slate-200/50 dark:hover:bg-slate-800 rounded border border-border text-text font-medium text-[10px] transition-colors whitespace-nowrap"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. Controls & Toggles (Soft, Gentle Hover & Focus States) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-3 py-2 rounded-lg bg-bg hover:bg-slate-200/40 active:bg-slate-200/70 dark:hover:bg-slate-800/80 text-text border border-border hover:border-slate-300 dark:hover:border-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              title="Switch Language / تغيير اللغة"
            >
              <Globe className="w-3.5 h-3.5 text-accent" />
              <span className="font-bold text-text">{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            {/* Theme Toggle (Light / Dark) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-bg hover:bg-slate-200/40 active:bg-slate-200/70 dark:hover:bg-slate-800/80 text-text border border-border hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-text-muted" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            {/* Search Trigger Button */}
            {!isSearchOpen && (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-bg hover:bg-slate-200/40 active:bg-slate-200/70 dark:hover:bg-slate-800/80 text-text border border-border hover:border-slate-300 dark:hover:border-slate-700 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30"
                title={t('navSearchBtn')}
              >
                <Search className="w-3.5 h-3.5 text-accent" />
                <span className="text-text-muted">{t('navSearchBtn')}</span>
              </button>
            )}

            {/* Call Button */}
            <a
              href={primaryPhoneHref}
              className="p-2.5 rounded-lg bg-bg hover:bg-slate-200/40 active:bg-slate-200/70 dark:hover:bg-slate-800/80 border border-border hover:border-slate-300 dark:hover:border-slate-700 text-text transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30"
              title="Call Us"
            >
              <Phone className="w-4 h-4 text-accent" />
            </a>

            {/* Login Primary CTA */}
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              <User className="w-4 h-4" />
              <span>{t('navLogin')}</span>
            </button>

          </div>

          {/* Mobile Actions & Toggles */}
          <div className="lg:hidden flex items-center gap-1 min-[412px]:gap-1.5 shrink-0">

            {/* Mobile Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="px-2 py-1.5 min-[412px]:px-2.5 rounded-lg bg-bg text-text border border-border text-xs font-bold whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>

            {/* Mobile Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="max-[479px]:hidden p-1.5 rounded-lg bg-bg text-text border border-border focus:outline-none focus:ring-2 focus:ring-accent/30"
              aria-label={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-text-muted" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="max-[479px]:hidden p-1.5 min-[412px]:p-2 rounded-lg bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-accent/30"
              aria-label="Search"
            >
              <Search className="w-4 h-4 text-accent" />
            </button>

            <button
              onClick={onOpenAuth}
              className="px-2 py-1.5 min-[412px]:px-2.5 bg-accent text-white font-bold text-[11px] min-[412px]:text-xs whitespace-nowrap rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              {t('navMyAccount')}
            </button>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 min-[412px]:p-2 rounded-lg bg-bg text-text border border-border focus:outline-none focus:ring-2 focus:ring-accent/30"
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="w-5 h-5 text-accent" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMenuOpen && (
        <div className="lg:hidden bg-surface border-t border-border p-4 space-y-3 shadow-dropdown animate-in fade-in">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-text-muted absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchInput}
              placeholder={t('navSearchPlaceholder')}
              className="w-full bg-bg border border-border text-text placeholder-text-muted ltr:pl-9 ltr:pr-3 rtl:pr-9 rtl:pl-3 py-2 rounded-lg text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-col space-y-2 text-xs font-semibold text-text pt-1">
            <a
              href="#"
              onClick={() => setIsMenuOpen(false)}
              className="p-2 rounded hover:bg-bg transition-colors"
            >
              {t('navHome')}
            </a>
            <a
              href="#cars"
              onClick={() => setIsMenuOpen(false)}
              className="p-2 rounded hover:bg-bg transition-colors flex items-center justify-between"
            >
              <span>{t('navCars')}</span>
              <ChevronLeft className="w-4 h-4 text-text-muted rtl:rotate-0 ltr:rotate-180" />
            </a>
            <a
              href="#offers"
              onClick={() => setIsMenuOpen(false)}
              className="p-2 rounded hover:bg-bg transition-colors flex items-center justify-between"
            >
              <span>{t('navOffers')}</span>
              <span className="text-[10px] bg-accent/10 text-accent font-bold px-1.5 py-0.5 rounded">0%</span>
            </a>
            <a
              href="#services"
              onClick={() => setIsMenuOpen(false)}
              className="p-2 rounded hover:bg-bg transition-colors"
            >
              {t('navServices')}
            </a>
          </div>

          <div className="pt-2 border-t border-border flex gap-2">
            <button
              onClick={toggleTheme}
              className="min-[480px]:hidden py-2 px-3 bg-bg border border-border rounded-lg text-xs font-semibold text-text flex items-center justify-center"
              aria-label={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-text-muted" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={() => { setIsMenuOpen(false); onOpenService('showroom'); }}
              className="flex-1 py-2 bg-bg border border-border rounded-lg text-xs font-semibold text-text flex items-center justify-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span>{t('navShowrooms')}</span>
            </button>
            <button
              onClick={() => { setIsMenuOpen(false); onOpenAuth(); }}
              className="flex-1 py-2 bg-accent text-white rounded-lg text-xs font-bold shadow-sm"
            >
              {t('navLogin')}
            </button>
          </div>
        </div>
      )}

    </header>
  );
};
