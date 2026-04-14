export interface Device {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'maintenance';
  type: string;
  lastChecked: Date;
  maintenanceSchedule?: Date;
}

export interface User {
  id: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

export interface MaintenanceRecord {
  id: string;
  deviceId: string;
  scheduledDate: Date;
  completed: boolean;
  notes?: string;
}

export interface Report {
  id: string;
  deviceId: string;
  generatedDate: Date;
  content: string;
}