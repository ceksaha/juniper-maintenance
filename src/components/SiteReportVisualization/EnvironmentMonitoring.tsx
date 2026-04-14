import React from 'react';

type EnvItem = {
  item: string;
  status: string;
  measurement: string;
};

interface Props {
  environment: EnvItem[] | null;
}

/**
 * Environment monitoring component with visual gauges for temperature
 * and status cards for other components.
 */
const EnvironmentMonitoring: React.FC<Props> = ({ environment }) => {
  // Helper to extract temperature value
  const getTemp = (measurement: string): number | null => {
    const match = (measurement || '').match(/(\d+)\s*(?:degrees\s*C|°C)/i);
    return match ? parseInt(match[1]) : null;
  };

  // Helper to determine color based on temperature
  const getTempColor = (temp: number) => {
    if (temp < 40) return 'bg-green-500';
    if (temp < 55) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Helper to determine text color based on temperature
  const getTempTextColor = (temp: number) => {
    if (temp < 40) return 'text-green-600';
    if (temp < 55) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="mb-8">
      <h4 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <span>🌡️</span> Environment Monitoring
      </h4>

      {environment && environment.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {environment.map((env, idx) => {
            const temp = getTemp(env.measurement);
            const isTemp = env.item.toLowerCase().includes('temp') || temp !== null;
            const isFan = env.item.toLowerCase().includes('fan');
            const isPower = env.item.toLowerCase().includes('power') || env.item.toLowerCase().includes('psu');

            return (
              <div key={idx} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h5 className="font-semibold text-gray-700 text-sm line-clamp-2 h-10" title={env.item}>
                    {env.item}
                  </h5>
                  <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
                    env.status.toLowerCase() === 'ok' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {env.status}
                  </span>
                </div>

                {isTemp && temp !== null ? (
                  <div className="mt-2">
                    <div className="flex items-end gap-2 mb-2">
                      <span className={`text-4xl font-bold ${getTempTextColor(temp)}`}>
                        {temp}°C
                      </span>
                      <span className="text-gray-400 text-sm mb-1">
                        / {Math.round((temp * 9/5) + 32)}°F
                      </span>
                    </div>
                    
                    {/* Temperature Bar */}
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full ${getTempColor(temp)} transition-all duration-500`} 
                        style={{ width: `${Math.min((temp / 80) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>0°C</span>
                      <span>80°C</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-3">
                    <div className={`p-3 rounded-full ${
                      env.status.toLowerCase() === 'ok' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {isFan ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${env.status.toLowerCase() === 'ok' ? 'animate-spin-slow' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                      ) : isPower ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Measurement</p>
                      <p className="font-medium text-gray-800">
                        {env.measurement || (env.status === 'OK' ? 'Normal' : 'Check')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center bg-gray-50 rounded-lg border border-gray-200 text-gray-500 italic">
          No environment data available.
        </div>
      )}
    </div>
  );
};

export default EnvironmentMonitoring;
