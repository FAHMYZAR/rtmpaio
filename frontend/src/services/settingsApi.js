// Settings API Service
const API_BASE = '/api';

class SettingsApiService {
  constructor() {
    this.baseUrl = API_BASE;
  }

  async getSettings() {
    try {
      const response = await fetch(`${this.baseUrl}/settings`);
      if (!response.ok) {
        throw new Error('Failed to fetch settings');
      }
      return await response.json();
    } catch (error) {
      console.error('[SettingsAPI] Error fetching settings:', error);
      throw error;
    }
  }

  async updateSettings(settings) {
    try {
      const response = await fetch(`${this.baseUrl}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      if (!response.ok) {
        throw new Error('Failed to update settings');
      }
      return await response.json();
    } catch (error) {
      console.error('[SettingsAPI] Error updating settings:', error);
      throw error;
    }
  }

  async patchSettings(partialSettings) {
    try {
      const response = await fetch(`${this.baseUrl}/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(partialSettings),
      });
      if (!response.ok) {
        throw new Error('Failed to patch settings');
      }
      return await response.json();
    } catch (error) {
      console.error('[SettingsAPI] Error patching settings:', error);
      throw error;
    }
  }
}

export const settingsApi = new SettingsApiService();
export default settingsApi;
