/**
 * Phase 6 — Demo application mount.
 *
 * Routes (admin panel prefixed /admin per Phase 4 routing decision;
 * original slugs preserved exactly — DEMO-NAV-001):
 * - /admin/login, /admin (Welcome), /admin/shop, /admin/hr dashboards
 * - /admin/{slug}[/create|/{id}|/{id}/edit|/{id}/comments] resources
 * - /admin/profile (edit profile)
 * - /app/login|register|password-reset[/{token}]|email-verification
 * - /app/new (RegisterTeam), /app/{tenant}/settings (empty per spec)
 *
 * Chrome data is live from the store: nav badges (DEMO-NAV-001
 * predicates), global search over the 5 searchable resources
 * (DEMO_RESOURCE_INDEX §3), database notifications, session user,
 * tenants. Seed/reset is exposed in the user menu.
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { GlobalSearchGroupDef } from '../components/navigation';
import { useNotifications } from '../components/notifications';
import type { DatabaseNotificationRecord } from '../components/notifications/types';
import {
  EditProfilePage,
  EmailVerificationPromptPage,
  LoginPage,
  RegisterPage,
  RequestPasswordResetPage,
  ResetPasswordPage,
} from '../components/panels';
import { TextInput } from '../components/forms';
import { Button } from '../components/primitives';
import { Section } from '../components/schemas/Section';
import {
  AppShell,
  adminNavigation,
  adminPanelLayout,
  buildAppPanelLayout,
  tenantIdForPath,
  type Navigate,
} from '../layout';
import type { PanelLayoutConfig, ShellChromeData } from '../layout/types';
import { useAppState, usePersistenceStatus, useStore } from '../state/react';
import { navBadges, sessionUser } from '../state/selectors';
import { notificationsForUser } from '../state/relationships';
import { applyThemeVariant } from '../tokens/theme';
import { HrDashboard, ShopDashboard, WelcomeDashboard } from './dashboards';
import {
  ResourceCreatePage,
  ResourceEditPage,
  ResourceListPage,
  ResourceManageRelatedPage,
  ResourceViewPage,
} from './engine';
import { blogResources } from './resources/blog';
import { hrResources } from './resources/hr';
import { projectResources } from './resources/projects';
import { shopResources } from './resources/shop';
import {
  recordTitle,
  resourceBasePath,
  type DemoCtx,
  type DemoRecord,
  type ResourceDef,
} from './types';

export const ALL_RESOURCES: ResourceDef[] = [
  ...shopResources,
  ...hrResources,
  ...projectResources,
  ...blogResources,
];

/** Seeded demo account prefill (DEMO-PAGE-001, public demo credentials). */
const DEMO_LOGIN = {
  email: 'admin@filamentphp.com',
  password: 'demo.Filament@2021!',
  remember: true,
};

function useDemoCtx(navigate: Navigate): DemoCtx {
  const store = useStore();
  const state = useAppState();
  const notifications = useNotifications();
  return useMemo<DemoCtx>(() => {
    const all = (collection: Parameters<DemoCtx['all']>[0], includeTrashed = false) =>
      Object.values(state.entities[collection]).filter(
        (record) =>
          includeTrashed ||
          !(record as { deletedAt?: string | null }).deletedAt,
      ) as unknown as DemoRecord[];
    const get = (collection: Parameters<DemoCtx['get']>[0], id: unknown) =>
      id ? ((state.entities[collection][String(id)] as unknown as DemoRecord) ?? null) : null;
    return {
      store,
      state,
      navigate,
      all,
      get,
      rel: (collection, id, field = 'name') => {
        const record = get(collection, id);
        return record ? String(record[field] ?? '') : '';
      },
      toast: (input) => {
        notifications.toast(input);
      },
      notifyDb: (input) => {
        const user = sessionUser(state);
        if (!user) return;
        store.createNotification({
          userId: user.id,
          title: input.title,
          body: input.body ?? null,
          status: null,
          actions: null,
          readAt: null,
        });
      },
    };
  }, [store, state, navigate, notifications]);
}

function searchGroups(ctx: DemoCtx): GlobalSearchGroupDef[] {
  return ALL_RESOURCES.filter((def) => def.globalSearch).map((def) => ({
    label: def.label,
    results: ctx.all(def.collection).map((record) => {
      const detail = def.globalSearch!.detail?.(record, ctx);
      return {
        id: `${def.slug}-${record.id}`,
        title: recordTitle(def, record),
        href:
          def.globalSearch!.target === 'view'
            ? `${resourceBasePath(def)}/${record.id}`
            : `${resourceBasePath(def)}/${record.id}/edit`,
        details: detail ? { [detail.label]: detail.value } : undefined,
        searchText: def.globalSearch!.attributes(record, ctx).join(' '),
      };
    }),
  }));
}

