// Team & Staff Management Service for Store Owners
// Supports local Dexie storage with optimistic caching and Supabase remote synchronization.

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserRole } from '../types/database';

export interface StaffMember {
  id: string;
  tenant_id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  pin?: string;
  created_at?: string;
  updated_at?: string;
}

const LOCAL_STAFF_STORAGE_KEY = 'kanwar_store_staff_members';

const INITIAL_DEMO_STAFF: StaffMember[] = [
  {
    id: 'demo-staff-uuid-0001',
    tenant_id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Kanwar Ji (Store Owner)',
    email: 'owner@kanwarenterprises.in',
    phone: '9816012345',
    role: 'owner',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-staff-uuid-0003',
    tenant_id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Virender Kanwar (Store Manager)',
    email: 'manager@kanwarenterprises.in',
    phone: '9816098765',
    role: 'manager',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-staff-uuid-0002',
    tenant_id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Mohit Sharma (Counter Cashier)',
    email: 'cashier@kanwarenterprises.in',
    phone: '9418011223',
    role: 'staff',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-staff-uuid-0004',
    tenant_id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Pankaj Jhina (Orchard Field Agent)',
    email: 'field@kanwarenterprises.in',
    phone: '9805099887',
    role: 'field',
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const staffManagementService = {
  // Load all staff for the tenant
  async getStaffMembers(tenantId: string): Promise<StaffMember[]> {
    if (typeof window === 'undefined') return [];

    // Check local storage first
    let localList: StaffMember[] = [];
    try {
      const stored = localStorage.getItem(`${LOCAL_STAFF_STORAGE_KEY}_${tenantId}`);
      if (stored) {
        localList = JSON.parse(stored);
      } else {
        localList = INITIAL_DEMO_STAFF.map((s) => ({ ...s, tenant_id: tenantId }));
        localStorage.setItem(`${LOCAL_STAFF_STORAGE_KEY}_${tenantId}`, JSON.stringify(localList));
      }
    } catch (e) {
      console.warn('Could not read local staff storage', e);
    }

    // If online and Supabase configured, attempt remote sync
    if (isSupabaseConfigured && navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, role, tenant_id, phone, is_active, created_at')
          .eq('tenant_id', tenantId);

        if (!error && data && data.length > 0) {
          // Merge with local emails/pins
          const merged: StaffMember[] = data.map((remote) => {
            const match = localList.find((l) => l.id === remote.id);
            return {
              id: remote.id,
              tenant_id: remote.tenant_id,
              full_name: remote.full_name,
              email: match?.email || `${remote.role}@kanwarenterprises.in`,
              phone: remote.phone || match?.phone || '',
              role: remote.role as UserRole,
              is_active: remote.is_active ?? true,
              created_at: remote.created_at || new Date().toISOString(),
            };
          });
          localStorage.setItem(`${LOCAL_STAFF_STORAGE_KEY}_${tenantId}`, JSON.stringify(merged));
          return merged;
        }
      } catch (err) {
        console.warn('Could not fetch remote staff, using cached', err);
      }
    }

    return localList;
  },

  // Add new staff member
  async addStaffMember(
    tenantId: string,
    member: Omit<StaffMember, 'id' | 'tenant_id' | 'created_at'>,
    password?: string
  ): Promise<{ success: boolean; data?: StaffMember; message: string }> {
    const newId = `staff-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newStaff: StaffMember = {
      id: newId,
      tenant_id: tenantId,
      full_name: member.full_name.trim(),
      email: member.email.trim().toLowerCase(),
      phone: member.phone?.trim() || '',
      role: member.role,
      is_active: member.is_active ?? true,
      created_at: new Date().toISOString(),
    };

    // Save locally
    const current = await this.getStaffMembers(tenantId);
    // Check email uniqueness
    if (current.some((s) => s.email.toLowerCase() === newStaff.email)) {
      return { success: false, message: 'A staff member with this email already exists.' };
    }

    const updated = [...current, newStaff];
    localStorage.setItem(`${LOCAL_STAFF_STORAGE_KEY}_${tenantId}`, JSON.stringify(updated));

    // If Supabase is available and password provided, try registering auth user
    if (isSupabaseConfigured && password && navigator.onLine) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: newStaff.email,
          password: password,
          options: {
            data: {
              full_name: newStaff.full_name,
              tenant_id: tenantId,
              role: newStaff.role,
            },
          },
        });

        if (authData?.user) {
          await supabase.from('profiles').upsert({
            id: authData.user.id,
            full_name: newStaff.full_name,
            role: newStaff.role,
            tenant_id: tenantId,
            phone: newStaff.phone,
            is_active: newStaff.is_active,
          });
          newStaff.id = authData.user.id;
        } else if (authError) {
          console.warn('Auth user registration note:', authError.message);
        }
      } catch (err: any) {
        console.warn('Remote profile registration note:', err.message);
      }
    }

    return {
      success: true,
      data: newStaff,
      message: `${newStaff.full_name} added successfully as ${newStaff.role.toUpperCase()}.`,
    };
  },

  // Update existing staff member
  async updateStaffMember(
    tenantId: string,
    id: string,
    updates: Partial<Omit<StaffMember, 'id' | 'tenant_id'>>
  ): Promise<{ success: boolean; message: string }> {
    const current = await this.getStaffMembers(tenantId);
    const index = current.findIndex((s) => s.id === id);
    if (index === -1) {
      return { success: false, message: 'Staff member not found.' };
    }

    current[index] = {
      ...current[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(`${LOCAL_STAFF_STORAGE_KEY}_${tenantId}`, JSON.stringify(current));

    // Sync to Supabase if configured
    if (isSupabaseConfigured && navigator.onLine) {
      try {
        await supabase
          .from('profiles')
          .update({
            full_name: current[index].full_name,
            phone: current[index].phone,
            is_active: current[index].is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
      } catch (err) {
        console.warn('Remote update failed, saved locally', err);
      }
    }

    return { success: true, message: 'Staff profile updated successfully.' };
  },

  // Toggle active / suspend status
  async toggleStaffStatus(
    tenantId: string,
    id: string
  ): Promise<{ success: boolean; is_active: boolean; message: string }> {
    const current = await this.getStaffMembers(tenantId);
    const member = current.find((s) => s.id === id);
    if (!member) {
      return { success: false, is_active: false, message: 'Member not found' };
    }

    if (member.role === 'owner') {
      return { success: false, is_active: true, message: 'The primary store owner account cannot be suspended.' };
    }

    const newStatus = !member.is_active;
    await this.updateStaffMember(tenantId, id, { is_active: newStatus });
    return {
      success: true,
      is_active: newStatus,
      message: `Account ${newStatus ? 'activated' : 'suspended'}.`,
    };
  },
};
