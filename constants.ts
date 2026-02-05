import { TicketType, AppConfig } from './types';

export const SUB_TYPES: Record<string, string[]> = {
  "General Affairs": [
    "Booking Operational Car", "Booking Operational Motorcycle", "Guest Support", 
    "Cleanliness Support", "Security Support", "Building & Infrastructure Issue",
    "Office Supplies Request", "Facility & Office Equipment Issue (AC, Printer, Furniture, dll)",
    "Locker Request / Access", "Transportation Reimbursement", 
    "Meeting Room Booking & Support", "Pantry Support / Catering Request"
  ],
  "HSE": [
    "Hazard Issue", "Safety Support", "First Aid Request", "Medicine Support", 
    "Health Support", "Environmental Support", "PPE Request & Distribution", 
    "Accident / Near Miss Report", "Safety Training & Induction Request", 
    "Waste Disposal Support", "Safety Permit"
  ],
  "HR Development": [
    "Internal Training Request", "Online Training Request", "KPI Summary Request", 
    "Performance Appraisal Result", "Learning Module Request", 
    "Competency Mapping Inquiry", "Career Development Inquiry", 
    "Training Attendance Confirmation", "Training Certificate Request", 
    "Leadership Program Registration"
  ],
  "Industrial Relation": [
    "Official Employment Letter Request", "Coaching Request", "Mentoring Request", 
    "Counseling Request", "Forum Group Discussion Request", "One-on-One Meeting Request", 
    "Disciplinary Issue Reporting", "Grievance / Complaint Report", 
    "Conflict Mediation Request", "Bipartite Meeting Request"
  ],
  "Personnel Administration": [
    "Attendance Information", "BPJS Kesehatan Issue", "BPJS Ketenagakerjaan Issue", 
    "Payroll Issue", "Exit Clearance", "Update Marital Status", 
    "Change of Address / Personal Data Update", "Loan Request / Salary Advance", 
    "Access Card / ID Card Request", "Overtime Submission Issue", 
    "Leave & Cuti Inquiry", "Contract / Extension Status Inquiry"
  ]
};

export const TICKET_TYPES = Object.keys(SUB_TYPES) as TicketType[];

export const NOTION_CONFIG = {
  VERSION: '2022-06-28',
  API_URL: 'https://api.notion.com/v1',
};

export const DEFAULT_FIELD_MAPPING = {
  nik: "NIK",
  employeeName: "Employee Name",
  department: "Department",
  email: "Email",
  ticketType: "Ticket Type",
  subType: "Sub Type",
  title: "Name", // Usually the Title property
  description: "Description",
  details: "Details",
  attachment: "Attachment",
  status: "Status"
};

export const DEFAULT_CONFIG: AppConfig = {
  notion: {
    enabled: true,
    apiKey: '',
    databaseId: '',
    fieldMapping: DEFAULT_FIELD_MAPPING
  },
  webhook: {
    enabled: false,
    url: ''
  }
};
