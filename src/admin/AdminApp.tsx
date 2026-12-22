import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  Car as CarIcon,
  CarFront,
  Globe,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Sun,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { ApiError } from '../services/api';
import type { Car } from '../types/car';
import { adminApi } from './api';
import type { AdminCar, AdminNotification, BookingLead, CarStatus, LeadStatus, OverviewStats, ServiceLead } from './types';

type Lang = 'ar' | 'en';
type Tab = 'overview' | 'cars' | 'bookings' | 'services' | 'notifications';

const labels = {
  ar: {
    title: 'إدارة SAQR للسيارات',
    subtitle: 'السيارات والطلبات والإشعارات · فلسطين · شيكل ₪',
    active: 'لوحة التحكم مفعّلة',
    login: 'تسجيل دخول الإدارة',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    signIn: 'دخول',
    setupTitle: 'إنشاء كلمة مرور الإدارة',
    setupHint: 'هذه خطوة إعداد لمرة واحدة. اختر كلمة مرور من 12 حرفاً أو أكثر واحفظها في مكان آمن.',
    newPassword: 'كلمة المرور الجديدة',
    confirmPassword: 'تأكيد كلمة المرور',
    createPassword: 'إنشاء كلمة المرور والدخول',
    setupError: 'تعذّر إنشاء كلمة المرور. تأكد أنها 12 حرفاً أو أكثر وأن التأكيد مطابق.',
    logout: 'خروج',
    refresh: 'تحديث',
    overview: 'نظرة عامة',
    cars: 'السيارات',
    bookings: 'طلبات الحجز',
    services: 'طلبات الخدمة',
    notifications: 'الإشعارات',
    totalCars: 'كل السيارات',
    publishedCars: 'منشورة',
    availableCars: 'متاحة',
    newBookings: 'حجوزات جديدة',
    newServices: 'خدمات جديدة',
    unread: 'إشعارات غير مقروءة',
    recentBookings: 'أحدث الحجوزات',
    recentServices: 'أحدث طلبات الخدمة',
    addCar: 'إضافة سيارة',
    editCar: 'تعديل سيارة',
    save: 'حفظ',
    delete: 'حذف',
    close: 'إغلاق',
    archiveHint: 'لإخفاء سيارة بدون حذفها اختر الحالة «مؤرشفة» أو أوقف النشر.',
    published: 'منشورة في الموقع',
    status: 'الحالة',
    notes: 'ملاحظات الإدارة',
    customer: 'العميل',
    phone: 'الهاتف',
    branch: 'الفرع',
    date: 'التاريخ',
    reference: 'المرجع',
    markRead: 'تعليم كمقروء',
    markAllRead: 'تعليم الكل كمقروء',
    read: 'مقروء',
    unreadLabel: 'غير مقروء',
    external: 'الإشعار الخارجي',
    empty: 'لا توجد بيانات بعد.',
    emptyBookings: 'لا توجد طلبات حجز بعد. الطلبات الجديدة من الموقع ستظهر هنا.',
    emptyServices: 'لا توجد طلبات خدمة بعد. الطلبات الجديدة من الموقع ستظهر هنا.',
    emptyNotifications: 'لا توجد إشعارات بعد.',
    retry: 'حاول مرة أخرى',
    loading: 'جارٍ التحميل…',
    saved: 'تم الحفظ بنجاح.',
    deleted: 'تم حذف السيارة.',
    confirmDelete: 'حذف هذه السيارة نهائياً؟ طلبات الحجز القديمة ستحتفظ باسم السيارة.',
    configError: 'لوحة التحكم غير مفعّلة بعد.',
    loginError: 'تعذّر تسجيل الدخول. تحقق من البيانات وحاول مرة أخرى.',
    loadError: 'تعذّر تحميل بعض بيانات لوحة التحكم. البيانات الظاهرة محفوظة، جرّب التحديث.',
    price: 'السعر الكلي ₪',
    monthly: 'القسط الشهري ₪',
    image: 'رابط الصورة الرئيسية',
    gallery: 'روابط المعرض (رابط في كل سطر)',
    featuresAr: 'المزايا بالعربية (ميزة في كل سطر)',
    featuresEn: 'Features in English (one per line)',
    specs: 'المواصفات JSON',
    specsHint: 'اتركها [] إذا لم تكن جاهزة، أو الصق نفس بنية SpecGroup المستخدمة في الموقع.',
  },
  en: {
    title: 'SAQR Cars Admin',
    subtitle: 'Cars, leads, and notifications · Palestine · ILS ₪',
    active: 'Dashboard active',
    login: 'Admin login',
    username: 'Username',
    password: 'Password',
    signIn: 'Sign in',
    setupTitle: 'Create admin password',
    setupHint: 'This is a one-time setup step. Choose a password of at least 12 characters and store it safely.',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    createPassword: 'Create password and sign in',
    setupError: 'Could not create the password. Check it is at least 12 characters and both fields match.',
    logout: 'Logout',
    refresh: 'Refresh',
    overview: 'Overview',
    cars: 'Cars',
    bookings: 'Bookings',
    services: 'Service requests',
    notifications: 'Notifications',
    totalCars: 'Total cars',
    publishedCars: 'Published',
    availableCars: 'Available',
    newBookings: 'New bookings',
    newServices: 'New services',
    unread: 'Unread notifications',
    recentBookings: 'Recent bookings',
    recentServices: 'Recent service requests',
    addCar: 'Add car',
    editCar: 'Edit car',
    save: 'Save',
    delete: 'Delete',
    close: 'Close',
    archiveHint: 'To hide a car without deleting it, choose Archived or turn publishing off.',
    published: 'Published on website',
    status: 'Status',
    notes: 'Admin notes',
    customer: 'Customer',
    phone: 'Phone',
    branch: 'Branch',
    date: 'Date',
    reference: 'Reference',
    markRead: 'Mark read',
    markAllRead: 'Mark all read',
    read: 'Read',
    unreadLabel: 'Unread',
    external: 'External notification',
    empty: 'No data yet.',
    emptyBookings: 'No booking requests yet. New requests from the website will appear here.',
    emptyServices: 'No service requests yet. New requests from the website will appear here.',
    emptyNotifications: 'No notifications yet.',
    retry: 'Try again',
    loading: 'Loading…',
    saved: 'Saved successfully.',
    deleted: 'Car deleted.',
    confirmDelete: 'Delete this car permanently? Old bookings will keep the car name snapshot.',
    configError: 'Dashboard is not activated yet.',
    loginError: 'Could not sign in. Check the credentials and try again.',
    loadError: 'Some dashboard data could not be loaded. Visible data is kept; try refreshing.',
    price: 'Total price ₪',
    monthly: 'Monthly installment ₪',
    image: 'Main image URL',
    gallery: 'Gallery URLs (one per line)',
    featuresAr: 'المزايا بالعربية (ميزة في كل سطر)',
    featuresEn: 'Features in English (one per line)',
    specs: 'Specs JSON',
    specsHint: 'Leave [] if not ready, or paste the same SpecGroup structure used by the website.',
  },
} as const;

