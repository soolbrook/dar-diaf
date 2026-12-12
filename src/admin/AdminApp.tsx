import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  BedDouble,
  KeyRound,
  Sparkles,
  Users,
  ConciergeBell,
  UtensilsCrossed,
  Tag,
  Star,
  Wallet,
  BarChart3,
  UserCog,
  FileText,
  Images,
  Bell,
  History,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Plus,
  Globe,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/translations';
import { adminFetch, canDo, StaffUser } from './api';
import { ADMIN_I18N, AdminModuleKey } from './i18n';
import { AdminLogin } from './components/AdminLogin';
import { AdminTranslateBoundary } from './components/AdminTranslateBoundary';
import { LoadingState } from './components/AdminUI';
import { DashboardModule } from './modules/DashboardModule';
import { ReservationsModule } from './modules/ReservationsModule';
import { CalendarModule } from './modules/CalendarModule';
import { RoomsModule } from './modules/RoomsModule';
import { FrontDeskModule } from './modules/FrontDeskModule';
import { HousekeepingModule } from './modules/HousekeepingModule';
import { GuestsModule } from './modules/GuestsModule';
import { ServicesModule } from './modules/ServicesModule';
import { RestaurantModule } from './modules/RestaurantModule';
import { PromotionsModule } from './modules/PromotionsModule';
import { ReviewsModule } from './modules/ReviewsModule';
import { FinanceModule } from './modules/FinanceModule';
import { ReportsModule } from './modules/ReportsModule';
import { CmsModule, MediaGalleryModule } from './modules/CmsMediaModule';
import {
  ActivityLogsModule,
  NotificationsModule,
  SettingsModule,
  StaffModule,
} from './modules/SystemModules';

interface NavItem {
  key: AdminModuleKey;
  permission: string;
  icon: any;
  optionalServiceCode?: string;
}

