import { invoke } from '@tauri-apps/api/core';

export interface SystemPaths {
  downloads: string;
  documents: string;
  desktop: string;
  pictures: string;
  videos: string;
  music: string;
}

export interface SmartRule {
  pattern: string;
  category: string;
}

export interface AppConfig {
  downloads: string;
  documents: string;
  watch_downloads: boolean;
  watch_documents: boolean;
  categories: Record<string, string[]>;
  smart_rules: SmartRule[];
  autostart: boolean;
  tray: boolean;
  organize_by_date: boolean;
  destination_mode: string;
  scheduler_enabled: boolean;
  scheduler_interval_hours: number;
  realtime_monitor_enabled?: boolean;
}

export interface MoveOperation {
  source: string;
  destination: string;
  category: string;
  filename: string;
  is_duplicate?: boolean;
}

export interface OrganizeResult {
  count: number;
  single_filename?: string;
  single_destination?: string;
}

export interface PreviewResult {
  total_files: number;
  operations: MoveOperation[];
}

export interface DuplicateGroup {
  hash: string;
  size: number;
  paths: string[];
}

export interface MovementRecord {
  source: string;
  destination: string;
  filename: string;
}

export interface TransactionBatch {
  id: string;
  timestamp: string;
  movements: MovementRecord[];
}

export interface HistoryItem {
  timestamp: string;
  source: string;
  destination: string;
  filename: string;
}

export const isTauri = typeof window !== 'undefined' && !!(window as any).__TAURI_INTERNALS__;

const defaultSystemPaths: SystemPaths = {
  downloads: 'C:\\Users\\Usuario\\Downloads',
  documents: 'C:\\Users\\Usuario\\Documents',
  desktop: 'C:\\Users\\Usuario\\Desktop',
  pictures: 'C:\\Users\\Usuario\\Pictures',
  videos: 'C:\\Users\\Usuario\\Videos',
  music: 'C:\\Users\\Usuario\\Music',
};

const defaultConfig: AppConfig = {
  downloads: 'C:\\Users\\Usuario\\Downloads',
  documents: 'C:\\Users\\Usuario\\Documents',
  watch_downloads: true,
  watch_documents: false,
  categories: {
    Documentos: ['.pdf', '.txt', '.docx', '.xlsx'],
    Imagenes: ['.jpg', '.png', '.webp', '.gif'],
    Videos: ['.mp4', '.mkv', '.mov', '.avi'],
    Audio: ['.mp3', '.wav', '.flac'],
    Comprimidos: ['.zip', '.rar', '.7z'],
    Otros: [],
  },
  smart_rules: [
    { pattern: 'factura', category: 'Documentos/Facturas' },
    { pattern: 'recibo', category: 'Documentos/Recibos' },
    { pattern: 'screenshot', category: 'Imagenes/Capturas' },
    { pattern: 'tutorial', category: 'Videos/Tutoriales' },
  ],
  autostart: false,
  tray: false,
  organize_by_date: false,
  destination_mode: 'system_folders',
  scheduler_enabled: false,
  scheduler_interval_hours: 24,
  realtime_monitor_enabled: false,
};

export const tauriBridge = {
  getSystemPaths: async (): Promise<SystemPaths> => {
    if (!isTauri) return defaultSystemPaths;
    return invoke('get_system_paths');
  },
  loadConfig: async (): Promise<AppConfig> => {
    if (!isTauri) return defaultConfig;
    return invoke('load_config_cmd');
  },
  saveConfig: async (config: AppConfig): Promise<void> => {
    if (!isTauri) return;
    return invoke('save_config_cmd', { config });
  },
  loadTransactions: async (): Promise<TransactionBatch[]> => {
    if (!isTauri) return [];
    return invoke('load_transactions_cmd');
  },
  loadHistory: async (): Promise<HistoryItem[]> => {
    if (!isTauri) return [];
    return invoke('load_history_cmd');
  },
  scanPreview: async (paths: string[]): Promise<PreviewResult> => {
    if (!isTauri) return { total_files: 0, operations: [] };
    return invoke('scan_preview_cmd', { paths });
  },
  executeOrganize: async (paths: string[]): Promise<OrganizeResult> => {
    if (!isTauri) return { count: 0 };
    return invoke('execute_organize_cmd', { paths });
  },
  undoTransaction: async (transactionId: string): Promise<boolean> => {
    if (!isTauri) return true;
    return invoke('undo_transaction_cmd', { transactionId });
  },
  scanDuplicates: async (path: string): Promise<DuplicateGroup[]> => {
    if (!isTauri) return [];
    return invoke('scan_duplicates_cmd', { path });
  },
  deleteDuplicates: async (paths: string[]): Promise<number> => {
    if (!isTauri) return 0;
    return invoke('delete_duplicates_cmd', { paths });
  },
  getHardwareId: async (): Promise<string> => {
    if (!isTauri) return 'STUDIO-DEV-HWID-0000';
    return invoke('get_hardware_id_cmd');
  },
  validateLicense: async (licenseKey: string, apiUrl: string): Promise<{ success: boolean; message: string }> => {
    if (!isTauri) return { success: true, message: 'Modo dev web' };
    return invoke('validate_license_cmd', { licenseKey, apiUrl });
  },
  setAutostart: async (enable: boolean): Promise<void> => {
    if (!isTauri) return;
    return invoke('set_autostart_cmd', { enable });
  },
  startMonitor: async (): Promise<boolean> => {
    if (!isTauri) return true;
    return invoke('start_monitor_cmd');
  },
  stopMonitor: async (): Promise<boolean> => {
    if (!isTauri) return true;
    return invoke('stop_monitor_cmd');
  },
  isMonitorRunning: async (): Promise<boolean> => {
    if (!isTauri) return false;
    return invoke('is_monitor_running_cmd');
  },
  pickFolder: async (): Promise<string | null> => {
    if (!isTauri) return 'C:\\Users\\Usuario\\Downloads';
    return invoke('pick_folder_cmd');
  },
  listenMonitorActivity: async (
    callback: (payload: { count: number; filename?: string; destination?: string }) => void
  ): Promise<(() => void) | undefined> => {
    if (!isTauri) return undefined;
    const { listen } = await import('@tauri-apps/api/event');
    return listen<{ count: number; filename?: string; destination?: string }>('monitor-activity', (event) => {
      callback(event.payload);
    });
  },
};
