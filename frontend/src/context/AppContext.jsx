import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import settingsApi from '../services/settingsApi';

// Initial State
const initialState = {
  server: {
    host: window.location.hostname,
    status: 'offline',
    version: null,
    uptime: 0,
  },
  streams: [],
  clients: 0,
  bandwidth: 0,
  settings: {
    streamKey: 'drone',
    appName: 'live',
    audioEnabled: true,
    lowLatency: true,
    gopCache: false,
    theme: 'dark',
  },
  settingsLoaded: false,
  logs: [],
};

// Actions
const ACTIONS = {
  SET_SERVER_STATUS: 'SET_SERVER_STATUS',
  SET_SERVER_INFO: 'SET_SERVER_INFO',
  SET_STREAMS: 'SET_STREAMS',
  SET_STATS: 'SET_STATS',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  LOAD_SETTINGS: 'LOAD_SETTINGS',
  SET_THEME: 'SET_THEME',
  ADD_LOG: 'ADD_LOG',
  CLEAR_LOGS: 'CLEAR_LOGS',
};

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_SERVER_STATUS:
      return {
        ...state,
        server: { ...state.server, status: action.payload },
      };
    case ACTIONS.SET_SERVER_INFO:
      return {
        ...state,
        server: { ...state.server, ...action.payload },
      };
    case ACTIONS.SET_STREAMS:
      return { ...state, streams: action.payload };
    case ACTIONS.SET_STATS:
      return { ...state, ...action.payload };
    case ACTIONS.LOAD_SETTINGS:
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
        settingsLoaded: true,
      };
    case ACTIONS.UPDATE_SETTINGS:
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    case ACTIONS.SET_THEME:
      return {
        ...state,
        settings: { ...state.settings, theme: action.payload },
      };
    case ACTIONS.ADD_LOG:
      return {
        ...state,
        logs: [...state.logs.slice(-99), action.payload],
      };
    case ACTIONS.CLEAR_LOGS:
      return { ...state, logs: [] };
    default:
      return state;
  }
}

// Context
const AppContext = createContext(null);

// Provider Component
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load settings from MongoDB on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await settingsApi.getSettings();
        dispatch({ type: ACTIONS.LOAD_SETTINGS, payload: settings });
        
        // Apply theme
        if (settings.theme) {
          document.documentElement.setAttribute('data-theme', settings.theme);
        }
      } catch (error) {
        console.warn('[AppContext] Failed to load settings, using defaults');
      }
    };
    
    loadSettings();
  }, []);

  // Apply theme whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  // Actions
  const setServerStatus = useCallback((status) => {
    dispatch({ type: ACTIONS.SET_SERVER_STATUS, payload: status });
  }, []);

  const setServerInfo = useCallback((info) => {
    dispatch({ type: ACTIONS.SET_SERVER_INFO, payload: info });
  }, []);

  const setStreams = useCallback((streams) => {
    dispatch({ type: ACTIONS.SET_STREAMS, payload: streams });
  }, []);

  const setStats = useCallback((stats) => {
    dispatch({ type: ACTIONS.SET_STATS, payload: stats });
  }, []);

  const updateSettings = useCallback(async (newSettings) => {
    // Optimistically update UI
    dispatch({ type: ACTIONS.UPDATE_SETTINGS, payload: newSettings });
    
    // Save to MongoDB
    try {
      await settingsApi.patchSettings(newSettings);
    } catch (error) {
      console.error('[AppContext] Failed to save settings:', error);
    }
  }, []);

  const setTheme = useCallback(async (theme) => {
    dispatch({ type: ACTIONS.SET_THEME, payload: theme });
    
    // Save to MongoDB
    try {
      await settingsApi.patchSettings({ theme });
    } catch (error) {
      console.error('[AppContext] Failed to save theme:', error);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const newTheme = state.settings.theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  }, [state.settings.theme, setTheme]);

  const addLog = useCallback((message, type = 'info') => {
    dispatch({
      type: ACTIONS.ADD_LOG,
      payload: {
        id: Date.now(),
        time: new Date().toTimeString().split(' ')[0],
        message,
        type,
      },
    });
  }, []);

  const clearLogs = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_LOGS });
  }, []);

  const value = {
    state,
    actions: {
      setServerStatus,
      setServerInfo,
      setStreams,
      setStats,
      updateSettings,
      setTheme,
      toggleTheme,
      addLog,
      clearLogs,
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export default AppContext;
