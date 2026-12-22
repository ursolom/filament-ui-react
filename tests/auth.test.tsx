/**
 * Real-auth client tests: middleware cookie guard, LoginRoute /
 * RegisterRoute POSTing to the Go auth API, and logout mirroring to
 * POST /api/auth/logout. The Go side (hashing, tokens, seeded user)
 * is covered by internal/auth/auth_test.go.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasExternalApiBase, isPublicAuthPath, middleware } from '../middleware';
import { DemoRoot } from '../src/demo/DemoRoot';
import { setSimulatedLatencyMs } from '../src/demo/lib/latency';

setSimulatedLatencyMs(0);

const DEMO_USER = {
  id: 'user_1',
  email: 'admin@filamentphp.com',
  name: 'Demo User',
};

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

/** Routes fetch by URL suffix; unlisted endpoints 404. */
function mockFetch(handlers: Record<string, () => Response>) {
  const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
    for (const [suffix, handler] of Object.entries(handlers)) {
      if (String(url).endsWith(suffix)) return handler();
    }
    return jsonResponse({ error: 'not found' }, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('middleware guard', () => {
  it('redirects protected panel paths without the cookie to login', () => {
    for (const path of ['/admin', '/admin/shop/products', '/app/new', '/app/team_1/settings']) {
      const response = middleware(new NextRequest(`http://localhost${path}`));
      expect(response.status).toBe(307);
      const location = new URL(response.headers.get('location')!);
      expect(location.pathname).toBe(
        path.startsWith('/app') ? '/app/login' : '/admin/login',
      );
      expect(location.searchParams.get('next')).toBe(path);
    }
  });

  it('lets requests with the demo_session cookie through', () => {
    const request = new NextRequest('http://localhost/admin/shop');
    request.cookies.set('demo_session', 'user_1.9999999999.deadbeef');
    const response = middleware(request);
    expect(response.headers.get('location')).toBeNull();
  });

  it('keeps auth pages public', () => {
    for (const path of [
      '/admin/login',
      '/app/login',
      '/app/register',
      '/app/password-reset',
      '/app/password-reset/some-token',
      '/app/email-verification',
    ]) {
      expect(isPublicAuthPath(path)).toBe(true);
      const response = middleware(new NextRequest(`http://localhost${path}`));
      expect(response.headers.get('location')).toBeNull();
    }
    expect(isPublicAuthPath('/admin/shop')).toBe(false);
    expect(isPublicAuthPath('/app/new')).toBe(false);
  });

  it('skips the cookie check when the Go API is on another origin', () => {
    // Split deployment: the session cookie lives on the API origin,
    // so the frontend middleware must not redirect-loop signed-in
    // users; the client session check is the guard there.
    vi.stubEnv('NEXT_PUBLIC_API_BASE', 'https://api.example.com');
    try {
      expect(hasExternalApiBase('https://app.example.com')).toBe(true);
      expect(hasExternalApiBase('https://api.example.com')).toBe(false);
      const response = middleware(
        new NextRequest('https://app.example.com/admin/shop'),
      );
      expect(response.headers.get('location')).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
    expect(hasExternalApiBase('https://app.example.com')).toBe(false);
  });
});

describe('login route', () => {
  it('POSTs credentials to /api/auth/login and navigates on success', async () => {
    const fetchMock = mockFetch({
      '/api/auth/session': () => jsonResponse({ user: null }),
      '/api/auth/login': () => jsonResponse({ user: DEMO_USER }),
    });
    const navigate = vi.fn();
    render(<DemoRoot pathname="/admin/login" navigate={navigate} />);

    await userEvent.click(
      await screen.findByRole('button', { name: /sign in/i }),
    );

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/admin'));
    const loginCall = fetchMock.mock.calls.find(([url]) =>
      String(url).endsWith('/api/auth/login'),
    );
    expect(loginCall).toBeDefined();
    const init = loginCall![1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      email: 'admin@filamentphp.com',
      password: 'demo.Filament@2021!',
      remember: true,
    });
  });

  it('shows the generic error and stays put on 401', async () => {
    mockFetch({
      '/api/auth/session': () => jsonResponse({ user: null }),
      '/api/auth/login': () =>
        jsonResponse({ error: 'invalid credentials' }, 401),
    });
    const navigate = vi.fn();
    render(<DemoRoot pathname="/admin/login" navigate={navigate} />);

    await userEvent.click(
      await screen.findByRole('button', { name: /sign in/i }),
    );

    expect(
      await screen.findByText('These credentials do not match our records.'),
    ).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('register route', () => {
  it('POSTs to /api/auth/register and navigates to team creation', async () => {
    const fetchMock = mockFetch({
      '/api/auth/session': () => jsonResponse({ user: null }),
      '/api/auth/register': () =>
        jsonResponse(
          { user: { id: 'user_new', email: 'new@example.com', name: 'New User' } },
          201,
        ),
    });
    const navigate = vi.fn();
    render(<DemoRoot pathname="/app/register" navigate={navigate} />);

    await userEvent.type(await screen.findByLabelText(/^name/i), 'New User');
    await userEvent.type(screen.getByLabelText(/^email/i), 'new@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'long-enough');
    await userEvent.type(
      screen.getByLabelText(/confirm password/i),
      'long-enough',
    );
    await userEvent.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/app/new'));
    expect(
      fetchMock.mock.calls.some(([url]) =>
        String(url).endsWith('/api/auth/register'),
      ),
    ).toBe(true);
  });
});

describe('logout', () => {
  it('POSTs /api/auth/logout when the session is cleared', async () => {
    const fetchMock = mockFetch({
      '/api/auth/session': () => jsonResponse({ user: DEMO_USER }),
      '/api/auth/logout': () => jsonResponse({ ok: true }),
    });
    const navigate = vi.fn();
    render(<DemoRoot pathname="/admin" navigate={navigate} />);

    await userEvent.click(
      await screen.findByRole('button', { name: /sign out/i }),
    );

    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(
          ([url, init]) =>
            String(url).endsWith('/api/auth/logout') &&
            (init as RequestInit | undefined)?.method === 'POST',
        ),
      ).toBe(true),
    );
    expect(navigate).toHaveBeenCalledWith('/admin/login');
  });
});
