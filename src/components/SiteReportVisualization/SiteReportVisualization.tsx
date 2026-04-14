import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import Header from './Header';
import SystemInfoGrid from './SystemInfoGrid';
import { SystemResources, SystemAlarms } from './AlarmsSection';
import InterfaceStatus from './InterfaceStatus';
import EnvironmentMonitoring from './EnvironmentMonitoring';
import PhotoUpload from './PhotoUpload';
import SaveButton from './SaveButton';

import { parseSystemInfo, parseInterfaces, parseEnvironment, parseAlarms, parseCpuUtilization, parseMemoryUtilization, parseStorageUtilization } from '../../utils/logParsers';

interface ReportData {
  device: any;
  systemInfo: any;
  interfaces: any[];
  environment: any[];
  alarms: any[];
  cpuUtilization: number;
  memoryUtilization: number;
  storageUtilization: number;
  photos: string[];
  logs: string;
  timestamp: string;
}

interface SiteReportVisualizationProps {
  onDeviceChange?: (deviceId: number | null) => void;
}

const SiteReportVisualization: React.FC<SiteReportVisualizationProps> = ({ onDeviceChange }) => {
  const router = useRouter();
  
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [showLogs, setShowLogs] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const devicesRes = await fetch('/api/devices', { headers });

        if (devicesRes.ok) {
          const devicesData = await devicesRes.json();
          setDevices(Array.isArray(devicesData) ? devicesData : []);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
        toast.error('Gagal memuat data awal');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (selectedDevice) {
      fetchReportData(selectedDevice);
    }
  }, [selectedDevice]);

  const fetchReportData = async (devId: number) => {
    setLoadingReport(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/logs?deviceId=${devId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const logs = await response.json();
      
      const device = devices.find(d => d.id === devId);
      if (!device) return;

      const logContent = logs.length > 0 ? logs[0].content : '';
      const systemInfo = parseSystemInfo(logContent);
      const interfaces = parseInterfaces(logContent);
      const environment = parseEnvironment(logContent);
      const alarms = parseAlarms(logContent);
      const cpuUtilization = parseCpuUtilization(logContent);
      const memoryUtilization = parseMemoryUtilization(logContent);
      const storageUtilization = parseStorageUtilization(logContent);

      // DEBUG: Check if ipDns is in systemInfo
      console.log("📊 SystemInfo from parser:", systemInfo);
      console.log("📊 ipDns value:", systemInfo.ipDns);

      const newReportData = {
        device,
        systemInfo: {
          ...systemInfo,
          brand: 'Juniper Networks'
        },
        interfaces,
        environment,
        alarms,
        cpuUtilization,
        memoryUtilization,
        storageUtilization,
        photos: photos,
        logs: logContent,
        timestamp: logs.length > 0 ? (logs[0].createdAt || logs[0].timestamp || new Date().toISOString()) : new Date().toISOString()
      };

      console.log("🔥 FULL reportData being set:", newReportData);
      console.log("🔥 reportData.systemInfo.ipDns:", newReportData.systemInfo.ipDns);

      setReportData(newReportData);
      // Don't reset photos here - keep them for PDF export
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Gagal mengambil data log device');
    } finally {
      setLoadingReport(false);
    }
  };

  const handleDeviceSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const deviceId = value ? Number(value) : null;
    
    setSelectedDevice(deviceId);
    if (onDeviceChange) onDeviceChange(deviceId);

    if (!deviceId) {
      setReportData(null);
    }
  };

  const handleSaveReport = async () => {
    if (!reportData) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        deviceId: reportData.device.id,
        reportData: { 
          ...reportData, 
          photos,
          // Explicitly save device info for historical preservation
          deviceName: reportData.device.name,
          location: reportData.device.location
        }
      };

      const res = await fetch('/api/reports/save', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Save failed: ${res.status} ${res.statusText} - ${errText}`);
      }
      
      const savedReport = await res.json();
      const filename = `Laporan_${reportData.device.location}_${reportData.device.name}_${new Date().toISOString().split('T')[0]}.json`;
      toast.success(
        <div>
          <div className="font-bold">✅ Laporan Berhasil Disimpan!</div>
          <div className="text-sm mt-1">File: {filename}</div>
          <div className="text-xs text-gray-500 mt-1">ID: {savedReport.reportId}</div>
        </div>,
        { autoClose: 5000 }
      );
      

    } catch (e: any) {
      console.error(e);
      toast.error(`Gagal menyimpan laporan: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };



  const handlePhotoUpload = async (files: FileList) => {
    const fileArray = Array.from(files);
    
    const compressImage = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target?.result as string;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            // Resize if too large (max 1000px width/height)
            const MAX_SIZE = 1000;
            if (width > height) {
              if (width > MAX_SIZE) {
                height *= MAX_SIZE / width;
                width = MAX_SIZE;
              }
            } else {
              if (height > MAX_SIZE) {
                width *= MAX_SIZE / height;
                height = MAX_SIZE;
              }
            }
            
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            
            // Compress to JPEG with 0.7 quality
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            resolve(dataUrl);
          };
          img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
      });
    };

    try {
      const compressedPhotos = await Promise.all(fileArray.map(file => compressImage(file)));
      setPhotos(prev => [...prev, ...compressedPhotos]);
    } catch (error) {
      console.error("Error compressing photos:", error);
      toast.error("Gagal memproses foto");
    }
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const handleBack = () => {
    setReportData(null);
    setSelectedDevice(null);
    setPhotos([]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (reportData) {
    if (loadingReport) {
       return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Memuat data laporan...</span>
        </div>
      );
    }

    return (
      <div className="p-6 max-w-6xl mx-auto bg-white rounded-xl shadow-sm min-h-screen">
        <Header
          deviceName={reportData.device.name}
          deviceLocation={reportData.device.location}
          deviceIp={reportData.device.ipAddress}
          onBack={handleBack}
        />

        <div id="report-content">
          <SystemInfoGrid 
            systemInfo={{
              ...reportData.systemInfo,
              ipDns: reportData.systemInfo.ipDns || "N/A",
              serialNumber: reportData.systemInfo.serialNumber || "N/A"
            }} 
            device={reportData.device} 
          />
          
          <SystemResources 
            cpuUtilization={reportData.cpuUtilization}
            memoryUtilization={reportData.memoryUtilization}
            storageUtilization={reportData.storageUtilization}
          />
          
          <InterfaceStatus interfaces={reportData.interfaces} model={reportData.systemInfo.model} />
          <EnvironmentMonitoring environment={reportData.environment} />
          
          <SystemAlarms alarms={reportData.alarms} />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 mt-8">
            <div className="lg:col-span-2 bg-gray-900 rounded-xl overflow-hidden shadow-sm border border-gray-800 flex flex-col">
              <div className="px-4 py-3 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-200 font-mono text-sm font-semibold">System Logs {showLogs ? '(Full)' : '(Last 10 Lines)'}</span>
                </div>
                <button 
                  onClick={() => setShowLogs(!showLogs)}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded transition-colors font-medium"
                >
                  {showLogs ? 'Minimize Log' : 'View Full Log'}
                </button>
              </div>
              <div className="p-4 overflow-x-auto flex-grow bg-gray-900">
                <pre className="text-xs font-mono text-green-400 whitespace-pre-wrap font-medium leading-relaxed">
                  {(() => {
                    const logContent = reportData.logs;
                    
                    if (!logContent || logContent.trim().length === 0) {
                      return '# No system logs available\n# The device may not have recent log entries or logging is not configured.\n# This is normal for devices that have been recently rebooted or have minimal activity.';
                    }
                    
                    return showLogs 
                      ? logContent 
                      : logContent.split('\n').slice(-10).join('\n');
                  })()}
                </pre>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-full">
              <h3 className="font-bold text-gray-800 mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                Log Resume
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">Captured At</span>
                  <span className="text-gray-900 font-medium text-sm bg-gray-50 px-2 py-1 rounded">
                    {reportData?.timestamp ? new Date(reportData.timestamp).toLocaleTimeString() : 'N/A'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">Total Lines</span>
                  <span className="text-gray-900 font-medium text-sm">
                    {reportData.logs.split('\n').length} lines
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">Data Size</span>
                  <span className="text-gray-900 font-medium text-sm">
                    {(reportData.logs.length / 1024).toFixed(2)} KB
                  </span>
                </div>

                <div className="pt-4 mt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                     <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-green-100 text-green-700 rounded-md border border-green-200 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                      Log Captured
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md border border-blue-200 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                      Parsed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <PhotoUpload photos={photos} onUpload={handlePhotoUpload} onRemove={handleRemovePhoto} />
          
          <SaveButton saving={saving} onSave={handleSaveReport} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
          <span className="text-3xl">📊</span> Laporan Site
        </h2>
        
        <div className="mb-8 max-w-md">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buat Laporan Baru (Pilih Device)
          </label>
          <div className="relative">
            <select
              onChange={handleDeviceSelect}
              value={selectedDevice || ''}
              className="w-full appearance-none border border-gray-300 rounded-lg px-4 py-3 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white text-gray-700 cursor-pointer"
            >
              <option value="">-- Pilih Device --</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.location} - {device.name} ({device.ipAddress})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
      </div>
      </div>
    </div>
  );
};

export default SiteReportVisualization;
