'use client';

import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';

interface Settings {
  ai_provider: string;
  anthropic_model: string;
  openai_model: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    ai_provider: 'anthropic',
    anthropic_model: 'claude-3-5-sonnet-20241022',
    openai_model: 'gpt-4-turbo-preview',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      setSettings(data.settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage('');

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      setSaveMessage('Settings saved successfully!');
      timeoutRef.current = setTimeout(() => {
        setSaveMessage('');
        timeoutRef.current = null;
      }, 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div
        style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          padding: '48px',
          maxWidth: '800px',
        }}
      >
        <h1 style={{ fontSize: '32px', marginBottom: '32px' }}>Settings</h1>

        <form onSubmit={saveSettings}>
          <div style={{ marginBottom: '32px' }}>
            <label
              style={{
                display: 'block',
                fontWeight: 600,
                marginBottom: '8px',
                fontSize: '16px',
              }}
            >
              AI Provider
            </label>
            <select
              value={settings.ai_provider}
              onChange={(e) => setSettings({ ...settings, ai_provider: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d0d0d0',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: 'white',
              }}
            >
              <option value="anthropic">Anthropic (Claude)</option>
              <option value="openai">OpenAI (GPT)</option>
            </select>
          </div>

          {settings.ai_provider === 'anthropic' && (
            <div style={{ marginBottom: '32px' }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  marginBottom: '8px',
                  fontSize: '16px',
                }}
              >
                Claude Model
              </label>
              <select
                value={settings.anthropic_model}
                onChange={(e) =>
                  setSettings({ ...settings, anthropic_model: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d0d0d0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                }}
              >
                <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
                <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                <option value="claude-3-sonnet-20240229">Claude 3 Sonnet</option>
                <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
              </select>
            </div>
          )}

          {settings.ai_provider === 'openai' && (
            <div style={{ marginBottom: '32px' }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  marginBottom: '8px',
                  fontSize: '16px',
                }}
              >
                OpenAI Model
              </label>
              <select
                value={settings.openai_model}
                onChange={(e) => setSettings({ ...settings, openai_model: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d0d0d0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                }}
              >
                <option value="gpt-4-turbo-preview">GPT-4 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
            </div>
          )}

          <div
            style={{
              padding: '16px',
              backgroundColor: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '6px',
              marginBottom: '24px',
              fontSize: '14px',
            }}
          >
            <strong>Note:</strong> Make sure to set your API keys in the <code>.env</code>{' '}
            file:
            <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
              <li>
                <code>ANTHROPIC_API_KEY</code> for Claude
              </li>
              <li>
                <code>OPENAI_API_KEY</code> for GPT
              </li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            style={{
              padding: '12px 24px',
              backgroundColor: isSaving ? '#ccc' : '#2d2d2d',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>

          {saveMessage && (
            <span
              style={{
                marginLeft: '16px',
                color: saveMessage.includes('success') ? '#28a745' : '#dc3545',
              }}
            >
              {saveMessage}
            </span>
          )}
        </form>
      </div>
    </div>
  );
}