function adminPanelWithBadges(ctx: DemoCtx): PanelLayoutConfig {
  const badges = navBadges(ctx.state);
  const badgeById: Record<string, number> = {
    products: badges.products,
    orders: badges.orders,
    'leave-requests': badges.leaveRequests,
    expenses: badges.expenses,
    projects: badges.projects,
    tasks: badges.tasks,
  };
  return {
    ...adminPanelLayout,
    navigation: adminNavigation.map((group) => ({
      ...group,
      items: group.items.map((item) =>
        item.id && item.id in badgeById
          ? { ...item, badge: badgeById[item.id] }
          : item,
      ),
    })),
  };
}

function chromeData(
  ctx: DemoCtx,
  panel: PanelLayoutConfig,
  navigate: Navigate,
): ShellChromeData {
  const user = sessionUser(ctx.state);
  const teams = ctx.all('teams');
  const currentTenantId = ctx.state.session.tenantId ?? teams[0]?.id;
  const dbNotifications: DatabaseNotificationRecord[] = user
    ? notificationsForUser(ctx.state, user.id).map((n) => ({
        id: n.id,
        data: {
          title: n.title,
          body: n.body ?? undefined,
          status: (n.status as DatabaseNotificationRecord['data']['status']) ?? undefined,
        },
        readAt: n.readAt,
        createdAt: n.createdAt,
      }))
    : [];
  return {
    user: { name: !user?.name || user.name === 'Admin' ? 'Demo User' : user.name, email: user?.email }, // legacy localStorage 'Admin' seed migration
    // Official-ish menu: Profile, theme switcher (shell), sign out.
    // Gallery/factory-reset removed; one reset kept for demo data.
    userMenuItems: [
      {
        id: 'profile',
        label: 'Profile',
        icon: 'o-user-circle',
        onClick: () =>
          navigate(panel.id === 'admin' ? '/admin/profile' : '/app/profile'),
      },
      {
        id: 'reset-demo',
        label: 'Reset demo data',
        icon: 'o-arrow-path',
        onClick: () => {
          ctx.store.resetDemoData();
          ctx.toast({ title: 'Demo data reset', status: 'success' });
        },
      },
    ],
    currentTenant:
      panel.tenancy && currentTenantId
        ? {
            id: currentTenantId,
            name: ctx.rel('teams', currentTenantId) || 'Team',
            href: `/app/${currentTenantId}/settings`,
          }
        : undefined,
    tenants: panel.tenancy
      ? teams.map((team) => ({
          id: team.id,
          name: String(team.name),
          href: `/app/${team.id}/settings`,
        }))
      : undefined,
    searchGroups: panel.globalSearch ? searchGroups(ctx) : undefined,
    notifications: dbNotifications,
    notificationHandlers: {
      markAsRead: (id) => ctx.store.markNotificationRead(id),
      markAllAsRead: () => {
        if (user) ctx.store.markAllNotificationsRead(user.id);
      },
      remove: (id) => ctx.store.deleteNotification(id),
      clearAll: () => {
        for (const n of dbNotifications) ctx.store.deleteNotification(n.id);
      },
    },
    onLogout: () => {
      ctx.store.logout();
      navigate(panel.id === 'admin' ? '/admin/login' : '/app/login');
    },
  };
}

function AuthShell({
  variant,
  children,
}: {
  variant: 'demo' | 'production';
  children: ReactNode;
}) {
  useEffect(() => {
    applyThemeVariant(variant);
  }, [variant]);
  return <div className="fi-demo-auth">{children}</div>;
}

function LoginRoute({
  ctx,
  panel,
  navigate,
  returnTo,
}: {
  ctx: DemoCtx;
  panel: 'admin' | 'app';
  navigate: Navigate;
  /** Deep link captured by the auth guard (FUNCTIONAL §1). */
  returnTo?: string;
}) {
  const [error, setError] = useState<string | undefined>();
  return (
    <AuthShell variant={panel === 'admin' ? 'demo' : 'production'}>
      <LoginPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        initialValues={DEMO_LOGIN}
        error={error}
        registerUrl={panel === 'app' ? '/app/register' : undefined}
        passwordResetUrl={panel === 'app' ? '/app/password-reset' : undefined}
        onSubmit={(values) => {
          const user = ctx
            .all('users')
            .find((u) => String(u.email).toLowerCase() === values.email.toLowerCase());
          if (!user || values.password !== DEMO_LOGIN.password) {
            setError('These credentials do not match our records.');
            return;
          }
          ctx.store.setSession({
            userId: user.id,
            panel,
            tenantId: ctx.state.session.tenantId,
          });
          if (returnTo) {
            navigate(returnTo);
          } else if (panel === 'admin') {
            navigate('/admin');
          } else {
            const teamIds = (user.teamIds as string[] | undefined) ?? [];
            navigate(teamIds.length ? `/app/${teamIds[0]}/settings` : '/app/new');
          }
        }}
      />
    </AuthShell>
  );
}

