import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AppState, AppAction, Dhikr, Reminder } from '../types';
import * as db from '../database/db';
import { logger } from '../utils/logger';

const initialState: AppState = {
  dhikrs: [],
  reminders: [],
  currentSessions: {},
  todayTotal: 0,
  grandTotal: 0,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_DHIKRS':
      return { ...state, dhikrs: action.payload };
    case 'ADD_DHIKR':
      return { ...state, dhikrs: [action.payload, ...state.dhikrs] };
    case 'UPDATE_DHIKR':
      return {
        ...state,
        dhikrs: state.dhikrs.map((d) => (d.id === action.payload.id ? action.payload : d)),
      };
    case 'DELETE_DHIKR':
      return {
        ...state,
        dhikrs: state.dhikrs.filter((d) => d.id !== action.payload),
        reminders: state.reminders.filter((r) => r.dhikr_id !== action.payload),
      };
    case 'INCREMENT': {
      const { id, todayTotal } = action.payload;
      return {
        ...state,
        dhikrs: state.dhikrs.map((d) =>
          d.id === id ? { ...d, total_count: d.total_count + 1 } : d
        ),
        currentSessions: {
          ...state.currentSessions,
          [id]: (state.currentSessions[id] ?? 0) + 1,
        },
        todayTotal,
        grandTotal: state.grandTotal + 1,
      };
    }
    case 'RESET_SESSION':
      return {
        ...state,
        currentSessions: { ...state.currentSessions, [action.payload]: 0 },
      };
    case 'LOAD_REMINDERS':
      return { ...state, reminders: action.payload };
    case 'ADD_REMINDER':
      return { ...state, reminders: [...state.reminders, action.payload] };
    case 'TOGGLE_REMINDER':
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.payload.id ? { ...r, is_active: action.payload.is_active } : r
        ),
      };
    case 'DELETE_REMINDER':
      return { ...state, reminders: state.reminders.filter((r) => r.id !== action.payload) };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  loadData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadData = useCallback(async () => {
    try {
      await db.initDatabase();
      const dhikrs = await db.getAllDhikrs();
      dispatch({ type: 'LOAD_DHIKRS', payload: dhikrs });
      const reminders = await db.getAllReminders();
      dispatch({ type: 'LOAD_REMINDERS', payload: reminders });
      const todayTotal = await db.getTodayStats();
      const grandTotal = await db.getGrandTotal();
      logger.info('Data loaded', { dhikrs: dhikrs.length, reminders: reminders.length });
    } catch (err) {
      logger.error('Failed to load data', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <AppContext.Provider value={{ state, dispatch, loadData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
