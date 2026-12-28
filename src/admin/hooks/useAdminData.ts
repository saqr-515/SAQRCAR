import { useCallback, useRef, useState } from 'react';
import { ApiError } from '../../services/api';
import { cloneSiteSettings, defaultSiteSettings, type SiteSettings } from '../../types/site-settings';
import { adminApi } from '../api';
import type { AdminLabels } from '../labels';
import type {
  AdminCar,
  AdminNotification,
  BookingLead,
  OverviewStats,
  ServiceLead,
} from '../types';

interface UseAdminDataOptions {
  labels: AdminLabels;
  onUnauthorized: () => void;
  onSetupStatus: (status: { adminConfigured: boolean; setupAvailable: boolean }) => void;
}

export function useAdminData({ labels: t, onUnauthorized, onSetupStatus }: UseAdminDataOptions) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [cars, setCars] = useState<AdminCar[]>([]);
  const [bookings, setBookings] = useState<BookingLead[]>([]);
  const [services, setServices] = useState<ServiceLead[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(() => cloneSiteSettings(defaultSiteSettings));
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const callbacksRef = useRef({ onUnauthorized, onSetupStatus });
  callbacksRef.current = { onUnauthorized, onSetupStatus };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    const results = await Promise.allSettled([
      adminApi.overview(),
      adminApi.cars(),
      adminApi.bookings(),
      adminApi.services(),
      adminApi.notifications(),
      adminApi.settings(),
    ]);
    const [overviewResult, carsResult, bookingsResult, servicesResult, notificationsResult, settingsResult] =
      results;

    if (results.some((result) => result.status === 'rejected' && result.reason instanceof ApiError && result.reason.status === 401)) {
      callbacksRef.current.onUnauthorized();
      setLoading(false);
      return;
    }

    if (carsResult.status === 'fulfilled') setCars(carsResult.value);
    if (bookingsResult.status === 'fulfilled') setBookings(bookingsResult.value);
    if (servicesResult.status === 'fulfilled') setServices(servicesResult.value);
    if (notificationsResult.status === 'fulfilled') setNotifications(notificationsResult.value);
    if (settingsResult.status === 'fulfilled') {
      setSettings(settingsResult.value);
      setSettingsLoaded(true);
    }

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

    // A settings-only failure keeps the visible data and blocks settings
    // saving until a refresh succeeds, instead of showing a general error.
    const coreResults = results.slice(0, 5);
    if (coreResults.some((result) => result.status === 'rejected')) {
      const configFailure = coreResults.some(
        (result) =>
          result.status === 'rejected' &&
          result.reason instanceof ApiError &&
          (result.reason.code === 'DATABASE_NOT_CONFIGURED' || result.reason.code === 'ADMIN_NOT_CONFIGURED'),
      );
      if (configFailure) {
        try {
          const status = await adminApi.setupStatus();
          callbacksRef.current.onSetupStatus(status);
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

  const clearAll = useCallback(() => {
    setOverview(null);
    setCars([]);
    setBookings([]);
    setServices([]);
    setNotifications([]);
    setSettings(cloneSiteSettings(defaultSiteSettings));
    setSettingsLoaded(false);
  }, []);

  return {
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
  };
}
