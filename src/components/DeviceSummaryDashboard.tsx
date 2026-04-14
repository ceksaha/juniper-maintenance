import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

interface Device {
  id: number;
  name: string;
  ipAddress: string;
  status: string;
  location?: string;
  type?: string; 
  serialNumber?: string; // Added serialNumber
}

const DeviceSummaryDashboard: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  const [visitedCount, setVisitedCount] = useState(0);

  useEffect(() => {
    fetchDevices();
    fetchVisitProgress();
  }, []);

  const fetchVisitProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reports', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const reports = await response.json();
        
        // Filter laporan bulan ini untuk "yg sekarang"
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const thisMonthReports = reports.filter((r: any) => {
          const reportDate = new Date(r.date);
          return reportDate.getMonth() === currentMonth && reportDate.getFullYear() === currentYear;
        });

        // Hitung lokasi unik yang sudah dikunjungi
        const uniqueLocations = new Set(thisMonthReports.map((r: any) => r.location)).size;
        console.log('DeviceSummaryDashboard: Fetching progress...', { 
          totalReports: reports.length, 
          thisMonthReports: thisMonthReports.length, 
          uniqueLocations 
        });
        setVisitedCount(uniqueLocations);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const fetchDevices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/devices', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (Array.isArray(data)) {
        // Langsung gunakan data dari API tanpa filtering/deduplikasi client-side
        console.log('DeviceSummaryDashboard: Fetched devices', data.length);
        setDevices(data);
      } else {
        console.error('Invalid data format:', data);
        setDevices([]);
      }
    } catch (error: any) {
      console.error('Error fetching devices:', error);
      toast.error('Gagal memuat data perangkat');
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-4">Memuat...</div>;

  const totalDevices = devices.length;
  // const onlineDevices = devices.filter(d => d.status === 'Connected'); // Unused
  
  const TARGET_LOCATIONS = 74;
  // const visitedCount is now state based on reports
  const remainingCount = Math.max(0, TARGET_LOCATIONS - visitedCount);
  const visitedPercentage = Math.round((visitedCount / TARGET_LOCATIONS) * 100);

  // Group UNIQUE devices by type (using the filtered 'devices' state)
  const deviceTypeCounts = devices.reduce((acc, device) => {
    const type = device.type || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const resumeDeviceString = Object.entries(deviceTypeCounts)
    .map(([type, count]) => `${type} ${count} unit`)
    .join(', ');

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Ringkasan Perangkat</h2>
      
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        {/* Stats Cards */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">


          {/* Resume Device Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-5 rounded-full -ml-12 -mb-12 group-hover:scale-110 transition-transform duration-500"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-green-100 text-sm font-semibold mb-2 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Resume Device
                  </div>
                  <div className="text-5xl font-bold text-white mb-1">{totalDevices}</div>
                  <div className="text-green-100 text-xs">Total Perangkat</div>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-xl backdrop-blur-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              
              {/* Device Type List */}
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-3 mt-3">
                {Object.keys(deviceTypeCounts).length > 0 ? (
                  <div className="space-y-1.5">
                    {Object.entries(deviceTypeCounts).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                          <span className="text-xs font-medium">{type}</span>
                        </div>
                        <span className="text-xs font-bold bg-white bg-opacity-20 px-2 py-0.5 rounded-full">{count} unit</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-green-100 text-xs text-center py-2">Belum ada perangkat terhubung</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pie Chart - Device Type Distribution */}
        <div className="flex items-center justify-center bg-gray-50 p-4 rounded-lg border border-gray-100">
          {totalDevices > 0 ? (
            <>
              <div className="relative w-32 h-32 rounded-full" style={{ 
                background: (() => {
                  const types = Object.entries(deviceTypeCounts);
                  const total = totalDevices;
                  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                  
                  let gradientString = 'conic-gradient(';
                  let currentPercentage = 0;
                  
                  types.forEach(([type, count], index) => {
                    const percentage = (count / total) * 100;
                    const color = colors[index % colors.length];
                    gradientString += `${color} ${currentPercentage}% ${currentPercentage + percentage}%`;
                    currentPercentage += percentage;
                    if (index < types.length - 1) gradientString += ', ';
                  });
                  
                  gradientString += ')';
                  return gradientString;
                })()
              }}>
                <div className="absolute inset-0 m-4 bg-white rounded-full flex items-center justify-center flex-col">
                  <span className="text-xl font-bold text-gray-800">{totalDevices}</span>
                  <span className="text-[10px] text-gray-500">Total</span>
                </div>
              </div>
              <div className="ml-6 space-y-2">
                {Object.entries(deviceTypeCounts).map(([type, count], index) => {
                  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                  const color = colors[index % colors.length];
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></div>
                      <span className="text-sm text-gray-600">{type} ({count})</span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center text-gray-400 text-sm py-8">
              Belum ada perangkat terdaftar
            </div>
          )}
        </div>
      </div>

      {/* Progress Kunjungan 74 Lokasi */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200 mb-8">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 className="text-lg font-bold text-purple-800">Progress Kunjungan (Bulan Ini)</h3>
            <p className="text-sm text-purple-600">Target: 74 Lokasi</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-700">{visitedCount} / {TARGET_LOCATIONS}</div>
            <div className="text-sm text-purple-600">{visitedPercentage}% Tercapai</div>
          </div>
        </div>
        <div className="w-full bg-purple-200 rounded-full h-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2" 
            style={{ width: `${visitedPercentage}%` }}
          >
            {visitedPercentage > 10 && (
              <span className="text-xs font-bold text-white">{visitedPercentage}%</span>
            )}
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-purple-600">
          <span>✓ Dikunjungi: {visitedCount} lokasi</span>
          <span>⏳ Tersisa: {remainingCount} lokasi</span>
        </div>
      </div>

    </div>
  );
};

export default DeviceSummaryDashboard;
