import axios from 'axios';

/**
 * SRS API Service
 * Handles all communication with SRS media server
 */
class SrsApiService {
  constructor() {
    // Use relative path to go through Vite proxy
    this.baseUrl = '/api/v1';
    this.directUrl = `http://${window.location.hostname}:1985`;
  }

  /**
   * Set the API base URL
   */
  setBaseUrl(host, port = 1985) {
    this.directUrl = `http://${host}:${port}`;
  }

  /**
   * Get server version info
   */
  async getVersion() {
    try {
      const response = await axios.get(`${this.baseUrl}/versions`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get server summary statistics
   */
  async getSummary() {
    try {
      const response = await axios.get(`${this.baseUrl}/summaries`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all active streams
   */
  async getStreams() {
    try {
      const response = await axios.get(`${this.baseUrl}/streams/`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get stream by ID
   */
  async getStream(streamId) {
    try {
      const response = await axios.get(`${this.baseUrl}/streams/${streamId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all clients
   */
  async getClients() {
    try {
      const response = await axios.get(`${this.baseUrl}/clients/`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Kick a client by ID
   */
  async kickClient(clientId) {
    try {
      const response = await axios.delete(`${this.baseUrl}/clients/${clientId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get system resources info
   */
  async getResources() {
    try {
      const response = await axios.get(`${this.baseUrl}/rusages`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Check if server is online
   */
  async healthCheck() {
    try {
      await this.getVersion();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Handle API errors
   */
  handleError(error) {
    if (error.response) {
      return new Error(`API Error: ${error.response.status} - ${error.response.statusText}`);
    } else if (error.request) {
      return new Error('Server not reachable');
    }
    return error;
  }
}

// Singleton instance
const srsApi = new SrsApiService();
export default srsApi;
