import React, { useEffect, useState } from 'react';

interface Target {
  id: number;
  location: string;
  month: number;
  year: number;
  user?: {
    id: number;
    username: string;
  };
}

interface Report {
  location: string;
  date: string;
}

const MaintenanceScheduler: React.FC = () => {
  const [targets, setTargets] = useState<Target[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Initialize with current date
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch Targets
      const targetRes = await fetch(`/api/maintenance/targets?month=${selectedMonth}&year=${selectedYear}`, { headers });
      const targetData = await targetRes.json();
      
      // Fetch Reports (to check status)
      const reportRes = await fetch('/api/reports', { headers });
      const reportData = await reportRes.json();

      if (Array.isArray(targetData)) setTargets(targetData);
      if (Array.isArray(reportData)) setReports(reportData);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check if a location has been visited in the selected month/year
  const isVisited = (location: string) => {
    return reports.some(r => {
      const d = new Date(r.date);
      return r.location.toLowerCase() === location.toLowerCase() &&
             d.getMonth() + 1 === selectedMonth &&
             d.getFullYear() === selectedYear;
    });
  };

  const completedCount = targets.filter(t => isVisited(t.location)).length;
  const progressPercentage = targets.length > 0 ? Math.round((completedCount / targets.length) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-gray-800">Progress Maintenance</h2>
        <div className="flex gap-2">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleDateString('id-ID', { month: 'long' })}
              </option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
          >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
          </select>
        </div>
      </div>

      {/* Progress Bar - Softer Blue */}
      <div className="mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100/50 shadow-sm">
        <div className="flex justify-between items-end mb-3">
          <div>
            <div className="text-xs text-blue-600 font-semibold mb-1.5 uppercase tracking-wide">Progress Bulan Ini</div>
            <div className="text-3xl font-bold text-blue-700">
              {completedCount} <span className="text-base text-blue-500 font-medium">/ {targets.length} Site</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-600">{progressPercentage}%</div>
        </div>
        <div className="w-full bg-blue-100 rounded-full h-3 shadow-inner">
          <div 
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-700 ease-out shadow-sm" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Target Grid - More Spacious & Softer Colors */}
      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {targets.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-gray-400 text-sm font-medium">Belum ada target lokasi</p>
            <p className="text-gray-300 text-xs mt-1">Tambahkan di menu "Kelola Jadwal"</p>
          </div>
        ) : (
          targets.map((target, index) => {
            const visited = isVisited(target.location);
            return (
              <div 
                key={target.id} 
                className={`group relative overflow-hidden rounded-xl border transition-all duration-300 hover:shadow-md ${
                  visited 
                    ? 'bg-gradient-to-r from-emerald-50/80 to-teal-50/80 border-emerald-200/60 hover:border-emerald-300' 
                    : 'bg-white border-gray-150 hover:border-blue-200 hover:shadow-sm'
                }`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4 mb-3">
                    {/* Icon - Softer Colors */}
                    <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      visited 
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-200/50' 
                        : 'bg-gray-50 text-gray-400 border border-gray-200 group-hover:bg-blue-50 group-hover:text-blue-500 group-hover:border-blue-200'
                    }`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold text-sm break-words ${visited ? 'text-emerald-800' : 'text-gray-700'}`}>
                        {target.location}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-3.5 w-3.5 ${visited ? 'text-emerald-500' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className={`text-xs font-medium ${visited ? 'text-emerald-600' : 'text-gray-500'}`}>
                          {new Date(0, selectedMonth - 1).toLocaleDateString('id-ID', { month: 'short' })} {selectedYear}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Status Badge & Engineer - Moved to bottom & Centered */}
                  <div className="flex justify-center items-center gap-2 mt-2">
                    {/* Engineer Info */}
                    {target.user && (
                      <div className="flex items-center gap-1.5 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs font-medium text-blue-700">{target.user.username}</span>
                      </div>
                    )}

                    {/* Status Badge */}
                    {visited ? (
                      <div className="flex items-center gap-2 bg-emerald-100 px-3 py-1.5 rounded-full">
                        <div className="bg-emerald-500 text-white rounded-full p-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <span className="text-xs font-semibold text-emerald-700">Selesai</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
                        <div className="bg-amber-400 text-white rounded-full p-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <span className="text-xs font-semibold text-amber-700">Process</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MaintenanceScheduler;