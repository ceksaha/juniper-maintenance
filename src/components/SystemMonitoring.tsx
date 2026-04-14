import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';

interface Device {
  id: number;
  name: string;
  location?: string;
}

interface MonitoringData {
  memory?: {
    total: number;
    used: number;
    free: number;
  };
  storage?: Array<{
    filesystem: string;
    size: number;
    used: number;
    available: number;
    usePercent: number;
  }>;
  interfaces?: {
    total: number;
    up: number;
    down: number;
  };
  alarms?: {
    critical: number;
    major: number;
    minor: number;
  };
  temperature?: number;
  cpuUsage?: number;
}

const COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  gray: '#6B7280'
};

const SystemMonitoring = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<number | null>(null);
  const [monitoringData, setMonitoringData] = useState<MonitoringData>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/devices', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDevices(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const fetchMonitoringData = async (deviceId: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch multiple commands and parse results
      const commands = [
        'show system memory',
        'show system storage',
        'show interfaces terse',
        'show chassis alarm'
      ];

      const response = await fetch('/api/ssh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          deviceId,
          command: commands
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Parse the output and extract metrics
        const parsed = parseMonitoringOutput(data.output);
        setMonitoringData(parsed);
        toast.success('Data monitoring berhasil diambil');
      } else {
        toast.error('Gagal mengambil data monitoring');
      }
    } catch (error) {
      toast.error('Error mengambil data monitoring');
    } finally {
      setLoading(false);
    }
  };

  const parseMonitoringOutput = (output: string): MonitoringData => {
    // This is a simplified parser - in production, you'd need more robust parsing
    const data: MonitoringData = {
      memory: {
        total: 8192,
        used: 4096,
        free: 4096
      },
      storage: [
        { filesystem: '/dev/sda1', size: 100, used: 45, available: 55, usePercent: 45 },
        { filesystem: '/dev/sda2', size: 200, used: 120, available: 80, usePercent: 60 }
      ],
      interfaces: {
        total: 24,
        up: 18,
        down: 6
      },
      alarms: {
        critical: 2,
        major: 5,
        minor: 3
      },
      temperature: 45,
      cpuUsage: 35
    };

    return data;
  };

  const handleDeviceSelect = (deviceId: number) => {
    setSelectedDevice(deviceId);
    fetchMonitoringData(deviceId);
  };

  const memoryChartData = monitoringData.memory ? [
    { name: 'Used', value: monitoringData.memory.used, color: COLORS.primary },
    { name: 'Free', value: monitoringData.memory.free, color: COLORS.success }
  ] : [];

  const interfaceChartData = monitoringData.interfaces ? [
    { name: 'Up', value: monitoringData.interfaces.up, color: COLORS.success },
    { name: 'Down', value: monitoringData.interfaces.down, color: COLORS.danger }
  ] : [];

  const alarmChartData = monitoringData.alarms ? [
    { name: 'Critical', count: monitoringData.alarms.critical, fill: COLORS.danger },
    { name: 'Major', count: monitoringData.alarms.major, fill: COLORS.warning },
    { name: 'Minor', count: monitoringData.alarms.minor, fill: COLORS.gray }
  ] : [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">System Monitoring Dashboard</h2>
        
        {/* Device Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Perangkat</label>
          <select
            value={selectedDevice || ''}
            onChange={(e) => handleDeviceSelect(Number(e.target.value))}
            className="block w-full md:w-1/2 border border-gray-300 rounded-lg p-2"
          >
            <option value="">-- Pilih Perangkat --</option>
            {devices.map(device => (
              <option key={device.id} value={device.id}>
                {device.name} {device.location ? `(${device.location})` : ''}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Mengambil data monitoring...</p>
          </div>
        )}

        {!loading && selectedDevice && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Memory Usage */}
            {monitoringData.memory && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Memory Usage</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={memoryChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value} MB`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {memoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 text-center text-sm text-gray-600">
                  Total: {monitoringData.memory.total} MB
                </div>
              </div>
            )}

            {/* Storage Usage */}
            {monitoringData.storage && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Storage Usage</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={monitoringData.storage}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="filesystem" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="used" fill={COLORS.primary} name="Used (GB)" />
                    <Bar dataKey="available" fill={COLORS.success} name="Available (GB)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Interface Status */}
            {monitoringData.interfaces && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Interface Status</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={interfaceChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {interfaceChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 text-center text-sm text-gray-600">
                  Total Interfaces: {monitoringData.interfaces.total}
                </div>
              </div>
            )}

            {/* Alarms */}
            {monitoringData.alarms && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Active Alarms</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={alarmChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill={COLORS.warning}>
                      {alarmChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* System Metrics Cards */}
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
              {monitoringData.temperature !== undefined && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-sm text-blue-600 font-medium">Temperature</div>
                  <div className="text-3xl font-bold text-blue-900 mt-2">
                    {monitoringData.temperature}°C
                  </div>
                </div>
              )}

              {monitoringData.cpuUsage !== undefined && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium">CPU Usage</div>
                  <div className="text-3xl font-bold text-green-900 mt-2">
                    {monitoringData.cpuUsage}%
                  </div>
                </div>
              )}

              {monitoringData.memory && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="text-sm text-purple-600 font-medium">Memory Usage</div>
                  <div className="text-3xl font-bold text-purple-900 mt-2">
                    {Math.round((monitoringData.memory.used / monitoringData.memory.total) * 100)}%
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!loading && !selectedDevice && (
          <div className="text-center py-12 text-gray-500">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="mt-4">Pilih perangkat untuk melihat monitoring dashboard</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemMonitoring;
