// Stream Keys API Service
const API_BASE = '/api';

class StreamKeysApiService {
  constructor() {
    this.baseUrl = `${API_BASE}/stream-keys`;
  }

  async getAll() {
    try {
      const response = await fetch(this.baseUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch stream keys');
      }
      return await response.json();
    } catch (error) {
      console.error('[StreamKeysAPI] Error fetching:', error);
      throw error;
    }
  }

  async getById(id) {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch stream key');
      }
      return await response.json();
    } catch (error) {
      console.error('[StreamKeysAPI] Error fetching:', error);
      throw error;
    }
  }

  async create(data) {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to create stream key');
      }
      return await response.json();
    } catch (error) {
      console.error('[StreamKeysAPI] Error creating:', error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to update stream key');
      }
      return await response.json();
    } catch (error) {
      console.error('[StreamKeysAPI] Error updating:', error);
      throw error;
    }
  }

  async delete(id) {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete stream key');
      }
      return await response.json();
    } catch (error) {
      console.error('[StreamKeysAPI] Error deleting:', error);
      throw error;
    }
  }

  async toggle(id, isActive) {
    return this.update(id, { isActive });
  }
}

export const streamKeysApi = new StreamKeysApiService();
export default streamKeysApi;
