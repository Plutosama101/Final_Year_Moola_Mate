import type { User } from '@supabase/supabase-js';

/**
 * Demo mode lets the app be presented and tested without real accounts.
 * It is on unless VITE_DEMO_MODE is set to "false" (e.g. in .env.local),
 * which restores the Supabase email/password flow.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export type DemoRole = 'student' | 'vendor';

const DEMO_USER_KEY = 'demoUser';

const demoProfiles: Record<DemoRole, { id: string; email: string; metadata: Record<string, string> }> = {
  student: {
    id: 'demo-student-0001',
    email: 'ada.okafor@student.demo',
    metadata: {
      name: 'Ada Okafor',
      full_name: 'Ada Okafor',
      role: 'student',
      department: 'Computer Science',
      matric_number: 'CSC/2021/0142',
      phone_number: '+234 801 234 5678',
      phone: '+234 801 234 5678',
    },
  },
  vendor: {
    id: 'demo-vendor-0001',
    email: 'mama.t@vendor.demo',
    metadata: {
      name: "Mama T's Kitchen",
      full_name: "Mama T's Kitchen",
      role: 'vendor',
      phone_number: '+234 802 987 6543',
      phone: '+234 802 987 6543',
    },
  },
};

export const createDemoUser = (role: DemoRole): User =>
  ({
    id: demoProfiles[role].id,
    email: demoProfiles[role].email,
    aud: 'authenticated',
    app_metadata: { provider: 'demo' },
    user_metadata: { ...demoProfiles[role].metadata },
    created_at: new Date().toISOString(),
  }) as User;

export const loadDemoUser = (): User | null => {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const saveDemoUser = (user: User | null) => {
  try {
    if (user) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(DEMO_USER_KEY);
  } catch {
    // localStorage unavailable: demo still works for this page load
  }
};

/** Reads ?as=student or ?as=vendor so testers can share a link that skips the role screen. */
export const roleFromUrl = (): DemoRole | null => {
  const value = new URLSearchParams(window.location.search).get('as');
  return value === 'student' || value === 'vendor' ? value : null;
};

export const clearRoleFromUrl = () => {
  const url = new URL(window.location.href);
  if (!url.searchParams.has('as')) return;
  url.searchParams.delete('as');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
};
