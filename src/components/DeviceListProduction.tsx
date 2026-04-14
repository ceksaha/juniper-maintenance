import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import SerialReader from './SerialReader';

interface Device {
  id: number;
  name: string;
  ipAddress: string;
  location: string;
  status: string;
  connectionType?: string;
  port?: string;
  type?: string;
}

interface DeviceListProps {
  onEdit?: (device: Device) => void;
}

/**
 * DeviceListProduction Component
 * 
 * Enhanced version of DeviceList with hybrid mode support:
 * - SSH devices: handled by server (existing behavior)
 * - Serial devices: handled by Web Serial API (browser-based)
 * 
 * This is the production-ready version for deployment where
 * engineers access via browser without local app installation.
 */
const DeviceListProduction: React.FC<DeviceListProps> = ({ onEdit }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [selectedSerialDevice, setSelectedSerialDevice] = useState<Device | null>(null);

  const fetchDevices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/devices', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 401) {
        toast.error('Sesi berakhir. Silakan login kembali.');
        setDevices([]);
        setLoading(false);
        return;
      }

      const data = await response.json();
      
      if (response.ok && Array.isArray(data)) {
        setDevices(data);
      } else {
        console.error('Invalid data format or error:', data);
        toast.error(data.message || 'Gagal memuat perangkat');
        setDevices([]);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching devices:', err);
      toast.error('Gagal memuat perangkat');
      setDevices([]);
      setLoading(false);
    }
  };

  const checkDeviceStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/devices/check-status', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.updates && result.updates.length > 0) {
          console.log('Status updates:', result.updates);
          fetchDevices();
        }
      }
    } catch (err) {
      console.error('Error checking device status:', err);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserRole(user.role);
    }
    
    checkDeviceStatus().then(() => {
      fetchDevices();
    });

    const statusCheckInterval = setInterval(() => {
      checkDeviceStatus();
    }, 15000);

    return () => clearInterval(statusCheckInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus perangkat ini?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/devices/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        toast.success('Perangkat berhasil dihapus');
        fetchDevices();
      }
    } catch (error) {
      toast.error('Gagal menghapus perangkat');
    }
  };

  /**
   * Handle SSH devices - send request to server
   */
  const handlePullLogsSSH = async (device: Device) => {
    toast.info(`Menghubungkan ke ${device.name} via SSH...`);
    console.log('Pulling logs for SSH device:', device);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/ssh', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          deviceId: device.id,
          command: [
            'cli -c "show version"',
            'cli -c "show chassis hardware"',
            'cli -c "show chassis routing-engine"',
            'cli -c "show chassis firmware"',
            'cli -c "show system uptime"',
            'cli -c "show configuration | display set"',
            'cli -c "show interfaces vlan"',
            'cli -c "show system alarms"',
            'cli -c "show interfaces terse"',
            'cli -c "show chassis environment"',
            'cli -c "show system storage"',
            'cli -c "show log messages"'
          ]
        })
      });

      const data = await response.json();
      console.log('API Response:', data);

      if (response.ok) {
        toast.success(`Berhasil mengambil log dari ${device.name}`);
        if (data.output) {
          console.log('Log output:', data.output);
        }
        fetchDevices();
      } else {
        const errorMsg = data.error || data.message || 'Gagal mengambil log';
        console.error('Error from API:', errorMsg);
        toast.error(errorMsg, { autoClose: 10000 });
      }
    } catch (error: any) {
      console.error('Fetch error:', error);
      toast.error('Error mengambil log: ' + error.message);
    }
  };

  /**
   * Handle Serial devices - open Web Serial API modal
   */
  const handlePullLogsSerial = (device: Device) => {
    setSelectedSerialDevice(device);
  };

  /**
   * Close Serial Reader modal
   */
  const closeSerialReader = () => {
    setSelectedSerialDevice(null);
    fetchDevices(); // Refresh device list
  };

  if (loading) {
    return <div className="text-center py-8">Memuat...</div>;
  }

  return (
    <>
      <div className="overflow-x-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Daftar Perangkat</h2>
        
        {devices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Belum ada perangkat. Silakan tambahkan perangkat baru.
          </div>
        ) : (
          <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lokasi</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipe Koneksi</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                {userRole === 'engineer' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{device.location || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{device.ipAddress}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{device.name}</td>
                  <td className="px-6 py-4">
                    {device.connectionType === 'SSH' ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        🔒 SSH
                      </span>
                    ) : device.connectionType === 'Serial' ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                        🔌 Serial ({device.port || 'N/A'})
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {device.connectionType || 'N/A'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {device.status === 'Connected' ? (
                      <span className="px-2 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        ✓ Connected
                      </span>
                    ) : (
                      <span className="px-2 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        ✗ Disconnected
                      </span>
                    )}
                  </td>
                  {userRole === 'engineer' && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {/* Different button for SSH vs Serial */}
                        {device.connectionType === 'Serial' ? (
                          <button 
                            onClick={() => handlePullLogsSerial(device)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-1"
                          >
                            🔌 Ambil Log (Serial)
                          </button>
                        ) : (
                          <button 
                            onClick={() => handlePullLogsSSH(device)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1"
                          >
                            🔒 Ambil Log (SSH)
                          </button>
                        )}
                        
                        <button 
                          onClick={() => onEdit && onEdit(device)}
                          className="text-sm font-semibold text-yellow-600 hover:text-yellow-800 transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(device.id)}
                          className="text-sm font-semibold text-red-600 hover:text-red-800 transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Serial Reader Modal */}
      {selectedSerialDevice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                Serial Port Reader - {selectedSerialDevice.name}
              </h3>
              <button
                onClick={closeSerialReader}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              <SerialReader
                deviceId={selectedSerialDevice.id}
                deviceName={selectedSerialDevice.name}
                onComplete={closeSerialReader}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeviceListProduction;
