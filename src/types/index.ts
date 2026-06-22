export interface Dhikr {
  id: number;
  text: string;
  total_count: number;
  target_count: number | null;
  daily_target: number | null;
  created_at: string;
}

export interface Reminder {
  id: number;
  dhikr_id: number;
  hour: number;
  minute: number;
  is_active: boolean;
}

export interface DailyStat {
  id: number;
  dhikr_id: number;
  date: string;
  count: number;
}

export interface StatsData {
  session: number;
  today: number;
  total: number;
}

export type AppAction =
  | { type: 'LOAD_DHIKRS'; payload: Dhikr[] }
  | { type: 'ADD_DHIKR'; payload: Dhikr }
  | { type: 'UPDATE_DHIKR'; payload: Dhikr }
  | { type: 'DELETE_DHIKR'; payload: number }
  | { type: 'INCREMENT'; payload: { id: number; todayTotal: number } }
  | { type: 'RESET_SESSION'; payload: number }
  | { type: 'LOAD_REMINDERS'; payload: Reminder[] }
  | { type: 'ADD_REMINDER'; payload: Reminder }
  | { type: 'TOGGLE_REMINDER'; payload: { id: number; is_active: boolean } }
  | { type: 'DELETE_REMINDER'; payload: number };

export interface AppState {
  dhikrs: Dhikr[];
  reminders: Reminder[];
  currentSessions: Record<number, number>;
  todayTotal: number;
  grandTotal: number;
}
