import { User } from '@supabase/supabase-js';
import { Profile, UserRole } from './database';

export interface AuthState {
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  isOnline: boolean;
  isDemoMode: boolean;
}

export interface AuthContextType extends AuthState {
  signIn: (email: string, pinOrPassword: string) => Promise<{ error?: string }>;
  signInWithGoogle?: () => Promise<{ error?: string }>;
  resetPasswordForEmail: (email: string) => Promise<{ error?: string }>;
  updateUserPassword: (password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
}