const leadStatuses: LeadStatus[] = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];
const carStatuses: CarStatus[] = ['available', 'reserved', 'sold', 'archived'];

function blankCar(): AdminCar {
  const id = `car-${Date.now()}`;
  return {
    status: 'available',
    isPublished: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    car: {
      id,
      nameAr: '',
      nameEn: '',
      brandAr: '',
      brandEn: '',
      model: '',
      category: 'السيدان',
      price: 0,
      pricePerMonth: 0,
      year: new Date().getFullYear(),
      mileage: 0,
      transmission: 'أوتوماتيك',
      fuelType: 'بنزين',
      bodyTypeAr: '',
      bodyTypeEn: '',
      engineAr: '',
      engineEn: '',
      drivetrainAr: '',
      drivetrainEn: '',
      locationAr: 'رام الله · الفرع الرئيسي',
      locationEn: 'Ramallah · Main Branch',
      conditionTagAr: 'جديد - وكالة',
      conditionTagEn: 'Brand New',
      seats: 5,
      image: '',
      gallery: [],
      featuresAr: [],
      featuresEn: [],
      specs: [],
      rating: 0,
      reviewsCount: 0,
      isFeatured: false,
      isNew: true,
      descriptionAr: '',
      descriptionEn: '',
    },
  };
}

function formatDate(value: string | null, lang: Lang): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-PS' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

const inputClass =
  'w-full rounded border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';
const labelClass = 'mb-1 block text-xs font-semibold text-text';
const primaryButtonClass =
  'flex items-center justify-center gap-2 rounded bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-subtle transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60';
const secondaryButtonClass =
  'flex items-center justify-center gap-2 rounded-lg border border-border bg-bg px-3 py-2 text-xs font-bold text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60';

function Brand({ lang }: { lang: Lang }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-white shadow-subtle">
        <CarIcon className="h-5 w-5 text-accent" />
      </div>
      <div>
        <span className="block text-base font-bold leading-tight text-text sm:text-lg">
          {lang === 'ar' ? 'SAQR للسيارات' : 'SAQR Cars'}
        </span>
        <span className="block text-[9px] font-medium tracking-widest text-text-muted sm:text-[10px]">SAQR AUTOMOTIVE</span>
      </div>
    </div>
  );
}

