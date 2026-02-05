export interface TicketFormData {
  nik: string;
  employeeName: string;
  department: string;
  email: string;
  ticketType: string;
  subType: string;
  title: string;
  description: string;
  attachmentName: string;
  dynamicFields: Record<string, string>;
}

export interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

export type TicketType = 
  | "General Affairs"
  | "HSE"
  | "HR Development"
  | "Industrial Relation"
  | "Personnel Administration";

export interface FieldMapping {
  nik: string;
  employeeName: string;
  department: string;
  email: string;
  ticketType: string;
  subType: string;
  title: string;
  description: string;
  details: string; // Aggregated dynamic fields
  attachment: string;
  status: string;
}

export interface AppConfig {
  notion: {
    enabled: boolean;
    apiKey: string;
    databaseId: string;
    fieldMapping: FieldMapping;
  };
  webhook: {
    enabled: boolean;
    url: string;
  };
}
