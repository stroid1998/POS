import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Profile, UserRole } from '../types/database';
import { AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_PROFILES: Record<UserRole, Profile> = {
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
        const isOwnerEmail = userEmail?.toLowerCase().includes('owner') || userEmail?.toLowerCase().includes('kanwar');
        const isManagerEmail = userEmail?.toLowerCase().includes('manager');
        const fallbackRole: UserRole = isOwnerEmail ? 'owner' : isManagerEmail ? 'manager' : 'staff';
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
          // Check if user was previously in demo mode
          const savedDemo = localStorage.getItem('kanwar_demo_mode');
          if (savedDemo === 'true') {
            const savedRole = (localStorage.getItem('kanwar_demo_role') as UserRole) || 'owner';
            setProfile(DEMO_PROFILES[savedRole]);
            setRole(savedRole);
            setIsDemoMode(true);
          }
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
      // Demo / Quick Login Mode support
      if (email.toLowerCase().startsWith('demo-') || pinOrPassword === 'demo') {
        const demoRole: UserRole = email.includes('manager')
          ? 'manager'
          : email.includes('staff')
          ? 'staff'
          : 'owner';
        setProfile(DEMO_PROFILES[demoRole]);
        setRole(demoRole);
        setIsDemoMode(true);
        localStorage.setItem('kanwar_demo_mode', 'true');
        localStorage.setItem('kanwar_demo_role', demoRole);
        return {};
      }

      if (!isSupabaseConfigured) {
        return { error: 'Supabase credentials not configured. Use Demo login buttons below.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: pinOrPassword,
      });

      if (error) {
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
      return { error: err.message || 'Authentication failed' };
    } finally {
      setIsLoading(false);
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