export function AdminApp() {
  const [lang, setLang] = useState<Lang>(() => ((localStorage.getItem('app_lang') || localStorage.getItem('saqrcar_admin_lang')) as Lang) || 'ar');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('app_theme') as 'light' | 'dark') || 'light');
  const t = labels[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [setupAvailable, setSetupAvailable] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [setupForm, setSetupForm] = useState({ password: '', passwordConfirmation: '' });
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [cars, setCars] = useState<AdminCar[]>([]);
  const [bookings, setBookings] = useState<BookingLead[]>([]);
  const [services, setServices] = useState<ServiceLead[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [editingCar, setEditingCar] = useState<AdminCar | null>(null);
  const [editingIsNew, setEditingIsNew] = useState(false);
  const carEditorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t.title;
    localStorage.setItem('app_lang', lang);
    localStorage.setItem('saqrcar_admin_lang', lang);
  }, [lang, dir, t.title]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    const results = await Promise.allSettled([
      adminApi.overview(),
      adminApi.cars(),
      adminApi.bookings(),
      adminApi.services(),
      adminApi.notifications(),
    ]);
    const [overviewResult, carsResult, bookingsResult, servicesResult, notificationsResult] = results;

    if (results.some((result) => result.status === 'rejected' && result.reason instanceof ApiError && result.reason.status === 401)) {
      setUsername('');
      setLoading(false);
      return;
    }

    if (carsResult.status === 'fulfilled') setCars(carsResult.value);
    if (bookingsResult.status === 'fulfilled') setBookings(bookingsResult.value);
    if (servicesResult.status === 'fulfilled') setServices(servicesResult.value);
    if (notificationsResult.status === 'fulfilled') setNotifications(notificationsResult.value);

    if (overviewResult.status === 'fulfilled') {
      setOverview(overviewResult.value);
    } else if (
      carsResult.status === 'fulfilled' &&
      bookingsResult.status === 'fulfilled' &&
      servicesResult.status === 'fulfilled' &&
      notificationsResult.status === 'fulfilled'
    ) {
      setOverview({
        carsTotal: carsResult.value.length,
        carsPublished: carsResult.value.filter((item) => item.isPublished && item.status !== 'archived').length,
        carsAvailable: carsResult.value.filter((item) => item.isPublished && item.status === 'available').length,
        bookingsTotal: bookingsResult.value.length,
        bookingsNew: bookingsResult.value.filter((item) => item.status === 'new').length,
        servicesTotal: servicesResult.value.length,
        servicesNew: servicesResult.value.filter((item) => item.status === 'new').length,
        unreadNotifications: notificationsResult.value.filter((item) => !item.isRead).length,
        recentBookings: bookingsResult.value.slice(0, 5),
        recentServices: servicesResult.value.slice(0, 5),
      });
    }

    if (results.some((result) => result.status === 'rejected')) {
      const configFailure = results.some(
        (result) =>
          result.status === 'rejected' &&
          result.reason instanceof ApiError &&
          (result.reason.code === 'DATABASE_NOT_CONFIGURED' || result.reason.code === 'ADMIN_NOT_CONFIGURED'),
      );
      if (configFailure) {
        try {
          const status = await adminApi.setupStatus();
          setAdminConfigured(status.adminConfigured);
          setSetupAvailable(status.setupAvailable);
          setError(status.adminConfigured ? t.loadError : t.configError);
        } catch {
          setError(t.loadError);
        }
      } else {
        setError(t.loadError);
      }
    }
    setLoading(false);
  }, [t.configError, t.loadError]);

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const status = await adminApi.setupStatus();
        if (cancelled) return;
        setAdminConfigured(status.adminConfigured);
        setSetupAvailable(status.setupAvailable);
        if (!status.adminConfigured && !status.setupAvailable) {
          setError(t.configError);
          return;
        }
      } catch {
        // The session check below still decides whether the dashboard can open.
      }

      try {
        const me = await adminApi.me();
        if (cancelled) return;
        setAdminConfigured(true);
        setUsername(me.username);
        await loadAll();
      } catch (caught) {
        if (
          !cancelled &&
          caught instanceof ApiError &&
          (caught.code === 'DATABASE_NOT_CONFIGURED' || caught.code === 'ADMIN_NOT_CONFIGURED')
        ) {
          try {
            const status = await adminApi.setupStatus();
            if (!cancelled) {
              setAdminConfigured(status.adminConfigured);
              setSetupAvailable(status.setupAvailable);
              setError(status.adminConfigured ? t.loadError : t.configError);
            }
          } catch {
            if (!cancelled) setError(t.loadError);
          }
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }
    void checkSession();
    return () => {
      cancelled = true;
    };
  }, [loadAll, t.configError, t.loadError]);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.isRead).length, [notifications]);

  useEffect(() => {
    if (!editingCar) return;
    const timer = window.setTimeout(() => {
      carEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      carEditorRef.current
        ?.querySelector<HTMLElement>('input:not([disabled]), select, textarea')
        ?.focus({ preventScroll: true });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [editingCar?.car.id, editingIsNew]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.login(loginForm.username.trim(), loginForm.password);
      setAdminConfigured(true);
      setUsername(result.username);
      setLoginForm({ username: '', password: '' });
      await loadAll();
    } catch (caught) {
      if (caught instanceof ApiError && (caught.code === 'DATABASE_NOT_CONFIGURED' || caught.code === 'ADMIN_NOT_CONFIGURED')) {
        try {
          const status = await adminApi.setupStatus();
          setAdminConfigured(status.adminConfigured);
          setSetupAvailable(status.setupAvailable);
          setError(status.adminConfigured ? t.loadError : t.configError);
        } catch {
          setError(t.loadError);
        }
      } else {
        setError(t.loginError);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.setup(setupForm.password, setupForm.passwordConfirmation);
      setSetupForm({ password: '', passwordConfirmation: '' });
      setSetupAvailable(false);
      setAdminConfigured(true);
      setUsername(result.username);
      await loadAll();
    } catch {
      setError(t.setupError);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await adminApi.logout();
    } finally {
      setUsername('');
      setOverview(null);
      setCars([]);
      setBookings([]);
      setServices([]);
      setNotifications([]);
    }
  }

  async function saveCar() {
    if (!editingCar) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const saved = await adminApi.saveCar(editingCar, editingIsNew);
      setCars((current) => {
        const exists = current.some((item) => item.car.id === saved.car.id);
        return exists ? current.map((item) => (item.car.id === saved.car.id ? saved : item)) : [...current, saved];
      });
      setEditingCar(null);
      setEditingIsNew(false);
      setMessage(t.saved);
      await loadAll();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t.loadError);
    } finally {
      setLoading(false);
    }
  }

  async function deleteCar(id: string) {
    if (!window.confirm(t.confirmDelete)) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await adminApi.deleteCar(id);
      setCars((current) => current.filter((item) => item.car.id !== id));
      setEditingCar(null);
      setEditingIsNew(false);
      setMessage(t.deleted);
      await loadAll();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t.loadError);
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div dir={dir} className="flex min-h-screen items-center justify-center bg-bg px-4 text-text">
        <div className="space-y-4 text-center">
          <Brand lang={lang} />
          <p className="text-sm text-text-muted">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!username) {
    return (
      <div dir={dir} className="flex min-h-screen items-center justify-center bg-bg px-4 py-10 text-text">
        <main className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-subtle">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <Brand lang={lang} />
              <h1 className="mt-5 text-lg font-bold text-text">{setupAvailable ? t.setupTitle : t.login}</h1>
              <p className="mt-1 text-xs text-text-muted">{t.subtitle}</p>
              {adminConfigured && !setupAvailable && (
                <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-success">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  {t.active}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className={secondaryButtonClass}
            >
              <Globe className="h-3.5 w-3.5 text-accent" /> {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>
          {setupAvailable ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <p className="rounded border border-border bg-bg px-3 py-2 text-sm text-text">{t.setupHint}</p>
              <div>
                <label className={labelClass} htmlFor="admin-new-password">{t.newPassword}</label>
                <input
                  id="admin-new-password"
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={setupForm.password}
                  onChange={(event) => setSetupForm({ ...setupForm, password: event.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="admin-confirm-password">{t.confirmPassword}</label>
                <input
                  id="admin-confirm-password"
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={setupForm.passwordConfirmation}
                  onChange={(event) => setSetupForm({ ...setupForm, passwordConfirmation: event.target.value })}
                />
              </div>
              {error && <p role="alert" className="rounded border border-error/30 bg-surface px-3 py-2 text-sm font-semibold text-error">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className={`${primaryButtonClass} w-full`}
              >
                {loading ? t.loading : t.createPassword}
              </button>
            </form>
          ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="admin-username">{t.username}</label>
              <input
                id="admin-username"
                className={inputClass}
                autoComplete="username"
                required
                value={loginForm.username}
                onChange={(event) => setLoginForm({ ...loginForm, username: event.target.value })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="admin-password">{t.password}</label>
              <input
                id="admin-password"
                className={inputClass}
                type="password"
                autoComplete="current-password"
                required
                value={loginForm.password}
                onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
              />
            </div>
            {error && <p role="alert" className="rounded border border-error/30 bg-surface px-3 py-2 text-sm font-semibold text-error">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className={`${primaryButtonClass} w-full`}
            >
              {loading ? t.loading : t.signIn}
            </button>
          </form>
          )}
        </main>
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: t.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'cars', label: t.cars, icon: <CarFront className="h-4 w-4" />, badge: cars.length },
    { id: 'bookings', label: t.bookings, icon: <CalendarCheck className="h-4 w-4" />, badge: overview?.bookingsNew ?? bookings.filter((item) => item.status === 'new').length },
    { id: 'services', label: t.services, icon: <Wrench className="h-4 w-4" />, badge: overview?.servicesNew ?? services.filter((item) => item.status === 'new').length },
    { id: 'notifications', label: t.notifications, icon: <Bell className="h-4 w-4" />, badge: unreadCount },
  ];

  return (
    <div dir={dir} className="min-h-screen bg-bg text-text">
      <header className="border-b border-border bg-surface shadow-subtle">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <Brand lang={lang} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-text">{t.title}</h1>
              {adminConfigured && (
                <span className="flex items-center gap-1.5 rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-success">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  {t.active}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-text-muted">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-text-muted sm:inline" dir="ltr">{username}</span>
            <button type="button" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className={secondaryButtonClass}>
              <Globe className="h-3.5 w-3.5 text-accent" /> {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={secondaryButtonClass}
              aria-label={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4 text-text-muted" /> : <Sun className="h-4 w-4 text-amber-400" />}
            </button>
            <button type="button" onClick={() => void loadAll()} className={secondaryButtonClass}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> {t.refresh}
            </button>
            <button type="button" onClick={() => void handleLogout()} className={`${primaryButtonClass} px-3 py-2 text-xs`}>
              <LogOut className="h-4 w-4" /> {t.logout}
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto border-t border-border px-4 py-3 sm:px-6 lg:px-8">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${tab === item.id ? 'border-accent bg-accent text-white' : 'border-border bg-bg text-text hover:border-accent hover:text-accent'}`}
            >
              {item.icon}
              {item.label}
              {Boolean(item.badge) && <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-bold text-accent">{item.badge}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {message && <p className="mb-4 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-semibold text-success">{message}</p>}
        {error && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error/30 bg-surface px-4 py-3 text-sm font-semibold text-error">
            <span>{error}</span>
            <button type="button" onClick={() => void loadAll()} className={secondaryButtonClass}>{t.retry}</button>
          </div>
        )}
        {loading && <p className="mb-4 text-sm font-semibold text-text-muted">{t.loading}</p>}

        {tab === 'overview' && (
          <section className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                [t.totalCars, overview?.carsTotal ?? cars.length],
                [t.publishedCars, overview?.carsPublished ?? cars.filter((item) => item.isPublished && item.status !== 'archived').length],
                [t.availableCars, overview?.carsAvailable ?? cars.filter((item) => item.isPublished && item.status === 'available').length],
                [t.newBookings, overview?.bookingsNew ?? bookings.filter((item) => item.status === 'new').length],
                [t.newServices, overview?.servicesNew ?? services.filter((item) => item.status === 'new').length],
                [t.unread, overview?.unreadNotifications ?? unreadCount],
              ].map(([label, value]) => (
                <article key={String(label)} className="rounded-lg border border-border bg-surface p-4 shadow-subtle">
                  <p className="text-xs font-bold text-text-muted">{label}</p>
                  <p className="mt-2 text-2xl font-bold text-text">{value}</p>
                </article>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <LeadPreview title={t.recentBookings} items={overview?.recentBookings ?? bookings.slice(0, 5)} lang={lang} empty={t.emptyBookings} />
              <LeadPreview title={t.recentServices} items={overview?.recentServices ?? services.slice(0, 5)} lang={lang} empty={t.emptyServices} />
            </div>
          </section>
        )}

        {tab === 'cars' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-text">{t.cars}</h2>
                <p className="text-sm text-text-muted">{t.archiveHint}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingCar(blankCar());
                  setEditingIsNew(true);
                }}
                className={primaryButtonClass}
              >
                <Plus className="h-4 w-4" /> {t.addCar}
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {cars.map((item) => (
                <article key={item.car.id} className="overflow-hidden rounded-lg border border-border bg-surface shadow-subtle">
                  {item.car.image && <img src={item.car.image} alt="" className="aspect-[16/10] w-full object-cover" />}
                  <div className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold">{lang === 'ar' ? item.car.nameAr : item.car.nameEn}</h3>
                        <p className="text-xs text-text-muted" dir="ltr">{item.car.id}</p>
                      </div>
                      <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{item.status}</span>
                    </div>
                    <p className="font-bold text-accent">{item.car.price.toLocaleString()} ₪</p>
                    <p className="text-xs text-text-muted">{item.isPublished ? t.published : '—'}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCar(structuredClone(item));
                        setEditingIsNew(false);
                      }}
                      className={`${secondaryButtonClass} w-full py-2 text-sm`}
                    >
                      {t.editCar}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {cars.length === 0 && <p className="rounded-lg bg-surface p-6 text-center text-text-muted">{t.empty}</p>}

            {editingCar && (
              <div ref={carEditorRef} className="scroll-mt-4">
                <CarEditor
                item={editingCar}
                isNew={editingIsNew}
                lang={lang}
                labels={t}
                loading={loading}
                onChange={setEditingCar}
                onSave={() => void saveCar()}
                onDelete={() => void deleteCar(editingCar.car.id)}
                  onClose={() => {
                    setEditingCar(null);
                    setEditingIsNew(false);
                  }}
                />
              </div>
            )}
          </section>
        )}

        {tab === 'bookings' && (
          <section className="space-y-4">
            <h2 className="text-base font-bold text-text">{t.bookings}</h2>
            {bookings.length === 0 && <Empty text={t.emptyBookings} />}
            {bookings.map((lead) => (
              <BookingCard
                key={lead.id}
                lead={lead}
                lang={lang}
                labels={t}
                onSave={async (status, notes) => {
                  const updated = await adminApi.updateBooking(lead.id, status, notes);
                  setBookings((current) => current.map((item) => (item.id === updated.id ? updated : item)));
                  setMessage(t.saved);
                  await loadAll();
                }}
              />
            ))}
          </section>
        )}

        {tab === 'services' && (
          <section className="space-y-4">
            <h2 className="text-base font-bold text-text">{t.services}</h2>
            {services.length === 0 && <Empty text={t.emptyServices} />}
            {services.map((lead) => (
              <ServiceCard
                key={lead.id}
                lead={lead}
                lang={lang}
                labels={t}
                onSave={async (status, notes) => {
                  const updated = await adminApi.updateService(lead.id, status, notes);
                  setServices((current) => current.map((item) => (item.id === updated.id ? updated : item)));
                  setMessage(t.saved);
                  await loadAll();
                }}
              />
            ))}
          </section>
        )}

        {tab === 'notifications' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-text">{t.notifications}</h2>
              <button
                type="button"
                disabled={unreadCount === 0}
                onClick={async () => {
                  await adminApi.markAllNotificationsRead();
                  await loadAll();
                }}
                className={primaryButtonClass}
              >
                {t.markAllRead}
              </button>
            </div>
            {notifications.length === 0 && <Empty text={t.emptyNotifications} />}
            {notifications.map((item) => (
              <article key={item.id} className={`rounded-lg border bg-surface p-4 shadow-subtle ${item.isRead ? 'border-border' : 'border-accent'}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-text-muted">{item.body}</p>
                    <p className="mt-2 text-xs text-text-muted">
                      {formatDate(item.createdAt, lang)} · {item.isRead ? t.read : t.unreadLabel} · {t.external}: {item.externalStatus}
                      {item.externalError ? ` — ${item.externalError}` : ''}
                    </p>
                  </div>
                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.markNotificationRead(item.id);
                        await loadAll();
                      }}
                      className={secondaryButtonClass}
                    >
                      {t.markRead}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-lg bg-surface p-6 text-center text-text-muted shadow-subtle">{text}</p>;
}

function LeadPreview({ title, items, lang, empty }: { title: string; items: Array<BookingLead | ServiceLead>; lang: Lang; empty: string }) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <h2 className="mb-4 font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-bold">{item.fullName}</p>
                <p className="text-xs text-text-muted" dir="ltr">{item.reference}</p>
              </div>
              <div className="text-end">
                <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{item.status}</span>
                <p className="mt-1 text-[11px] text-text-muted">{formatDate(item.createdAt, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function LeadControls({
  status,
  notes,
  labels: t,
  onSave,
}: {
  status: LeadStatus;
  notes: string | null;
  labels: (typeof labels)[Lang];
  onSave: (status: LeadStatus, notes: string | null) => Promise<void>;
}) {
  const [nextStatus, setNextStatus] = useState(status);
  const [nextNotes, setNextNotes] = useState(notes ?? '');
  const [saving, setSaving] = useState(false);
  useEffect(() => setNextStatus(status), [status]);
  useEffect(() => setNextNotes(notes ?? ''), [notes]);

  return (
    <div className="grid gap-3 border-t border-border pt-4 md:grid-cols-[180px_1fr_auto] md:items-end">
      <div>
        <label className={labelClass}>{t.status}</label>
        <select className={inputClass} value={nextStatus} onChange={(event) => setNextStatus(event.target.value as LeadStatus)}>
          {leadStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>{t.notes}</label>
        <input className={inputClass} value={nextNotes} onChange={(event) => setNextNotes(event.target.value)} />
      </div>
      <button
        type="button"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          try {
            await onSave(nextStatus, nextNotes.trim() || null);
          } finally {
            setSaving(false);
          }
        }}
        className={primaryButtonClass}
      >
        <Save className="h-4 w-4" /> {t.save}
      </button>
    </div>
  );
}

function BookingCard({ lead, lang, labels: t, onSave }: { lead: BookingLead; lang: Lang; labels: (typeof labels)[Lang]; onSave: (status: LeadStatus, notes: string | null) => Promise<void> }) {
  return (
    <article className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{lang === 'ar' ? lead.carNameAr : lead.carNameEn}</h3>
          <p className="text-xs text-text-muted" dir="ltr">{lead.reference} · {formatDate(lead.createdAt, lang)}</p>
        </div>
        <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{lead.status}</span>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-xs font-bold text-text-muted">{t.customer}</dt><dd>{lead.fullName}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.phone}</dt><dd dir="ltr"><a className="font-bold text-accent" href={`tel:${lead.phone}`}>{lead.phone}</a></dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.branch}</dt><dd>{lead.pickupLocation}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.date}</dt><dd>{lead.startDate ?? '—'}{lead.endDate ? ` → ${lead.endDate}` : ''}</dd></div>
      </dl>
      {lead.notes && <p className="rounded-lg bg-bg px-3 py-2 text-sm text-text-muted">{lead.notes}</p>}
      <LeadControls status={lead.status} notes={lead.adminNotes} labels={t} onSave={onSave} />
    </article>
  );
}

function ServiceCard({ lead, lang, labels: t, onSave }: { lead: ServiceLead; lang: Lang; labels: (typeof labels)[Lang]; onSave: (status: LeadStatus, notes: string | null) => Promise<void> }) {
  return (
    <article className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{lead.actionType}</h3>
          <p className="text-xs text-text-muted" dir="ltr">{lead.reference} · {formatDate(lead.createdAt, lang)}</p>
        </div>
        <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{lead.status}</span>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-xs font-bold text-text-muted">{t.customer}</dt><dd>{lead.fullName}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.phone}</dt><dd dir="ltr"><a className="font-bold text-accent" href={`tel:${lead.phone}`}>{lead.phone}</a></dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.branch}</dt><dd>{lead.location}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.date}</dt><dd>{lead.date ?? '—'}</dd></div>
      </dl>
      {lead.notes && <p className="rounded-lg bg-bg px-3 py-2 text-sm text-text-muted">{lead.notes}</p>}
      <LeadControls status={lead.status} notes={lead.adminNotes} labels={t} onSave={onSave} />
    </article>
  );
}

function CarEditor({
  item,
  isNew,
  lang,
  labels: t,
  loading,
  onChange,
  onSave,
  onDelete,
  onClose,
}: {
  item: AdminCar;
  isNew: boolean;
  lang: Lang;
  labels: (typeof labels)[Lang];
  loading: boolean;
  onChange: (item: AdminCar) => void;
  onSave: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const car = item.car;
  const [specsText, setSpecsText] = useState(() => JSON.stringify(car.specs, null, 2));
  const [specsError, setSpecsError] = useState('');

  useEffect(() => {
    setSpecsText(JSON.stringify(item.car.specs, null, 2));
    setSpecsError('');
  }, [item.car.id]);

  const updateCar = (patch: Partial<Car>) => onChange({ ...item, car: { ...car, ...patch } });
  const textField = (label: string, key: keyof Car, dir?: 'ltr' | 'rtl') => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        dir={dir}
        value={String(car[key] ?? '')}
        onChange={(event) => updateCar({ [key]: event.target.value } as Partial<Car>)}
      />
    </div>
  );
  const numberField = (label: string, key: keyof Car, step = '1') => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        type="number"
        step={step}
        value={Number(car[key] ?? 0)}
        onChange={(event) => updateCar({ [key]: Number(event.target.value) } as Partial<Car>)}
      />
    </div>
  );

  return (
    <section className="rounded-lg border border-accent/50 bg-surface p-5 shadow-subtle sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{isNew ? t.addCar : `${t.editCar}: ${lang === 'ar' ? car.nameAr : car.nameEn}`}</h3>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={secondaryButtonClass} aria-label={t.close}>
            <X className="h-4 w-4" /> {t.close}
          </button>
          {!isNew && (
            <button type="button" onClick={onDelete} className="flex items-center justify-center gap-2 rounded border border-error/30 bg-surface px-4 py-2.5 text-sm font-bold text-error">
              <Trash2 className="h-4 w-4" /> {t.delete}
            </button>
          )}
          <button
            type="button"
            disabled={loading || Boolean(specsError)}
            onClick={onSave}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {t.save}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <label className={labelClass}>ID</label>
          <input className={inputClass} dir="ltr" disabled={!isNew} value={car.id} onChange={(event) => updateCar({ id: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>{t.status}</label>
          <select className={inputClass} value={item.status} onChange={(event) => onChange({ ...item, status: event.target.value as CarStatus })}>
            {carStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={item.isPublished} onChange={(event) => onChange({ ...item, isPublished: event.target.checked })} />
          {t.published}
        </label>

        {textField('الاسم بالعربية', 'nameAr')}
        {textField('Name in English', 'nameEn', 'ltr')}
        {textField('العلامة بالعربية', 'brandAr')}
        {textField('Brand in English', 'brandEn', 'ltr')}
        {textField('الموديل / Model', 'model')}
        <div>
          <label className={labelClass}>الفئة / Category</label>
          <select className={inputClass} value={car.category} onChange={(event) => updateCar({ category: event.target.value as Car['category'] })}>
            {['السيدان', 'السيارات متعددة الاستخدامات SUV', 'الهجينة HEV', 'العائلية والفخمة'].map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        {numberField(t.price, 'price')}
        {numberField(t.monthly, 'pricePerMonth')}
        {numberField('السنة / Year', 'year')}
        {numberField('الممشى كم / Mileage KM', 'mileage')}
        <div>
          <label className={labelClass}>ناقل الحركة</label>
          <select className={inputClass} value={car.transmission} onChange={(event) => updateCar({ transmission: event.target.value as Car['transmission'] })}>
            <option value="أوتوماتيك">أوتوماتيك</option>
            <option value="يدوي">يدوي</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>الوقود</label>
          <select className={inputClass} value={car.fuelType} onChange={(event) => updateCar({ fuelType: event.target.value as Car['fuelType'] })}>
            <option value="بنزين">بنزين</option>
            <option value="كهرباء">كهرباء</option>
            <option value="هجين">هجين</option>
          </select>
        </div>
        {textField('نوع الهيكل بالعربية', 'bodyTypeAr')}
        {textField('Body type in English', 'bodyTypeEn', 'ltr')}
        {textField('المحرك بالعربية', 'engineAr')}
        {textField('Engine in English', 'engineEn', 'ltr')}
        {textField('الدفع بالعربية', 'drivetrainAr')}
        {textField('Drivetrain in English', 'drivetrainEn', 'ltr')}
        {textField('الموقع بالعربية', 'locationAr')}
        {textField('Location in English', 'locationEn', 'ltr')}
        {textField('شارة الحالة بالعربية', 'conditionTagAr')}
        {textField('Condition tag in English', 'conditionTagEn', 'ltr')}
        {numberField('المقاعد / Seats', 'seats')}
        {numberField('التقييم / Rating', 'rating', '0.1')}
        {numberField('عدد التقييمات / Reviews', 'reviewsCount')}
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={Boolean(car.isFeatured)} onChange={(event) => updateCar({ isFeatured: event.target.checked })} />
          مميزة / Featured
        </label>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={Boolean(car.isNew)} onChange={(event) => updateCar({ isNew: event.target.checked })} />
          جديدة / New
        </label>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <label className={labelClass}>{t.image}</label>
          <input className={inputClass} dir="ltr" value={car.image} onChange={(event) => updateCar({ image: event.target.value })} />
          {car.image && <img src={car.image} alt="" className="mt-3 h-48 w-full rounded-lg border border-border object-cover" />}
        </div>
        <div>
          <label className={labelClass}>{t.gallery}</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.gallery.join('\n')} onChange={(event) => updateCar({ gallery: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.featuresAr}</label>
          <textarea className={inputClass} rows={5} value={car.featuresAr.join('\n')} onChange={(event) => updateCar({ featuresAr: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.featuresEn}</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.featuresEn.join('\n')} onChange={(event) => updateCar({ featuresEn: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.specs}</label>
          <textarea
            className={inputClass}
            dir="ltr"
            rows={8}
            value={specsText}
            onChange={(event) => {
              setSpecsText(event.target.value);
              try {
                const parsed = JSON.parse(event.target.value) as Car['specs'];
                if (!Array.isArray(parsed)) throw new Error('Specs must be an array');
                setSpecsError('');
                updateCar({ specs: parsed });
              } catch {
                setSpecsError(t.specsHint);
              }
            }}
          />
          <p className={`mt-1 text-xs ${specsError ? 'font-bold text-error' : 'text-text-muted'}`}>{specsError || t.specsHint}</p>
        </div>
        <div>
          <label className={labelClass}>الوصف بالعربية</label>
          <textarea className={inputClass} rows={5} value={car.descriptionAr} onChange={(event) => updateCar({ descriptionAr: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Description in English</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.descriptionEn} onChange={(event) => updateCar({ descriptionEn: event.target.value })} />
        </div>
      </div>
    </section>
  );
}
