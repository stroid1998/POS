import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Profile, UserRole } from '../types/database';
import { AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_PROFILES: Record<UserRole, Profile> = {
  super_admin: {
    id: '00000000-0000-0000-0000-000000000000',
    full_name: 'Platform Super Admin',
    role: 'super_admin',
    created_at: new Date().toISOString(),
  },
  owner: {
    id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Store Owner',
    role: 'owner',
    created_at: new Date().toISOString(),
  },
  manager: {
    id: '00000000-0000-0000-0000-000000000002',
    full_name: 'Store Manager',
    role: 'manager',
    created_at: new Date().toISOString(),
  },
  staff: {
    id: '00000000-0000-0000-0000-000000000003',
    full_name: 'Counter Cashier',
    role: 'staff',
    created_at: new Date().toISOString(),
  },
  field: {
    id: '00000000-0000-0000-0000-000000000004',
    full_name: 'Field Agent',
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
        // Fail-closed default: Lowest privilege staff, never guessed from email substring
        return {
          id: userId,
          full_name: userEmail?.split('@')[0] || 'Store Staff',
          role: 'staff',
        };
      }
      return data as Profile;
    } catch (err) {
      console.warn('Could not fetch remote profile, defaulting to lowest privilege staff:', err);
      return {
        id: userId,
        full_name: userEmail?.split('@')[0] || 'Store Staff',
        role: 'staff',
      };
    }
  };

  // Initialize Session
  useEffect(() => {
    const initSession = async () => {
      try {
        // Dev fallback: restore local demo super_admin session if active
        if (import.meta.env.DEV) {
          const savedRole = localStorage.getItem('kanwar_demo_role');
          if (savedRole === 'super_admin') {
            setProfile(DEMO_PROFILES.super_admin);
            setRole('super_admin');
            setIsDemoMode(true);
            setIsLoading(false);
            return;
          }
        }

        if (!isSupabaseConfigured) {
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
          // No active Supabase session - Fail closed to prevent unauthorized access
          setUser(null);
          setProfile(null);
          setRole(null);
          setIsDemoMode(false);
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
      // Dev mode fallback for platform Super Admin
      if (import.meta.env.DEV) {
        const cleanEmail = email.trim().toLowerCase();
        const isPlatformAdmin =
          (cleanEmail === 'admin@dukaanhq.com' || cleanEmail === 'demo-admin@dukaanhq.com') &&
          (pinOrPassword === 'admin' || pinOrPassword === 'demo');

        if (isPlatformAdmin) {
          setProfile(DEMO_PROFILES.super_admin);
          setRole('super_admin');
          setIsDemoMode(true);
          localStorage.setItem('kanwar_demo_mode', 'true');
          localStorage.setItem('kanwar_demo_role', 'super_admin');
          return {};
        }
      }

      if (!isSupabaseConfigured) {
        return { error: 'Supabase authentication service is not configured. Please contact administrator.' };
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
        return { error: 'Authentication service is currently unavailable. Please contact administrator.' };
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
      if (isSupabaseConfigured) {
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
      localStorage.removeItem('kanwar_client_auth');
      sessionStorage.clear();
    }
  };

  const switchDemoRole = (_newRole: UserRole) => {
    // Disabled in production: demo role switching is permanently decommissioned
    console.warn('[AuthContext] switchDemoRole called in hardened environment. Ignored.');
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
