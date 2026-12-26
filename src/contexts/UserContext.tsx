
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';
import {
  DEMO_MODE,
  DemoRole,
  createDemoUser,
  loadDemoUser,
  saveDemoUser,
  roleFromUrl,
  clearRoleFromUrl,
} from '@/lib/demo';
import { seedDemoOrders } from '@/utils/orders';

export type UserRole = 'student' | 'vendor' | null;

interface UserContextType {
  user: User | null;
  session: Session | null;
  role: UserRole;
  setRole: (role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
  showAuthDialog: boolean;
  setShowAuthDialog: (show: boolean) => void;
  loading: boolean;
  isDemo: boolean;
  /** Demo mode only: sign in instantly as a sample user. */
  loginAsDemo: (role: DemoRole) => void;
  /** Updates the signed-in user's profile details (locally in demo mode, in Supabase otherwise). */
  updateProfile: (data: Record<string, string>) => Promise<{ error: string | null }>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const resetDemoWallet = () => {
  localStorage.setItem('nigerianWallet', '5000');
  localStorage.removeItem('paymentHistory');
  if (DEMO_MODE) seedDemoOrders();
  else localStorage.removeItem('userOrders');
};

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const startDemoSession = (demoRole: DemoRole) => {
    const demoUser = createDemoUser(demoRole);
    saveDemoUser(demoUser);
    localStorage.setItem('userRole', demoRole);
    setUser(demoUser);
    setRole(demoRole);
  };

  useEffect(() => {
    if (DEMO_MODE) {
      const urlRole = roleFromUrl();
      const existing = loadDemoUser();
      const existingRole = existing?.user_metadata?.role as DemoRole | undefined;

      if (urlRole && urlRole !== existingRole) {
        resetDemoWallet();
        startDemoSession(urlRole);
      } else if (existing && existingRole) {
        setUser(existing);
        setRole(existingRole);
      }
      clearRoleFromUrl();
      setLoading(false);
      return;
    }

    const applySession = (session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session?.user) {
        const savedRole = localStorage.getItem('userRole') as UserRole;
        const metadataRole = session.user.user_metadata?.role as UserRole;
        const resolved = savedRole || metadataRole;
        if (resolved) {
          setRole(resolved);
          localStorage.setItem('userRole', resolved);
        }
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
      if (!session?.user) {
        setRole(null);
        localStorage.removeItem('userRole');
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => applySession(session));

    return () => subscription.unsubscribe();
  }, []);

  const handleSetRole = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole) {
      localStorage.setItem('userRole', newRole);
    } else {
      localStorage.removeItem('userRole');
    }
  };

  const loginAsDemo = (demoRole: DemoRole) => {
    resetDemoWallet();
    startDemoSession(demoRole);
    toast({
      title: `Signed in as demo ${demoRole}`,
      description: 'Demo mode: nothing here is a real account or a real payment.',
    });
  };

  const updateProfile = async (data: Record<string, string>) => {
    if (!user) return { error: 'Not signed in' };

    if (DEMO_MODE) {
      const updated = { ...user, user_metadata: { ...user.user_metadata, ...data } } as User;
      saveDemoUser(updated);
      setUser(updated);
      return { error: null };
    }

    const { data: result, error } = await supabase.auth.updateUser({ data });
    if (error) return { error: error.message };
    if (result.user) setUser(result.user);
    return { error: null };
  };

  const logout = async () => {
    try {
      if (DEMO_MODE) {
        saveDemoUser(null);
      } else {
        await supabase.auth.signOut();
      }
      setUser(null);
      setSession(null);
      setRole(null);
      localStorage.removeItem('userRole');
      resetDemoWallet();
      setShowAuthDialog(false);

      toast({
        title: "Logged out",
        description: DEMO_MODE ? "Pick a role to start the demo again" : "You have been logged out",
      });
    } catch (error) {
      console.error('Error logging out:', error);
      toast({
        title: "Logout Error",
        description: "There was an error logging you out",
        variant: "destructive",
      });
    }
  };

  return (
    <UserContext.Provider value={{
      user,
      session,
      role,
      setRole: handleSetRole,
      logout,
      isAuthenticated: !!user,
      showAuthDialog,
      setShowAuthDialog,
      loading,
      isDemo: DEMO_MODE,
      loginAsDemo,
      updateProfile,
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