function RegisterTeamRoute({
  ctx,
  navigate,
}: {
  ctx: DemoCtx;
  navigate: Navigate;
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  return (
    <AuthShell variant="production">
      <Section heading="New team">
        <form
          className="fi-demo-auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) {
              setError('The name field is required.');
              return;
            }
            const team = ctx.store.create('teams', { name: name.trim() });
            const user = sessionUser(ctx.state);
            if (user) {
              ctx.store.update('users', user.id, {
                teamIds: [...user.teamIds, team.id],
              });
            }
            ctx.store.setSession({ panel: 'app', tenantId: team.id });
            navigate(`/app/${team.id}/settings`);
          }}
        >
          <TextInput
            name="name"
            label="Name"
            required
            value={name}
            onChange={(v) => setName(String(v ?? ''))}
            error={error}
          />
          <Button type="submit">Create team</Button>
        </form>
      </Section>
    </AuthShell>
  );
}

function ProfileRoute({ ctx, navigate }: { ctx: DemoCtx; navigate: Navigate }) {
  const user = sessionUser(ctx.state);
  return (
    <EditProfilePage
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '' }}
      onSubmit={(values) => {
        if (user) {
          ctx.store.update('users', user.id, {
            name: values.name,
            email: values.email,
          });
        }
        ctx.toast({ title: 'Profile saved', status: 'success' });
        navigate('/admin');
      }}
    />
  );
}

