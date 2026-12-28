import React, { useEffect, useState, useMemo } from 'react';
import { Car, CarCategory, FilterOptions } from '../../types/car';
import { CarCard } from './CarCard';
import { CategoryFilter } from './CategoryFilter';
import { SlidersHorizontal, RotateCcw, X, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchCars } from '../../services/api';

interface CarsGridProps {
  onSelectCar: (car: Car) => void;
  onBookCar: (car: Car) => void;
  externalSearchParams?: { brand: string; category: CarCategory; maxPrice: string; query: string } | null;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export const CarsGrid: React.FC<CarsGridProps> = ({
  onSelectCar,
  onBookCar,
  externalSearchParams,
  searchQuery,
  onSearchChange
}) => {
  const { t, lang } = useApp();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  // Cars come only from the database API. Until it answers the grid shows a
  // loading state; on failure it shows an error with retry, and an empty
  // published catalogue shows the empty state. No bundled cars are shown.
  const [cars, setCars] = useState<Car[]>([]);
  const [carsState, setCarsState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setCarsState('loading');

    fetchCars()
      .then((apiCars) => {
        if (cancelled) return;
        setCars(Array.isArray(apiCars) ? apiCars : []);
        setCarsState('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setCars([]);
        setCarsState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  // Filter state
  const [filters, setFilters] = useState<FilterOptions>({
    category: 'الكل',
    brand: 'الكل',
    transmission: 'الكل',
    fuelType: 'الكل',
    condition: 'الكل',
    minPrice: 0,
    maxPrice: 1000000,
    minYear: 2020,
    maxYear: 2026,
    searchQuery: '',
    sortBy: 'latest'
  });

  // Sync external search params
  useEffect(() => {
    if (externalSearchParams) {
      setFilters((prev) => ({
        ...prev,
        brand: externalSearchParams.brand || 'الكل',
        category: externalSearchParams.category || 'الكل',
        maxPrice: externalSearchParams.maxPrice ? Number(externalSearchParams.maxPrice) : 1000000,
        searchQuery: externalSearchParams.query || ''
      }));
    }
  }, [externalSearchParams]);

  // Sync controlled search query from parent (if provided)
  React.useEffect(() => {
    if (searchQuery !== undefined) {
      setFilters((prev) => (prev.searchQuery === searchQuery ? prev : { ...prev, searchQuery }));
    }
  }, [searchQuery]);

  // Derived filtered & sorted cars list
  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      if (filters.category !== 'الكل' && car.category !== filters.category) return false;
      if (filters.brand !== 'الكل' && car.brandAr !== filters.brand && car.brandEn !== filters.brand) return false;
      if (filters.transmission !== 'الكل' && car.transmission !== filters.transmission) return false;
      if (filters.fuelType !== 'الكل' && car.fuelType !== filters.fuelType) return false;
      if (filters.condition !== 'الكل' && car.conditionTagAr !== filters.condition && car.conditionTagEn !== filters.condition) return false;
      if (car.price < filters.minPrice || car.price > filters.maxPrice) return false;
      if (car.year < filters.minYear || car.year > filters.maxYear) return false;

      if (filters.searchQuery.trim() !== '') {
        const q = filters.searchQuery.toLowerCase();
        const nameMatch = car.nameAr.toLowerCase().includes(q) || car.nameEn.toLowerCase().includes(q);
        const brandMatch = car.brandAr.toLowerCase().includes(q) || car.brandEn.toLowerCase().includes(q);
        const descMatch = car.descriptionAr.toLowerCase().includes(q) || car.descriptionEn.toLowerCase().includes(q);
        if (!nameMatch && !brandMatch && !descMatch) return false;
      }

      return true;
    }).sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'mileage-asc': return a.mileage - b.mileage;
        case 'year-desc': return b.year - a.year;
        default: {
          // 'latest' uses createdAt when the API provides it; cars without
          // a creation date keep their catalogue order.
          const aTime = a.createdAt ? Date.parse(a.createdAt) : Number.NaN;
          const bTime = b.createdAt ? Date.parse(b.createdAt) : Number.NaN;
          if (Number.isFinite(aTime) && Number.isFinite(bTime)) return bTime - aTime;
          return 0;
        }
      }
    });
  }, [cars, filters]);

  const resetFilters = () => {
    setFilters({
      category: 'الكل',
      brand: 'الكل',
      transmission: 'الكل',
      fuelType: 'الكل',
      condition: 'الكل',
      minPrice: 0,
      maxPrice: 1000000,
      minYear: 2020,
      maxYear: 2026,
      searchQuery: '',
      sortBy: 'latest'
    });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'الكل') count++;
    if (filters.brand !== 'الكل') count++;
    if (filters.transmission !== 'الكل') count++;
    if (filters.fuelType !== 'الكل') count++;
    if (filters.condition !== 'الكل') count++;
    if (filters.maxPrice < 1000000) count++;
    if (filters.searchQuery !== '') count++;
    return count;
  }, [filters]);

  const renderFilterPanel = (idSuffix: string) => (
    <div className="space-y-6 text-text">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-bold text-sm text-text flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-accent" />
          <span>{t('filterTitle')}</span>
        </h3>
        {activeFiltersCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t('filterReset')}</span>
          </button>
        )}
      </div>

      {/* Brand Filter */}
      <div>
        <label htmlFor={`filter-brand-${idSuffix}`} className="block text-xs font-semibold text-text mb-2">{t('filterBrand')}</label>
        <select
          id={`filter-brand-${idSuffix}`}
          value={filters.brand}
          onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
          className="w-full bg-bg border border-border text-text px-3 py-2 rounded text-xs focus:outline-none focus:border-accent"
        >
          <option value="الكل">{t('filterAllBrands')}</option>
          <option value="تويوتا">Toyota (تويوتا)</option>
          <option value="لكسز">Lexus (لكسز)</option>
          <option value="نيسان">Nissan (نيسان)</option>
          <option value="مرسيدس">Mercedes-Benz (مرسيدس)</option>
          <option value="بورشه">Porsche (بورشه)</option>
          <option value="بي إم دبليو">BMW (بي إم دبليو)</option>
          <option value="أودي">Audi (أودي)</option>
        </select>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-text mb-2">
          <span>{t('filterMaxPrice')}</span>
          <span className="text-accent font-bold tabular-nums">
            {filters.maxPrice >= 1000000 ? (lang === 'en' ? 'All' : 'الكل') : `${filters.maxPrice.toLocaleString()} ${lang === 'en' ? 'ILS ₪' : 'شيكل ₪'}`}
          </span>
        </div>
        <input
          type="range"
          aria-label={t('filterMaxPrice')}
          min="100000"
          max="1000000"
          step="25000"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-accent cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-text-muted mt-1 tabular-nums">
          <span>100,000 ₪</span>
          <span>1,000,000 ₪</span>
        </div>
      </div>

      {/* Fuel Type Filter */}
      <div>
        <label className="block text-xs font-semibold text-text mb-2">{t('filterFuelType')}</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'الكل', label: t('catAll') },
            { id: 'بنزين', label: t('fuelGasoline') },
            { id: 'هجين', label: t('fuelHybrid') },
            { id: 'كهرباء', label: t('fuelElectric') }
          ].map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => setFilters({ ...filters, fuelType: type.id })}
              className={`px-2.5 py-1.5 rounded text-xs font-medium border text-center transition-colors ${
                filters.fuelType === type.id
                  ? 'bg-accent text-white border-accent'
                  : 'bg-bg text-text hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white border-border'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transmission */}
      <div>
        <label className="block text-xs font-semibold text-text mb-2">{t('filterTransmission')}</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'الكل', label: t('catAll') },
            { id: 'أوتوماتيك', label: t('transAuto') },
            { id: 'يدوي', label: t('transManual') }
          ].map((trans) => (
            <button
              key={trans.id}
              type="button"
              onClick={() => setFilters({ ...filters, transmission: trans.id })}
              className={`px-2.5 py-1.5 rounded text-xs font-medium border text-center transition-colors ${
                filters.transmission === trans.id
                  ? 'bg-accent text-white border-accent'
                  : 'bg-bg text-text hover:bg-slate-900 hover:text-white dark:hover:bg-slate-800 dark:hover:text-white border-border'
              }`}
            >
              {trans.label}
            </button>
          ))}
        </div>
      </div>

      {/* Condition Tag */}
      <div>
        <label htmlFor={`filter-condition-${idSuffix}`} className="block text-xs font-semibold text-text mb-2">{t('filterCondition')}</label>
        <select
          id={`filter-condition-${idSuffix}`}
          value={filters.condition}
          onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
          className="w-full bg-bg border border-border text-text px-3 py-2 rounded text-xs focus:outline-none focus:border-accent"
        >
          <option value="الكل">{t('filterAllConditions')}</option>
          <option value="جديد - وكالة">{t('condNew')}</option>
          <option value="مستعمل معتمد">{t('condCertified')}</option>
          <option value="سعر ممتاز">{t('condPrice')}</option>
          <option value="ضمان ممتد">{t('condWarranty')}</option>
        </select>
      </div>

    </div>
  );

  return (
    <section id="cars" className="py-12 bg-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Categories Bar */}
        <div className="mb-6">
          <CategoryFilter
            selectedCategory={filters.category}
            onSelectCategory={(cat) => setFilters({ ...filters, category: cat })}
          />
        </div>

        {/* Top Control Bar */}
        <div className="bg-surface p-4 rounded-lg border border-border shadow-subtle mb-6 flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              aria-label={t('filterSearchPlaceholder')}
              placeholder={t('filterSearchPlaceholder')}
              value={filters.searchQuery}
              onChange={(e) => {
                setFilters({ ...filters, searchQuery: e.target.value });
                onSearchChange?.(e.target.value);
              }}
              className="w-full bg-bg border border-border text-text placeholder-text-muted ltr:pl-9 ltr:pr-3 rtl:pr-9 rtl:pl-3 py-2 rounded text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">

            {/* Mobile Filter Toggle Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-bg hover:bg-slate-200/60 dark:hover:bg-slate-800 border border-border rounded text-xs font-medium text-text"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
              <span>{t('filterTitle')} ({activeFiltersCount})</span>
            </button>

            {/* Results Counter */}
            <div className="text-xs text-text-muted font-medium">
              {t('filterFound')} <span className="font-bold text-text tabular-nums">{filteredCars.length}</span> {t('filterCarsCount')}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="cars-sort" className="text-xs text-text-muted hidden sm:inline">{t('filterSortBy')}</label>
              <select
                id="cars-sort"
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="bg-bg border border-border text-text px-3 py-2 rounded text-xs focus:outline-none focus:border-accent font-medium"
              >
                <option value="latest">{t('filterSortLatest')}</option>
                <option value="price-asc">{t('filterSortPriceAsc')}</option>
                <option value="price-desc">{t('filterSortPriceDesc')}</option>
                <option value="mileage-asc">{t('filterSortMileageAsc')}</option>
                <option value="year-desc">{t('filterSortYearDesc')}</option>
              </select>
            </div>

          </div>

        </div>

        {/* Sidebar Filters + Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

          {/* Desktop Sidebar Filter Panel */}
          <aside className="hidden lg:block bg-surface p-5 rounded-lg border border-border shadow-subtle sticky top-24">
            {renderFilterPanel('desktop')}
          </aside>

          {/* Results Grid */}
          <main className="lg:col-span-3">
            {carsState === 'loading' ? (
              <div className="bg-surface rounded-lg border border-border p-12 text-center my-4" role="status">
                <p className="text-sm font-semibold text-text-muted">
                  {lang === 'ar' ? 'جارٍ تحميل السيارات…' : 'Loading cars…'}
                </p>
              </div>
            ) : carsState === 'error' ? (
              <div className="bg-surface rounded-lg border border-border p-12 text-center my-4" role="alert">
                <h3 className="text-base font-bold text-text">
                  {lang === 'ar' ? 'تعذّر تحميل السيارات' : 'Cars could not be loaded'}
                </h3>
                <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto leading-relaxed">
                  {lang === 'ar'
                    ? 'حدثت مشكلة أثناء جلب السيارات من قاعدة البيانات. حاول مرة أخرى بعد قليل.'
                    : 'Something went wrong while loading cars from the database. Please try again shortly.'}
                </p>
                <button
                  onClick={() => setReloadCount((count) => count + 1)}
                  className="mt-4 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'حاول مرة أخرى' : 'Try again'}</span>
                </button>
              </div>
            ) : filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCars.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    onSelect={onSelectCar}
                    onBookNow={onBookCar}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-surface rounded-lg border border-border p-12 text-center my-4">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3 text-text-muted">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-text">
                  {cars.length === 0
                    ? (lang === 'ar' ? 'لا توجد سيارات منشورة حالياً' : 'No cars are published right now')
                    : t('filterNoResults')}
                </h3>
                <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto leading-relaxed">
                  {cars.length === 0
                    ? (lang === 'ar' ? 'ستظهر السيارات هنا فور نشرها من لوحة التحكم.' : 'Cars will appear here as soon as they are published from the Dashboard.')
                    : t('filterNoResultsDesc')}
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('filterResetBtn')}</span>
                </button>
              </div>
            )}
          </main>

        </div>

      </div>

      {/* Mobile Drawer for Filters */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-surface rounded-t-2xl max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-xl border-t border-border">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-bold text-base text-text">{t('filterTitle')}</h3>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-text-muted hover:text-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderFilterPanel('mobile')}

            <div className="pt-4 border-t border-border">
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full bg-accent hover:bg-accent-hover text-white py-3 rounded text-xs font-bold transition-colors"
              >
                {t('filterFound')} {filteredCars.length} {t('filterCarsCount')}
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
