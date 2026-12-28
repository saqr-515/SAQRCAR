import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  CarFront,
  Globe,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  Sun,
  Wrench,
} from 'lucide-react';
import { ApiError } from '../services/api';
import type { SiteSettings } from '../types/site-settings';
import { adminApi } from './api';
import { Brand } from './components/Brand';
import { CarEditor } from './components/CarEditor';
import { BookingCard, Empty, LeadPreview, ServiceCard } from './components/LeadCards';
import { SettingsPanel } from './components/SettingsPanel';
import { useAdminData } from './hooks/useAdminData';
import {
  blankCar,
  formatDate,
  inputClass,
  labelClass,
  labels,
  primaryButtonClass,
  secondaryButtonClass,
  type Lang,
  type Tab,
} from './labels';
import type { AdminCar } from './types';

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
  const [setupForm, setSetupForm] = useState({ setupToken: '', password: '', passwordConfirmation: '' });
  const [tab, setTab] = useState<Tab>('overview');
  const {
    loading,
    setLoading,
    message,
    setMessage,
    error,
    setError,
    overview,
    cars,
    setCars,
    bookings,
    setBookings,
    services,
    setServices,
    notifications,
    settings,
    setSettings,
    settingsLoaded,
    setSettingsLoaded,
    loadAll,
    clearAll,
  } = useAdminData({
    labels: t,
    onUnauthorized: () => setUsername(''),
    onSetupStatus: (status) => {
      setAdminConfigured(status.adminConfigured);
      setSetupAvailable(status.setupAvailable);
    },
  });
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
      const result = await adminApi.setup(setupForm.setupToken.trim(), setupForm.password, setupForm.passwordConfirmation);
      setSetupForm({ setupToken: '', password: '', passwordConfirmation: '' });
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
      clearAll();
    }
  }

  async function saveSettings(nextSettings: SiteSettings) {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const saved = await adminApi.saveSettings(nextSettings);
      setSettings(saved);
      setSettingsLoaded(true);
      setMessage(t.saved);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t.loadError);
    } finally {
      setLoading(false);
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
                <label className={labelClass} htmlFor="admin-setup-token">{t.setupToken}</label>
                <input
                  id="admin-setup-token"
                  className={inputClass}
                  type="password"
                  autoComplete="off"
                  required
                  value={setupForm.setupToken}
                  onChange={(event) => setSetupForm({ ...setupForm, setupToken: event.target.value })}
                />
                <p className="mt-1 text-xs text-text-muted">{t.setupTokenHint}</p>
              </div>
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
    { id: 'settings', label: t.settings, icon: <Settings className="h-4 w-4" /> },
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

        {tab === 'settings' && (
          <SettingsPanel
            labels={t}
            settings={settings}
            loaded={settingsLoaded}
            loading={loading}
            onSave={saveSettings}
          />
        )}
      </main>
    </div>
  );
}