function matchResource(pathname: string):
  | { def: ResourceDef; page: 'list' | 'create' | 'edit' | 'view' | 'related'; recordId?: string }
  | null {
  const rest = pathname.replace(/^\/admin\//, '');
  // Longest slug first so shop/products wins over shop dashboard etc.
  const sorted = [...ALL_RESOURCES].sort((a, b) => b.slug.length - a.slug.length);
  for (const def of sorted) {
    if (rest === def.slug) return { def, page: 'list' };
    if (rest === `${def.slug}/create`) return { def, page: 'create' };
    if (rest.startsWith(`${def.slug}/`)) {
      const tail = rest.slice(def.slug.length + 1).split('/');
      if (tail.length === 1 && tail[0]) {
        return { def, page: 'view', recordId: tail[0] };
      }
      if (tail.length === 2 && tail[1] === 'edit') {
        return { def, page: 'edit', recordId: tail[0] };
      }
      if (
        tail.length === 2 &&
        def.manageRelated &&
        tail[1] === def.manageRelated.slug
      ) {
        return { def, page: 'related', recordId: tail[0] };
      }
    }
  }
  return null;
}

/** Missing record id: redirect to list with notification (FUNCTIONAL §2). */
function MissingRecordRedirect({
  ctx,
  navigate,
  listPath,
  label,
}: {
  ctx: DemoCtx;
  navigate: Navigate;
  listPath: string;
  label: string;
}) {
  useEffect(() => {
    ctx.toast({
      title: 'Record not found',
      body: `This ${label.toLowerCase()} may have been deleted.`,
      status: 'warning',
    });
    navigate(listPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export function DemoApp({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: Navigate;
}) {
  const ctx = useDemoCtx(navigate);
  const persistence = usePersistenceStatus();
  const store = useStore();

  useEffect(() => {
    const onPageHide = () => store.flush();
    const onStorage = () => store.reloadFromStorage();
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('storage', onStorage);
    };
  }, [store]);

  const notice = persistence.notice ? (
    <div className="fi-demo-notice" role="status">
      {persistence.notice}
    </div>
  ) : null;

  /* ------------------------------ app panel ------------------------------ */
  if (pathname === '/app' || pathname.startsWith('/app/')) {
    if (pathname === '/app/login') {
      return <LoginRoute ctx={ctx} panel="app" navigate={navigate} />;
    }
    if (pathname === '/app/register') {
      return (
        <AuthShell variant="production">
          <RegisterPage
            logo={<span className="fi-demo-auth-logo">filament</span>}
            loginUrl="/app/login"
            onSubmit={(values) => {
              const user = ctx.store.create('users', {
                name: values.name,
                email: values.email,
                emailVerifiedAt: null,
                password: null,
                rememberToken: null,
                teamIds: [],
              });
              ctx.store.setSession({ userId: user.id, panel: 'app', tenantId: null });
              navigate('/app/new');
            }}
          />
        </AuthShell>
      );
    }
    if (pathname === '/app/password-reset') {
      return (
        <AuthShell variant="production">
          <RequestPasswordResetPage
            logo={<span className="fi-demo-auth-logo">filament</span>}
            loginUrl="/app/login"
            onSubmit={() => undefined}
          />
        </AuthShell>
      );
    }
    if (pathname.startsWith('/app/password-reset/')) {
      return (
        <AuthShell variant="production">
          <ResetPasswordPage
            logo={<span className="fi-demo-auth-logo">filament</span>}
            loginUrl="/app/login"
            onSubmit={() => navigate('/app/login')}
          />
        </AuthShell>
      );
    }
    if (pathname.startsWith('/app/email-verification')) {
      const user = sessionUser(ctx.state);
      return (
        <AuthShell variant="production">
          <EmailVerificationPromptPage
            logo={<span className="fi-demo-auth-logo">filament</span>}
            email={user?.email}
            onResend={() =>
              ctx.toast({ title: 'Verification link sent', status: 'success' })
            }
            onLogout={() => {
              ctx.store.logout();
              navigate('/app/login');
            }}
          />
        </AuthShell>
      );
    }
    if (!ctx.state.session.userId) {
      // Auth guard: logged-out deep link -> login, return after sign-in.
      return (
        <LoginRoute ctx={ctx} panel="app" navigate={navigate} returnTo={pathname} />
      );
    }
    if (pathname === '/app/new') {
      return <RegisterTeamRoute ctx={ctx} navigate={navigate} />;
    }
    const tenantId = tenantIdForPath(pathname) ?? ctx.state.session.tenantId ?? 'team';
    const panel = buildAppPanelLayout(tenantId);
    const isSettings = pathname === `/app/${tenantId}/settings`;
    const isProfile = pathname === '/app/profile';
    return (
      <AppShell
        key="app"
        panel={panel}
        pathname={pathname}
        onNavigate={navigate}
        chrome={chromeData(ctx, panel, navigate)}
      >
        {notice}
        {isProfile ? (
          <ProfileRoute ctx={ctx} navigate={navigate} />
        ) : isSettings ? (
          <>
            <h1 className="fi-demo-page-heading">Settings</h1>
            {/* DEMO-PAGE-003: intentionally empty body — emptiness is the spec. */}
          </>
        ) : (
          <Section heading="Page not found">
            <p>The page you are looking for does not exist.</p>
            <Button onClick={() => navigate(`/app/${tenantId}/settings`)}>
              Back to Settings
            </Button>
          </Section>
        )}
      </AppShell>
    );
  }

  /* ----------------------------- admin panel ----------------------------- */
  if (pathname === '/admin/login') {
    return <LoginRoute ctx={ctx} panel="admin" navigate={navigate} />;
  }
  if (!ctx.state.session.userId) {
    return (
      <LoginRoute ctx={ctx} panel="admin" navigate={navigate} returnTo={pathname} />
    );
  }

  const panel = adminPanelWithBadges(ctx);
  let content: ReactNode;
  if (pathname === '/admin' || pathname === '/admin/') {
    content = <WelcomeDashboard ctx={ctx} />;
  } else if (pathname === '/admin/shop') {
    content = <ShopDashboard ctx={ctx} />;
  } else if (pathname === '/admin/hr') {
    content = <HrDashboard ctx={ctx} />;
  } else if (pathname === '/admin/profile') {
    content = <ProfileRoute ctx={ctx} navigate={navigate} />;
  } else {
    const match = matchResource(pathname);
    if (!match) {
      content = (
        <Section heading="Page not found">
          <p>The page you are looking for does not exist.</p>
          <Button onClick={() => navigate('/admin')}>Back to Welcome</Button>
        </Section>
      );
    } else if (match.page === 'list') {
      content = <ResourceListPage def={match.def} ctx={ctx} />;
    } else if (match.page === 'create') {
      content = <ResourceCreatePage def={match.def} ctx={ctx} />;
    } else {
      const record = match.recordId
        ? ctx.get(match.def.collection, match.recordId)
        : null;
      if (!record) {
        content = (
          <MissingRecordRedirect
            ctx={ctx}
            navigate={navigate}
            listPath={resourceBasePath(match.def)}
            label={match.def.modelLabel}
          />
        );
      } else if (match.page === 'edit') {
        content = <ResourceEditPage def={match.def} ctx={ctx} record={record} />;
      } else if (match.page === 'related') {
        content = (
          <ResourceManageRelatedPage def={match.def} ctx={ctx} record={record} />
        );
      } else {
        content = <ResourceViewPage def={match.def} ctx={ctx} record={record} />;
      }
    }
  }

  return (
    <AppShell
      key="admin"
      panel={panel}
      pathname={pathname}
      onNavigate={navigate}
      chrome={chromeData(ctx, panel, navigate)}
    >
      {notice}
      {content}
    </AppShell>
  );
}
