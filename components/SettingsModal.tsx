import React, { useState, useEffect } from 'react';
import { AppConfig, FieldMapping } from '../types';
import { DEFAULT_FIELD_MAPPING, DEFAULT_CONFIG } from '../constants';
import { Input } from './Input';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AppConfig;
  onSave: (newConfig: AppConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onSave }) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [activeTab, setActiveTab] = useState<'integrations' | 'mapping'>('integrations');

  useEffect(() => {
    if (isOpen) setLocalConfig(config);
  }, [isOpen, config]);

  const handleNotionChange = (key: string, value: any) => {
    setLocalConfig(prev => ({
      ...prev,
      notion: { ...prev.notion, [key]: value }
    }));
  };

  const handleWebhookChange = (key: string, value: any) => {
    setLocalConfig(prev => ({
      ...prev,
      webhook: { ...prev.webhook, [key]: value }
    }));
  };

  const handleMappingChange = (key: keyof FieldMapping, value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      notion: {
        ...prev.notion,
        fieldMapping: { ...prev.notion.fieldMapping, [key]: value }
      }
    }));
  };

  const resetMappings = () => {
    if (window.confirm("Reset all field mappings to default values?")) {
      setLocalConfig(prev => ({
        ...prev,
        notion: {
          ...prev.notion,
          fieldMapping: { ...DEFAULT_FIELD_MAPPING }
        }
      }));
    }
  };

  const handleSave = () => {
    onSave(localConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-primary px-6 py-4 flex justify-between items-center shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            ⚙️ Configuration
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        {/* Tabs */}
        <div className="flex border-b shrink-0">
          <button
            className={`flex-1 py-3 font-semibold text-sm transition-colors ${activeTab === 'integrations' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-gray-500 hover:text-primary hover:bg-gray-50'}`}
            onClick={() => setActiveTab('integrations')}
          >
            Integrations
          </button>
          <button
            className={`flex-1 py-3 font-semibold text-sm transition-colors ${activeTab === 'mapping' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-gray-500 hover:text-primary hover:bg-gray-50'}`}
            onClick={() => setActiveTab('mapping')}
          >
            Notion Field Mapping
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto grow">
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              {/* Notion Section */}
              <div className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" className="w-6 h-6" alt="Notion" />
                    Notion
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={localConfig.notion.enabled} onChange={(e) => handleNotionChange('enabled', e.target.checked)} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                {localConfig.notion.enabled && (
                  <div className="space-y-4 animate-fade-in pl-1">
                    <Input
                      label="Integration Token (API Key)"
                      type="password"
                      value={localConfig.notion.apiKey}
                      onChange={(e) => handleNotionChange('apiKey', e.target.value)}
                      placeholder="secret_..."
                      hint="Found in Notion Developers > My Integrations"
                    />
                    <Input
                      label="Database ID"
                      value={localConfig.notion.databaseId}
                      onChange={(e) => handleNotionChange('databaseId', e.target.value)}
                      placeholder="e.g. 32-char UUID"
                      hint="Copy from Database URL (between / and ?)"
                    />
                  </div>
                )}
              </div>

              {/* Webhook Section */}
              <div className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    Webhook
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={localConfig.webhook.enabled} onChange={(e) => handleWebhookChange('enabled', e.target.checked)} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                  </label>
                </div>

                {localConfig.webhook.enabled && (
                  <div className="space-y-4 animate-fade-in pl-1">
                    <Input
                      label="Endpoint URL"
                      value={localConfig.webhook.url}
                      onChange={(e) => handleWebhookChange('url', e.target.value)}
                      placeholder="https://..."
                      hint="POST request with form JSON data"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'mapping' && (
            <div className="space-y-5">
               <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                <div className="flex">
                  <div className="ml-1">
                    <p className="text-sm text-blue-700">
                      Map the <strong>App Fields</strong> below to the exact <strong>Property Names</strong> in your Notion Database.
                      <br/>Leave blank to skip sending that field.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-y-2">
                 <div className="grid grid-cols-2 gap-4 text-xs uppercase tracking-wider font-bold text-gray-500 border-b pb-2 mb-2">
                    <div>Application Field</div>
                    <div>Notion Column Name</div>
                  </div>
                  
                  {Object.keys(localConfig.notion.fieldMapping).map((key) => (
                    <div key={key} className="grid grid-cols-2 gap-4 items-center group">
                      <div className="text-sm font-medium text-gray-700 capitalize flex items-center">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                      <input
                        type="text"
                        value={localConfig.notion.fieldMapping[key as keyof FieldMapping]}
                        onChange={(e) => handleMappingChange(key as keyof FieldMapping, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-colors bg-gray-50 focus:bg-white"
                        placeholder={`Column for ${key}`}
                      />
                    </div>
                  ))}
              </div>
              
              <div className="pt-2">
                <button onClick={resetMappings} className="text-xs text-red-600 hover:text-red-800 underline">
                    Reset to Defaults
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark font-medium shadow-md transition-all active:scale-95">
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};