export function AdminApp({ onBackToSite }: { onBackToSite: () => void }) {
  const { language, setLanguage } = useLanguage();
  const t = ADMIN_I18N[language];

  const [user, setUser] = useState<StaffUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currency, setCurrency] = useState('DZD');
  const [unreadCount, setUnreadCount] = useState(0);
  const [offeredServiceCodes, setOfferedServiceCodes] = useState<string[]>(['restaurant']);
  const [newBookingTrigger, setNewBookingTrigger] = useState(0);

  const loadMeta = useCallback(async () => {
    try {
      const [settingsRes, notifRes] = await Promise.all([
        adminFetch('/settings').catch(() => null),
        adminFetch('/notifications').catch(() => null),
      ]);
      if (settingsRes?.settings?.currency) {
        setCurrency(settingsRes.settings.currency);
      }
      if (Array.isArray(settingsRes?.offeredServices)) {
        setOfferedServiceCodes(
          settingsRes.offeredServices
            .filter((s: any) => s.is_offered && s.is_enabled)
            .map((s: any) => s.code)
        );
      }
      if (typeof notifRes?.unreadCount === 'number') {
        setUnreadCount(notifRes.unreadCount);
      }
    } catch {
      // Ignore secondary metadata error
    }
  }, []);

  useEffect(() => {
    adminFetch<{ user: StaffUser }>('/auth/me')
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (user) {
      loadMeta();
    }
  }, [user, loadMeta]);

  const navGroups = useMemo(
    () =>
      [
        {
          title: t.groups.overview,
          items: [{ key: 'dashboard', permission: 'dashboard.view', icon: LayoutDashboard }] as NavItem[],
        },
        {
          title: t.groups.operations,
          items: [
            { key: 'reservations', permission: 'reservations.view', icon: CalendarCheck },
            { key: 'calendar', permission: 'reservations.view', icon: CalendarDays },
            { key: 'rooms', permission: 'rooms.view', icon: BedDouble },
            { key: 'frontdesk', permission: 'checkin.manage', icon: KeyRound },
            { key: 'housekeeping', permission: 'housekeeping.view', icon: Sparkles },
            { key: 'guests', permission: 'guests.view', icon: Users },
          ] as NavItem[],
        },
        {
          title: t.groups.services,
          items: [
            { key: 'services', permission: 'services.view', icon: ConciergeBell },
            {
              key: 'restaurant',
              permission: 'restaurant.view',
              icon: UtensilsCrossed,
              optionalServiceCode: 'restaurant',
            },
            { key: 'promotions', permission: 'promotions.manage', icon: Tag },
            { key: 'reviews', permission: 'reviews.manage', icon: Star },
          ] as NavItem[],
        },
        {
          title: t.groups.business,
          items: [
            { key: 'finance', permission: 'finance.view', icon: Wallet },
            { key: 'reports', permission: 'reports.view', icon: BarChart3 },
            { key: 'staff', permission: 'staff.manage', icon: UserCog },
          ] as NavItem[],
        },
        {
          title: t.groups.website,
          items: [
            { key: 'cms', permission: 'cms.manage', icon: FileText },
            { key: 'media', permission: 'media.manage', icon: Images },
          ] as NavItem[],
        },
        {
          title: t.groups.system,
          items: [
            { key: 'notifications', permission: 'notifications.view', icon: Bell },
            { key: 'logs', permission: 'logs.view', icon: History },
            { key: 'settings', permission: 'settings.manage', icon: Settings },
          ] as NavItem[],
        },
      ]
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            if (!canDo(user, item.permission)) return false;
            if (item.optionalServiceCode && !offeredServiceCodes.includes(item.optionalServiceCode)) {
              return false;
            }
            return true;
          }),
        }))
        .filter((g) => g.items.length > 0),
    [t, user, offeredServiceCodes]
  );

  const handleLogout = async () => {
    try {
      await adminFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore
    }
    setUser(null);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0F1B1B] flex items-center justify-center">
        <LoadingState label="Initializing Hotel Dar Diaf Management Suite..." />
      </div>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onSuccess={(u) => {
          setUser(u);
          setActiveModule('dashboard');
        }}
        onBackToSite={onBackToSite}
      />
    );
  }

  const navigateModule = (mod: AdminModuleKey) => {
    setActiveModule(mod);
    setSidebarOpen(false);
  };

  const handleQuickNewBooking = () => {
    setActiveModule('reservations');
    setNewBookingTrigger((c) => c + 1);
  };

  return (
    <div className="min-h-screen bg-[#F7F3E9] text-[#0F1B1B] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#0F1B1B]/75 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Luxury Dark Green Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 inset-y-0 start-0 z-50 w-68 h-screen bg-[#0F1B1B] text-[#F7F3E9] border-e border-[#0F1B1B]/15 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0'
        }`}
      >
        {/* Brand Crest Header */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => navigateModule('dashboard')}
            className="flex items-center gap-3 text-start group"
          >
            <img
              src="/assets/media/dar-diaf-crest.png"
              alt="Hotel Dar Diaf"
              className="h-9 w-auto object-contain drop-shadow-[0_1px_8px_rgba(210,180,132,0.25)]"
            />
            <span className="h-6 w-px bg-gradient-to-b from-transparent via-[#D2B484]/40 to-transparent" />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-lg text-[#F7F3E9] group-hover:text-[#D2B484] transition-colors">
                Hotel Dar Diaf
              </span>
              <span className="mt-1 text-[8.5px] font-semibold tracking-[0.22em] uppercase text-[#D2B484]/90">
                Bouchaoui 3 · PMS
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-[#A1A1AA] hover:text-[#F7F3E9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#787670]">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-no-scale
                      onClick={() => navigateModule(item.key)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[5px] text-[13px] font-medium transition-colors ${
                        active
                          ? 'bg-[#D2B484]/14 text-[#D2B484] border border-[#D2B484]/35'
                          : 'text-[#B8B6B0] hover:text-[#F7F3E9] hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#D2B484]' : 'text-[#8E8C86]'}`} />
                        <span className="truncate">{t.nav[item.key]}</span>
                      </span>
                      {item.key === 'notifications' && unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#D2B484] text-[#0F1B1B] text-[10px] font-bold tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Staff User Footer */}
        <div className="p-3 border-t border-white/10 bg-[#0F1B1B]/60 shrink-0">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F7F3E9] truncate">{user.full_name}</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#D2B484] truncate">
                {user.role.replace(/_/g, ' ')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title={t.common.signOut}
              className="p-2 rounded-[4px] bg-[#0F1B1B] border border-white/10 text-[#A1A1AA] hover:text-rose-300 hover:border-rose-400/40"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area — Warm Beige #F7F3E9 Workspace */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F7F3E9] text-[#0F1B1B]">
        {/* Clean Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-[#F7F3E9]/95 backdrop-blur-md border-b border-[#0F1B1B]/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-[4px] bg-[#0F1B1B] text-[#F7F3E9]"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F1B1B] truncate">{t.nav[activeModule]}</p>
              <p className="hidden sm:block text-[11px] text-[#525E5B]">
                Dar Diaf Bouchaoui · Quartier Dar Diaf, Alger · {currency}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {canDo(user, 'reservations.manage') && (
              <button
                type="button"
                onClick={handleQuickNewBooking}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F1B1B] text-[#F7F3E9] text-[11px] font-semibold uppercase tracking-[0.1em] rounded-[4px] hover:bg-[#192D2D] transition-colors"
              >
                <Plus className="h-3.5 w-3.5 text-[#D2B484]" />
                <span>{t.common.newBooking}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackToSite}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-[#EFE9DA] border border-[#0F1B1B]/15 rounded-[4px] text-xs font-medium text-[#0F1B1B] hover:bg-[#E5DEC9] hover:border-[#0F1B1B]/30 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t.common.viewSite}</span>
            </button>

            {/* Language Toggle EN / FR / AR */}
            <div className="flex items-center gap-0.5 bg-[#EFE9DA] border border-[#0F1B1B]/15 rounded-[4px] p-0.5">
              <Globe className="h-3.5 w-3.5 text-[#8A6B38] mx-1.5 hidden sm:block" />
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-[3px] transition-colors ${
                    language === l.code
                      ? 'bg-[#0F1B1B] text-[#F7F3E9]'
                      : 'text-[#42504D] hover:text-[#0F1B1B]'
                  }`}
                >
                  {l.shortLabel}
                </button>
              ))}
            </div>

            {/* Notifications Button */}
            {canDo(user, 'notifications.view') && (
              <button
                type="button"
                onClick={() => navigateModule('notifications')}
                className="relative inline-flex items-center justify-center h-9 w-9 rounded-[4px] bg-[#EFE9DA] border border-[#0F1B1B]/15 text-[#0F1B1B] hover:bg-[#E5DEC9] hover:border-[#0F1B1B]/35 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 h-4 min-w-4 px-1 rounded-full bg-[#0F1B1B] text-[#D2B484] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Active Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <AdminTranslateBoundary>
          {activeModule === 'dashboard' && (
            <DashboardModule currency={currency} onNavigate={navigateModule} />
          )}
          {activeModule === 'reservations' && (
            <ReservationsModule
              currency={currency}
              canManage={canDo(user, 'reservations.manage')}
              openCreateTrigger={newBookingTrigger}
            />
          )}
          {activeModule === 'calendar' && <CalendarModule currency={currency} />}
          {activeModule === 'rooms' && (
            <RoomsModule
              currency={currency}
              canManageRooms={canDo(user, 'rooms.manage')}
              canManagePricing={canDo(user, 'pricing.manage')}
            />
          )}
          {activeModule === 'frontdesk' && (
            <FrontDeskModule currency={currency} canManage={canDo(user, 'checkin.manage')} />
          )}
          {activeModule === 'housekeeping' && (
            <HousekeepingModule canManage={canDo(user, 'housekeeping.manage')} />
          )}
          {activeModule === 'guests' && (
            <GuestsModule currency={currency} canManage={canDo(user, 'guests.manage')} />
          )}
          {activeModule === 'services' && (
            <ServicesModule
              currency={currency}
              canManage={canDo(user, 'services.manage')}
              onServicesChanged={loadMeta}
            />
          )}
          {activeModule === 'restaurant' && (
            <RestaurantModule currency={currency} canManage={canDo(user, 'restaurant.manage')} />
          )}
          {activeModule === 'promotions' && (
            <PromotionsModule currency={currency} canManage={canDo(user, 'promotions.manage')} />
          )}
          {activeModule === 'reviews' && <ReviewsModule />}
          {activeModule === 'finance' && (
            <FinanceModule currency={currency} canManage={canDo(user, 'finance.manage')} />
          )}
          {activeModule === 'reports' && <ReportsModule currency={currency} />}
          {activeModule === 'staff' && <StaffModule />}
          {activeModule === 'cms' && <CmsModule />}
          {activeModule === 'media' && <MediaGalleryModule />}
          {activeModule === 'notifications' && (
            <NotificationsModule onUnreadChange={loadMeta} />
          )}
          {activeModule === 'logs' && <ActivityLogsModule />}
          {activeModule === 'settings' && (
            <SettingsModule
              onSettingsSaved={(s) => {
                if (s?.currency) setCurrency(s.currency);
              }}
            />
          )}
          </AdminTranslateBoundary>
        </main>
      </div>
    </div>
  );
}

export default AdminApp;
