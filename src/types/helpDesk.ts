export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketCategory =
  | 'SCAB_OUTBREAK'
  | 'PREMATURE_DEFOLIATION'
  | 'SPRAY_BURN'
  | 'EQUIPMENT_REPAIR'
  | 'KHATA_BILLING'
  | 'GENERAL_ADVISORY';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  customer_id?: string;
  customer_name?: string;
  customer_phone?: string;
  village?: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: TicketCategory;
  resolution_notes?: string;
  remedial_spray_prescription?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  created_at: string;
  updated_at: string;
}
