import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Profile, UserRole } from '../types/database';
import { AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_PROFILES: Record<UserRole, Profile> = {
  super_admin: {
    id: 'demo-superadmin-uuid-0000',
    full_name: 'Platform Super Admin',
    role: 'super_admin',
    created_at: new Date().toISOString(),
  },
  owner: {
    id: 'demo-owner-uuid-0001',
    full_name: 'Kanwar Ji (Store Owner)',
    role: 'owner',
    created_at: new Date().toISOString(),
  },
  manager: {
    id: 'demo-manager-uuid-0003',
    full_name: 'Virender Kanwar (Store Manager)',
    role: 'manager',
    created_at: new Date().toISOString(),
  },
  staff: {
    id: 'demo-staff-uuid-0002',
    full_name: 'Mohit Sharma (Cashier Staff)',
    role: 'staff',
    created_at: new Date().toISOString(),
  },
  field: {
    id: 'demo-field-uuid-0004',
    full_name: 'Pankaj Jhina (Orchard Field Agent)',
    role: 'field',
    created_at: new Date().toISOString(),
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Monitor online / offline network state
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch or resolve user profile from Supabase profiles table
  const fetchProfile = async (userId: string, userEmail?: string): Promise<Profile> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) {
        // Fallback: If table doesn't exist yet or profile not inserted, default role based on email
        const isSuperAdminEmail = userEmail?.toLowerCase().includes('admin');
        const isOwnerEmail = userEmail?.toLowerCase().includes('owner') || userEmail?.toLowerCase().includes('kanwar');
        const isManagerEmail = userEmail?.toLowerCase().includes('manager');
        const isFieldEmail = userEmail?.toLowerCase().includes('field') || userEmail?.toLowerCase().includes('agent');
        const fallbackRole: UserRole = isSuperAdminEmail ? 'super_admin' : isOwnerEmail ? 'owner' : isManagerEmail ? 'manager' : isFieldEmail ? 'field' : 'staff';
        return {
          id: userId,
          full_name: userEmail?.split('@')[0] || 'Store User',
          role: fallbackRole,
        };
      }
      return data as Profile;
    } catch (err) {
      console.warn('Could not fetch remote profile, using session fallback', err);
      return {
        id: userId,
        full_name: userEmail?.split('@')[0] || 'Store User',
        role: 'staff',
      };
    }
  };

  // Initialize Session
  useEffect(() => {
    const initSession = async () => {
      try {
        if (!isSupabaseConfigured) {
          // Default to demo mode if no configuration
          const savedRole = (localStorage.getItem('kanwar_demo_role') as UserRole) || 'owner';
          setProfile(DEMO_PROFILES[savedRole]);
          setRole(savedRole);
          setIsDemoMode(true);
          setIsLoading(false);
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (session?.user) {
          setUser(session.user);
          const userProfile = await fetchProfile(session.user.id, session.user.email);
          setProfile(userProfile);
          setRole(userProfile.role);
          setIsDemoMode(false);
        } else {
          // Check if onboarding client owner is remembered
          const clientAuth = localStorage.getItem('kanwar_client_auth');
          if (clientAuth) {
            try {
              const parsed = JSON.parse(clientAuth);
              if (parsed.email === 'thakur3664@gmail.com') {
                setProfile({
                  id: 'kanwar-owner-0001',
                  full_name: 'Kanwar Ji (Store Owner)',
                  role: 'owner',
                  created_at: new Date().toISOString(),
                });
                setRole('owner');
                setIsDemoMode(false);
                setIsLoading(false);
                return;
              }
            } catch {
              // fallback
            }
          }
          // If no active Supabase session, default to local demo mode so user is never locked out
          const savedRole = (localStorage.getItem('kanwar_demo_role') as UserRole) || 'owner';
          setProfile(DEMO_PROFILES[savedRole]);
          setRole(savedRole);
          setIsDemoMode(true);
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    // Supabase Auth State Change Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        const userProfile = await fetchProfile(session.user.id, session.user.email);
        setProfile(userProfile);
        setRole(userProfile.role);
        setIsDemoMode(false);
        localStorage.removeItem('kanwar_demo_mode');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setRole(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, pinOrPassword: string): Promise<{ error?: string }> => {
    setIsLoading(true);
    try {
      // Demo / Platform Admin sandbox fallback - Strictly restricted to development environments
      const isDev = import.meta.env.DEV;
      const cleanEmail = email.trim().toLowerCase();
      const isPlatformDemoAdmin =
        (cleanEmail === 'demo-admin@dukaanhq.com' || cleanEmail === 'admin@dukaanhq.com') &&
        (pinOrPassword === 'demo' || pinOrPassword === 'admin');

      // First client onboarding fallback (Thakur3664@gmail.com)
      const isInitialClientOwner =
        cleanEmail === 'thakur3664@gmail.com' && pinOrPassword === 'LmI@3664';

      if (isInitialClientOwner) {
        const clientOwnerProfile: Profile = {
          id: 'kanwar-owner-0001',
          full_name: 'Kanwar Ji (Store Owner)',
          role: 'owner',
          created_at: new Date().toISOString(),
        };
        setProfile(clientOwnerProfile);
        setRole('owner');
        setIsDemoMode(false);
        localStorage.setItem('kanwar_client_auth', JSON.stringify({ email: cleanEmail, role: 'owner' }));
        return {};
      }

      if (isDev && ((cleanEmail.startsWith('demo-') || pinOrPassword === 'demo') || isPlatformDemoAdmin)) {
        const demoRole: UserRole = cleanEmail.includes('admin') || cleanEmail.includes('super')
          ? 'super_admin'
          : cleanEmail.includes('manager')
          ? 'manager'
          : cleanEmail.includes('staff')
          ? 'staff'
          : cleanEmail.includes('field')
          ? 'field'
          : 'owner';
        setProfile(DEMO_PROFILES[demoRole]);
        setRole(demoRole);
        setIsDemoMode(true);
        localStorage.setItem('kanwar_demo_mode', 'true');
        localStorage.setItem('kanwar_demo_role', demoRole);
        return {};
      }

      if (!isSupabaseConfigured) {
        return { error: 'Supabase credentials not configured. Please check environment settings.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: pinOrPassword,
      });

      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          return { error: 'Incorrect email or password. Please verify your credentials and try again.' };
        }
        if (error.message?.includes('Email not confirmed')) {
          return { error: 'Your email has not been confirmed yet. Please check your inbox for the verification link.' };
        }
        return { error: error.message };
      }

      if (data.user) {
        setUser(data.user);
        const userProfile = await fetchProfile(data.user.id, data.user.email);
        setProfile(userProfile);
        setRole(userProfile.role);
        setIsDemoMode(false);
        localStorage.removeItem('kanwar_demo_mode');
      }

      return {};
    } catch (err: any) {
      if (err.name === 'TypeError' || err.message?.includes('fetch')) {
        return { error: 'Network connection error. Please check your internet connectivity and try again.' };
      }
      return { error: err.message || 'Authentication could not be completed. Please check your network and try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    setIsLoading(true);
    try {
      if (!isSupabaseConfigured) {
        // Fallback demo for development when Supabase OAuth is not connected
        setProfile(DEMO_PROFILES['owner']);
        setRole('owner');
        setIsDemoMode(true);
        localStorage.setItem('kanwar_demo_mode', 'true');
        localStorage.setItem('kanwar_demo_role', 'owner');
        return {};
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Google authentication failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPasswordForEmail = async (emailToReset: string): Promise<{ error?: string }> => {
    try {
      if (!isSupabaseConfigured) {
        // Mock success in development sandbox
        return {};
      }

      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(emailToReset, {
        redirectTo: redirectUrl,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to send password reset request' };
    }
  };

  const updateUserPassword = async (newPassword: string): Promise<{ error?: string }> => {
    try {
      if (!isSupabaseConfigured) {
        return {};
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to update password' };
    }
  };

  const signOut = async () => {
    try {
      if (!isDemoMode && isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Sign out warning:', err);
    } finally {
      setUser(null);
      setProfile(null);
      setRole(null);
      setIsDemoMode(false);
      localStorage.removeItem('kanwar_demo_mode');
      localStorage.removeItem('kanwar_demo_role');
      localStorage.setItem('saas_active_tenant_id', '00000000-0000-0000-0000-000000000001');
    }
  };

  const switchDemoRole = (newRole: UserRole) => {
    setProfile(DEMO_PROFILES[newRole]);
    setRole(newRole);
    setIsDemoMode(true);
    localStorage.setItem('kanwar_demo_mode', 'true');
    localStorage.setItem('kanwar_demo_role', newRole);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isLoading,
        isOnline,
        isDemoMode,
        signIn,
        signInWithGoogle,
        resetPasswordForEmail,
        updateUserPassword,
        signOut,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
