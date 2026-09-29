import { SupportTicket, TicketStatus, TicketPriority, TicketCategory } from '../types/helpDesk';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'kanwar_support_tickets_v1';

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-1',
    ticket_number: 'TKT-2026-0018',
    customer_id: 'cust-1',
    customer_name: 'Rajinder Singha',
    customer_phone: '+91-9816011111',
    village: 'Sandhu',
    subject: 'Severe Apple Scab lesion outbreak post 3 days of torrential rain',
    description: 'Black velvety spots noticed on underside of leaves and young apple fruitlets in lower orchard blocks. Previous spray was Mancozeb 7 days ago before rain started.',
    priority: 'URGENT',
    status: 'IN_PROGRESS',
    category: 'SCAB_OUTBREAK',
    assigned_to_name: 'Dr. Suresh Kanwar (Agronomist)',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'tkt-2',
    ticket_number: 'TKT-2026-0019',
    customer_id: 'cust-2',
    customer_name: 'Mohan Lal Chauhan',
    customer_phone: '+91-9816022222',
    village: 'Narkanda',
    subject: 'Chemical phytotoxicity & marginal leaf scorching after tank mix',
    description: 'Farmer mixed Dodine with Micronutrient Zinc spray. Lower leaves showing yellowing and tip necrosis. Needs immediate neutralizer advice.',
    priority: 'HIGH',
    status: 'OPEN',
    category: 'SPRAY_BURN',
    assigned_to_name: 'Aman Kanwar',
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: 'tkt-3',
    ticket_number: 'TKT-2026-0020',
    customer_id: 'cust-3',
    customer_name: 'Devinder Jhina',
    customer_phone: '+91-9816033333',
    village: 'Thanedhar',
    subject: 'Aspee HTP Power Sprayer pressure drop & pump oil seal leakage',
    description: 'Power sprayer pressure not exceeding 150 PSI during orchard spray. Oil leaking near plunger cup. Requesting spare seal replacement and mechanic inspection at Theog workshop.',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    category: 'EQUIPMENT_REPAIR',
    resolution_notes: 'Replaced plunger oil seals and ceramic piston sleeve at Shali Bazar workshop. Calibrated delivery pressure to 350 PSI. Tested and handed over.',
    assigned_to_name: 'Workshop Technician',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'tkt-4',
    ticket_number: 'TKT-2026-0021',
    customer_id: 'cust-4',
    customer_name: 'Anil Zinta',
    customer_phone: '+91-9816044444',
    village: 'Kotkhai',
    subject: 'Premature defoliation (Marssonina coronaria) onset in Royal Delicious',
    description: 'Dark brown circular lesions with yellow halos on spur leaves. Defoliation started on north-facing shaded slopes. Seeking systemic curative fungicide prescription.',
    priority: 'HIGH',
    status: 'OPEN',
    category: 'PREMATURE_DEFOLIATION',
    assigned_to_name: 'Dr. Suresh Kanwar (Agronomist)',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

export const helpDeskService = {
  async getTickets(): Promise<SupportTicket[]> {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return this.getLocalTickets();
      }

      // Map Supabase rows to SupportTicket interface
      return data.map((row) => ({
        id: row.id,
        ticket_number: row.ticket_number,
        customer_id: row.customer_id,
        subject: row.subject,
        description: row.description,
        priority: row.priority as TicketPriority,
        status: row.status as TicketStatus,
        category: (row.category || 'GENERAL_ADVISORY') as TicketCategory,
        resolution_notes: row.resolution_notes,
        assigned_to: row.assigned_to,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }));
    } catch {
      return this.getLocalTickets();
    }
  },

  getLocalTickets(): SupportTicket[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TICKETS));
      return INITIAL_TICKETS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_TICKETS;
    }
  },

  saveLocalTickets(tickets: SupportTicket[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  },

  async createTicket(data: {
    subject: string;
    description: string;
    priority: TicketPriority;
    category: TicketCategory;
    customer_id?: string;
    customer_name?: string;
    customer_phone?: string;
    village?: string;
  }): Promise<SupportTicket> {
    const ticket_number = `TKT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTicket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      ticket_number,
      subject: data.subject,
      description: data.description,
      priority: data.priority,
      status: 'OPEN',
      category: data.category,
      customer_id: data.customer_id,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      village: data.village,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Save locally
    const tickets = this.getLocalTickets();
    tickets.unshift(newTicket);
    this.saveLocalTickets(tickets);

    // Try Supabase insert
    try {
      await supabase.from('support_tickets').insert({
        id: newTicket.id,
        ticket_number: newTicket.ticket_number,
        subject: newTicket.subject,
        description: newTicket.description,
        priority: newTicket.priority,
        status: newTicket.status,
        category: newTicket.category,
        customer_id: newTicket.customer_id,
        created_at: newTicket.created_at,
        updated_at: newTicket.updated_at,
      });
    } catch (err) {
      console.warn('Supabase ticket insert failed, saved offline:', err);
    }

    return newTicket;
  },

  async updateTicketStatus(id: string, status: TicketStatus): Promise<SupportTicket | null> {
    const tickets = this.getLocalTickets();
    const t = tickets.find((x) => x.id === id);
    if (!t) return null;

    t.status = status;
    t.updated_at = new Date().toISOString();
    this.saveLocalTickets(tickets);

    try {
      await supabase.from('support_tickets').update({ status, updated_at: t.updated_at }).eq('id', id);
    } catch (err) {
      console.warn('Supabase status update failed, updated offline:', err);
    }

    return t;
  },

  async resolveTicket(
    id: string,
    resolutionNotes: string,
    remedialPrescription?: string
  ): Promise<SupportTicket | null> {
    const tickets = this.getLocalTickets();
    const t = tickets.find((x) => x.id === id);
    if (!t) return null;

    t.status = 'RESOLVED';
    t.resolution_notes = resolutionNotes;
    if (remedialPrescription) {
      t.remedial_spray_prescription = remedialPrescription;
    }
    t.updated_at = new Date().toISOString();
    this.saveLocalTickets(tickets);

    try {
      await supabase
        .from('support_tickets')
        .update({
          status: 'RESOLVED',
          resolution_notes: resolutionNotes,
          updated_at: t.updated_at,
        })
        .eq('id', id);
    } catch (err) {
      console.warn('Supabase resolve ticket failed, updated offline:', err);
    }

    return t;
  },
};
