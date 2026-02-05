import { NOTION_CONFIG } from '../constants';
import { TicketFormData, AppConfig } from '../types';

/**
 * Extracts text content from various Notion property types.
 * Handles Title, Rich Text, Select, Email, Formula (string), and basic Rollups.
 */
const extractNotionProperty = (prop: any): string => {
  if (!prop) return "";
  
  const type = prop.type;

  if (type === 'title' && prop.title?.length > 0) return prop.title[0].plain_text;
  if (type === 'rich_text' && prop.rich_text?.length > 0) return prop.rich_text[0].plain_text;
  if (type === 'select') return prop.select?.name || "";
  if (type === 'status') return prop.status?.name || "";
  if (type === 'email') return prop.email || "";
  if (type === 'phone_number') return prop.phone_number || "";
  if (type === 'url') return prop.url || "";
  if (type === 'number') return prop.number?.toString() || "";
  
  // Formulas
  if (type === 'formula') {
    if (prop.formula.type === 'string') return prop.formula.string || "";
    if (prop.formula.type === 'number') return prop.formula.number?.toString() || "";
    return "";
  }
  
  // Rollups
  if (type === 'rollup' && prop.rollup?.array?.length > 0) {
    return extractNotionProperty(prop.rollup.array[0]);
  }

  // Fallback
  return prop.title?.[0]?.plain_text || prop.rich_text?.[0]?.plain_text || prop.select?.name || prop.email || "";
};

/**
 * Fetch Employee Data from Notion based on NIK.
 */
export const fetchEmployeeByNIK = async (nik: string, config: AppConfig): Promise<{ name: string; dept: string; email: string }> => {
  const { apiKey, databaseId, fieldMapping } = config.notion;

  if (!config.notion.enabled) return { name: "", dept: "", email: "" };
  
  if (!apiKey || !databaseId) {
    throw new Error("Notion credentials missing. Please check Settings.");
  }

  try {
    const response = await fetch(`${NOTION_CONFIG.API_URL}/databases/${databaseId}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Notion-Version': NOTION_CONFIG.VERSION,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filter: {
          property: fieldMapping.nik,
          rich_text: { equals: nik }
        }
      })
    });

    if (!response.ok) {
      if (response.status === 401) throw new Error("Invalid Notion API Key");
      if (response.status === 404) throw new Error("Database not found or invalid ID");
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `Notion Error ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.results.length > 0) {
      const props = data.results[0].properties;
      
      const nameProp = props[fieldMapping.employeeName];
      const deptProp = props[fieldMapping.department];
      const emailProp = props[fieldMapping.email];

      return {
        name: extractNotionProperty(nameProp) || "Unknown",
        dept: extractNotionProperty(deptProp),
        email: extractNotionProperty(emailProp)
      };
    }
    
    throw new Error(`NIK "${nik}" not found in database.`);

  } catch (error: any) {
    console.error("Fetch Error:", error);
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      throw new Error("CORS Error: Use a browser extension or proxy to access Notion API directly.");
    }
    throw error;
  }
};

/**
 * Submit Ticket to Notion and Webhook
 */
export const submitTicket = async (data: TicketFormData, config: AppConfig): Promise<any> => {
  const results: any = {};
  const errors: string[] = [];

  // 1. Notion
  if (config.notion.enabled) {
    try {
      results.notion = await submitToNotion(data, config);
    } catch (e: any) {
      console.error("Notion Submit Error:", e);
      errors.push(`Notion: ${e.message}`);
    }
  }

  // 2. Webhook
  if (config.webhook.enabled) {
    try {
      results.webhook = await submitToWebhook(data, config);
    } catch (e: any) {
      console.error("Webhook Submit Error:", e);
      errors.push(`Webhook: ${e.message}`);
    }
  }

  if (errors.length > 0) throw new Error(errors.join(' | '));
  return results;
};

const submitToNotion = async (data: TicketFormData, config: AppConfig) => {
  const { apiKey, databaseId, fieldMapping } = config.notion;

  if (!apiKey || !databaseId) throw new Error("Missing Notion credentials");

  const dynamicDetailsString = Object.entries(data.dynamicFields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');

  const properties: Record<string, any> = {};

  // Helper functions to construct Notion properties safely
  const setProp = (key: string, type: 'rich_text' | 'title' | 'select' | 'email', value: string) => {
    if (!key || !value) return; // Skip if mapping key is empty or value is empty (except strictly required fields)
    
    if (type === 'title') properties[key] = { title: [{ text: { content: value } }] };
    else if (type === 'rich_text') properties[key] = { rich_text: [{ text: { content: value } }] };
    else if (type === 'select') properties[key] = { select: { name: value } };
    else if (type === 'email') properties[key] = { email: value };
  };

  // Map fields
  setProp(fieldMapping.title, 'title', data.title);
  setProp(fieldMapping.nik, 'rich_text', data.nik);
  setProp(fieldMapping.employeeName, 'rich_text', data.employeeName);
  setProp(fieldMapping.department, 'select', data.department);
  setProp(fieldMapping.ticketType, 'select', data.ticketType);
  setProp(fieldMapping.subType, 'select', data.subType);
  setProp(fieldMapping.description, 'rich_text', data.description);
  setProp(fieldMapping.details, 'rich_text', dynamicDetailsString || "-");
  setProp(fieldMapping.attachment, 'rich_text', data.attachmentName);
  setProp(fieldMapping.status, 'select', "New");
  setProp(fieldMapping.email, 'email', data.email);

  const response = await fetch(`${NOTION_CONFIG.API_URL}/pages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Notion-Version': NOTION_CONFIG.VERSION,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: properties
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || `API Error ${response.status}`);
  }

  return await response.json();
};

const submitToWebhook = async (data: TicketFormData, config: AppConfig) => {
  const { url } = config.webhook;
  if (!url) throw new Error("Missing Webhook URL");

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...data,
      timestamp: new Date().toISOString(),
      source: "HR_TICKETING_SYSTEM"
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return true;
};
