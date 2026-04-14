import React from 'react';

type Interface = {
  name: string;
  adminStatus: string;
  operStatus: string;
  status: string;
};

interface Props {
  interfaces: Interface[] | null;
  model?: string;
}

/**
 * Interface status component with Pie Chart and Scrollable Table.
 */
const InterfaceStatus: React.FC<Props> = ({ interfaces, model }) => {
  const interfacesUp = interfaces ? interfaces.filter(i => i.status === 'up').length : 0;
  const interfacesTotal = interfaces ? interfaces.length : 0;
  const interfacesDown = interfacesTotal - interfacesUp;

  // Calculate percentages for Pie Chart
  const percentUp = interfacesTotal > 0 ? (interfacesUp / interfacesTotal) * 100 : 0;
  const percentDown = interfacesTotal > 0 ? (interfacesDown / interfacesTotal) * 100 : 0;

  return (
    <div className="mb-8">
      <h4 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <span>🔌</span> Interface Status
      </h4>

      {/* Visual Port Display */}
      <div className="bg-gray-900 rounded-xl p-6 mb-8 shadow-xl border border-gray-700 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-gradient-to-br from-gray-500 to-transparent"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
             <div className="flex items-center gap-3">
               <div className="bg-gray-800 p-1.5 rounded-lg border border-gray-600">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
               </div>
               <div>
                  <h5 className="text-gray-200 font-semibold text-sm tracking-wide uppercase">{model || 'UNKNOWN MODEL'}</h5>
                  <p className="text-gray-500 text-[10px] uppercase tracking-wider font-mono">Real-time Port State</p>
               </div>
             </div>
             
             <div className="flex gap-4 bg-gray-800/50 p-2 rounded-lg border border-gray-700/50">
               <div className="flex items-center gap-2">
                 <div className="w-2.5 h-2.5 bg-green-500 rounded-[1px] shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                 <span className="text-xs text-gray-300 font-medium">UP</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-2.5 h-2.5 bg-gray-700 rounded-[1px] border border-gray-600"></div>
                 <span className="text-xs text-gray-400 font-medium">DOWN</span>
               </div>
             </div>
          </div>
          
          <div className="flex flex-wrap gap-x-3 gap-y-5 justify-start">
            {interfaces && interfaces.map((iface, idx) => (
               <div key={idx} className="group flex flex-col items-center gap-2" title={`Interface: ${iface.name}\nAdmin: ${iface.adminStatus}\nOper: ${iface.operStatus}`}>
                 <div className={`
                   w-10 h-8 rounded-[3px] border-[1.5px] transition-all duration-300 relative
                   flex items-end justify-center pb-1
                   ${iface.status === 'up' 
                     ? 'bg-green-500 border-green-400 shadow-[0_0_12px_rgba(34,197,94,0.4)]' 
                     : 'bg-gray-800 border-gray-600 hover:border-gray-500'}
                 `}>
                   {/* Metal Connector Detail used for realism */}
                   <div className={`
                      w-6 h-3 rounded-t-[2px] opacity-40
                      ${iface.status === 'up' ? 'bg-black/40' : 'bg-black/60'}
                   `}></div>
  
                   {/* LED Indicators simulation */}
                   <div className="absolute -top-[5px] left-0.5 w-[3px] h-[3px] rounded-full bg-gray-600"></div>
                   <div className={`absolute -top-[5px] right-0.5 w-[3px] h-[3px] rounded-full ${iface.status === 'up' ? 'bg-green-400 shadow-[0_0_4px_#4ade80]' : 'bg-gray-600'}`}></div>
                 </div>
                 
                 <span className="text-[10px] font-mono font-bold text-gray-500 group-hover:text-gray-300 transition-colors">
                   {iface.name.split('/').pop()}
                 </span>
               </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan Status - Full Width Horizontal Layout */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          
          <div className="flex-shrink-0 text-center lg:text-left">
             <h5 className="font-semibold text-gray-700 mb-1">Ringkasan Status</h5>
             <span className="text-sm text-gray-500">Total Port: <strong className="text-gray-800">{interfacesTotal}</strong></span>
          </div>

          <div className="flex-grow w-full max-w-2xl">
             <div className="flex justify-between items-end mb-4 px-1">
               <div className="flex items-baseline gap-1">
                 <span className="text-3xl font-bold text-gray-800 leading-none">{Math.round(percentUp)}%</span>
                 <span className="text-sm font-bold text-green-600">UP</span>
               </div>
             </div>
             {/* Stacked Progress Bar */}
             <div className="w-full h-3 bg-red-100 rounded-full overflow-hidden flex shadow-inner">
               <div 
                 className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-1000 ease-out"
                 style={{ width: `${percentUp}%` }}
               ></div>
             </div>
          </div>

          <div className="flex gap-4">
             <div className="bg-green-50 border border-green-200 rounded-lg px-5 py-3 text-center min-w-[100px]">
               <div className="text-xs font-bold text-green-600 uppercase mb-1">Online</div>
               <div className="text-2xl font-bold text-green-700">{interfacesUp}</div>
             </div>
             
             <div className="bg-red-50 border border-red-200 rounded-lg px-5 py-3 text-center min-w-[100px]">
               <div className="text-xs font-bold text-red-600 uppercase mb-1">Offline</div>
               <div className="text-2xl font-bold text-red-700">{interfacesDown}</div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default InterfaceStatus;
