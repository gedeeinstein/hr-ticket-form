import React, { useState, useCallback, useEffect } from 'react';
import { SUB_TYPES, TICKET_TYPES, DEFAULT_CONFIG } from './constants';
import { TicketFormData, ToastState, AppConfig } from './types';
import { fetchEmployeeByNIK, submitTicket } from './services/integrationService';
import { Input } from './components/Input';
import { Select } from './components/Select';
import { TextArea } from './components/TextArea';
import { Toast } from './components/Toast';
import { SettingsModal } from './components/SettingsModal';

const App: React.FC = () => {
  // CONFIGURATION STATE
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load config from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('hr_app_config');
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error("Failed to parse config", e);
      }
    } else {
      // First time user? Maybe open settings automatically or show a hint
      // For now, we just rely on defaults
    }
  }, []);

  const handleSaveConfig = (newConfig: AppConfig) => {
    setConfig(newConfig);
    localStorage.setItem('hr_app_config', JSON.stringify(newConfig));
    setToast({ show: true, message: 'Settings saved successfully!', type: 'success' });
  };

  // FORM STATE
  const [formData, setFormData] = useState<TicketFormData>({
    nik: '',
    employeeName: '',
    department: '',
    email: '',
    ticketType: '',
    subType: '',
    title: '',
    description: '',
    attachmentName: '',
    dynamicFields: {}
  });

  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  // Handle Fetching Employee Data
  const handleNikBlur = useCallback(async () => {
    if (!formData.nik.trim()) return;

    // Check if configuration exists
    if (!config.notion.enabled) {
      // Integration disabled, do nothing
      return;
    }

    if (!config.notion.apiKey || !config.notion.databaseId) {
      setToast({ show: true, message: 'Please configure Notion Credentials in Settings to auto-fetch data.', type: 'error' });
      return;
    }

    setLoadingFetch(true);
    setFormData(prev => ({ ...prev, employeeName: 'Fetching...' }));

    try {
      const employee = await fetchEmployeeByNIK(formData.nik, config);
      setFormData(prev => ({
        ...prev,
        employeeName: employee.name,
        department: employee.dept || prev.department,
        email: employee.email || prev.email
      }));
      setToast({ show: true, message: 'Employee data fetched!', type: 'success' });
    } catch (error: any) {
      console.error(error);
      setFormData(prev => ({ ...prev, employeeName: '' }));
      setToast({ show: true, message: error.message || 'Error fetching data', type: 'error' });
    } finally {
      setLoadingFetch(false);
    }
  }, [formData.nik, config]);

  // Generic Change Handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      if (name === 'ticketType') {
        return { ...prev, [name]: value, subType: '', dynamicFields: {} };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFormData(prev => ({
      ...prev,
      attachmentName: file ? file.name : ''
    }));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation for employee name
    if (!formData.employeeName || formData.employeeName === 'Fetching...') {
      setToast({ show: true, message: 'Please enter a valid NIK or Name first.', type: 'error' });
      return;
    }

    if (!config.notion.enabled && !config.webhook.enabled) {
      setToast({ show: true, message: 'No integration enabled. Please enable Notion or Webhook in Settings.', type: 'error' });
      return;
    }

    setLoadingSubmit(true);
    try {
      await submitTicket(formData, config);
      setToast({ show: true, message: 'Ticket submitted successfully!', type: 'success' });
      // Reset Form
      setFormData({
        nik: '',
        employeeName: '',
        department: '',
        email: '',
        ticketType: '',
        subType: '',
        title: '',
        description: '',
        attachmentName: '',
        dynamicFields: {}
      });
    } catch (error: any) {
      setToast({ show: true, message: error.message || 'Failed to submit ticket', type: 'error' });
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex justify-center">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-xl overflow-hidden relative">
        {/* Header */}
        <div className="bg-primary px-8 py-6 relative">
           <button 
            onClick={() => setIsSettingsOpen(true)}
            className="absolute top-6 right-6 text-white/80 hover:text-white transition-colors"
            title="Settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-white text-center">🎫 HR Ticketing Form</h1>
          <p className="text-primary-100 text-center text-sm mt-1">Submit your request directly to System</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Section 1: Applicant Info */}
          <section>
            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Applicant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <Input
                label="NIK (Employee ID)"
                name="nik"
                placeholder="Enter ID..."
                value={formData.nik}
                onChange={handleChange}
                onBlur={handleNikBlur}
                hint={config.notion.enabled ? "Auto-fetches from Notion on blur" : "Enter manually"}
                required
              />
              <Input
                label="Employee Name"
                name="employeeName"
                value={formData.employeeName}
                readOnly={config.notion.enabled} 
                placeholder={loadingFetch ? "Fetching..." : "Auto-filled"}
                disabled={loadingFetch}
                required
              />
              <Input
                label="Department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </section>

          {/* Section 2: Ticket Info */}
          <section>
            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Ticket Details</h3>
            <div className="grid grid-cols-1 gap-y-1">
              <Select
                label="Ticket Type"
                name="ticketType"
                value={formData.ticketType}
                onChange={handleChange}
                options={TICKET_TYPES}
                required
              />
              
              <Select
                label="Sub Type"
                name="subType"
                value={formData.subType}
                onChange={handleChange}
                options={formData.ticketType ? SUB_TYPES[formData.ticketType] || [] : []}
                disabled={!formData.ticketType}
                required
              />

              <Input
                label="Ticket Title"
                name="title"
                placeholder="Brief summary of the issue"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <TextArea
                label="Description"
                name="description"
                rows={4}
                placeholder="Detailed explanation..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
          </section>

          {/* Section 4: Attachments */}
          <section>
            <Input
              label="Attachment (Optional)"
              type="file"
              onChange={handleFileChange}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              hint="Note: Only the file name is sent."
            />
          </section>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loadingSubmit}
            className={`w-full py-3.5 px-4 rounded-lg text-white font-semibold text-lg shadow-md transition-all
              ${loadingSubmit ? 'bg-primary-dark cursor-not-allowed opacity-80' : 'bg-primary hover:bg-primary-dark hover:-translate-y-0.5'}
            `}
          >
            {loadingSubmit ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Submit Ticket'
            )}
          </button>
        </form>
      </div>

      <Toast 
        show={toast.show} 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ ...toast, show: false })} 
      />

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        config={config} 
        onSave={handleSaveConfig} 
      />
    </div>
  );
};

export default App;
