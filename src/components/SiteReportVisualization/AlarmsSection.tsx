import React from 'react';

type Alarm = {
  time: string;
  class: string;
  description: string;
};

interface ResourcesProps {
  cpuUtilization: number;
  memoryUtilization?: number;
  storageUtilization?: number;
}

interface AlarmsProps {
  alarms: Alarm[] | null;
}

export const SystemResources: React.FC<ResourcesProps> = ({ 
  cpuUtilization, 
  memoryUtilization = 0, 
  storageUtilization = 0 
}) => {
  // Reuse color logic for all gauges
  const getUsageColor = (usage: number) => {
    if (usage >= 85) return 'text-red-600';
    if (usage >= 60) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getUsageBgColor = (usage: number) => {
    if (usage >= 85) return 'bg-red-50 border-red-200';
    if (usage >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-green-50 border-green-200';
  };

  const renderGauge = (title: string, usage: number, icon: string, label: string) => (
    <div className={`p-6 rounded-lg border ${getUsageBgColor(usage)} flex flex-col items-center justify-center transition-all duration-300 hover:shadow-md`}>
      <h5 className="font-bold text-gray-800 mb-6 flex items-center gap-2 text-lg">
        <span>{icon}</span> {title}
      </h5>
      
      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="currentColor"
            strokeWidth="15"
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="currentColor"
            strokeWidth="15"
            fill="transparent"
            strokeDasharray={440}
            strokeDashoffset={440 - (440 * usage) / 100}
            className={`${getUsageColor(usage)} transition-all duration-1000 ease-out`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${getUsageColor(usage)}`}>{usage}%</span>
          <span className="text-xs text-gray-500 font-medium">Terpakai</span>
        </div>
      </div>
      
      <div className="mt-6 text-center">
        <p className={`text-sm font-bold ${getUsageColor(usage)}`}>
          {usage < 60 ? 'Healthy' : usage < 85 ? 'Warning' : 'Critical'}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {label}
        </p>
      </div>
    </div>
  );

  return (
    <div className="mb-8">
      <h4 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <span>📊</span> System Resources
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderGauge('Utilisasi CPU', cpuUtilization, '⚡', 'Total User + Kernel + System')}
        {renderGauge('Utilisasi Memory', memoryUtilization, '🧠', 'System Memory (RAM)')}
        {renderGauge('Utilisasi Storage', storageUtilization, '💾', 'System Storage / Flash')}
      </div>
    </div>
  );
};

export const SystemAlarms: React.FC<AlarmsProps> = ({ alarms }) => {
  return (
    <div className="mb-8">
      <h4 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <span>🚨</span> System Alarms
      </h4>
      
      {alarms && alarms.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {alarms.map((alarm, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap font-mono">{alarm.time}</td>
                  <td className="px-6 py-4 text-sm whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      (alarm.class || '').toLowerCase() === 'major' 
                        ? 'bg-red-100 text-red-800 border border-red-200' 
                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                    }`}>
                      {alarm.class ? alarm.class.toUpperCase() : 'UNKNOWN'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{alarm.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-green-800 font-bold text-lg mb-1">System Healthy</p>
          <p className="text-green-600">No active system alarms detected.</p>
        </div>
      )}
    </div>
  );
};
