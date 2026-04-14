import React from 'react';

type SystemInfo = {
  hostname: string;
  model: string;
  serialNumber: string;
  version: string;
  uptime: string;
  brand?: string;
  ipDns?: string;
  firmwareVersion?: string;
  vlanIpAddress?: string;
};

type Device = {
  status: string;
  ipAddress?: string;
};

interface Props {
  systemInfo: SystemInfo;
  device: Device;
}

const SystemInfoGrid: React.FC<Props> = ({ systemInfo, device }) => {
  // DEBUG: Check what props are received
  console.log("🎨 SystemInfoGrid received systemInfo:", systemInfo);
  console.log("🎨 SystemInfoGrid ipDns:", systemInfo.ipDns);
  
  return (
    <div className="space-y-6 mb-6">
      {/* New Top Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-200">
          <p className="text-sm text-cyan-600 font-semibold mb-1">Merk</p>
          <p className="text-lg font-bold text-cyan-900">{systemInfo.brand || 'Juniper Networks'}</p>
        </div>
        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
          <p className="text-sm text-indigo-600 font-semibold mb-1">Model</p>
          <p className="text-lg font-bold text-indigo-900">{systemInfo.model}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600 font-semibold mb-1">Serial Number</p>
          <p className="text-lg font-bold text-gray-900">{systemInfo.serialNumber}</p>
        </div>
      </div>

      {/* Existing Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-600 font-semibold mb-1">Hostname</p>
          <p className="text-lg font-bold text-blue-900">{systemInfo.hostname}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <p className="text-sm text-orange-600 font-semibold mb-1">IP DNS / NTP</p>
          <p className="text-lg font-bold text-orange-900">{systemInfo.ipDns || 'N/A'}</p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg border border-pink-200">
          <p className="text-sm text-pink-600 font-semibold mb-1">IP Address</p>
          <p className="text-lg font-bold text-pink-900">{systemInfo.vlanIpAddress || device.ipAddress || 'N/A'}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600 font-semibold mb-1">Junos OS</p>
          <p className="text-lg font-bold text-green-900">{systemInfo.version}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600 font-semibold mb-1">Versi Firmware</p>
          <p className="text-lg font-bold text-green-900">{systemInfo.firmwareVersion || systemInfo.version}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <p className="text-sm text-purple-600 font-semibold mb-1">Uptime</p>
          <p className="text-lg font-bold text-purple-900">{systemInfo.uptime}</p>
        </div>
      </div>
    </div>
  );
};

export default SystemInfoGrid;
