import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generateReportHTML = (data: any): string => {
  // Defensive Destructuring with Defaults
  const safeData = data || {};
  const device = safeData.device || { name: 'Unknown Device', location: 'Unknown Location', ipAddress: 'N/A' };
  const systemInfo = safeData.systemInfo || {};
  const interfaces = Array.isArray(safeData.interfaces) ? safeData.interfaces : [];
  const environment = Array.isArray(safeData.environment) ? safeData.environment : [];
  const alarms = Array.isArray(safeData.alarms) ? safeData.alarms : [];
  const photos = Array.isArray(safeData.photos) ? safeData.photos : [];
  
  const interfacesUp = interfaces.filter((i: any) => i.status === 'up').length;
  const interfacesTotal = interfaces.length;
  const interfacesDown = interfacesTotal - interfacesUp;
  
  const cpuUtilization = safeData.cpuUtilization || 0;
  const memoryUtilization = safeData.memoryUtilization || 0;
  const storageUtilization = safeData.storageUtilization || 0;
  
  const percentUp = interfacesTotal > 0 ? (interfacesUp / interfacesTotal) * 100 : 0;
  
  // Helper for gauge color
  const getUsageColor = (usage: number) => {
    if (usage >= 85) return '#dc2626'; // red-600
    if (usage >= 60) return '#d97706'; // yellow-600
    return '#16a34a'; // green-600
  };

  const getUsageBgColor = (usage: number) => {
    if (usage >= 85) return '#fef2f2'; // red-50
    if (usage >= 60) return '#fefce8'; // yellow-50
    return '#f0fdf4'; // green-50
  };

  const getUsageBorderColor = (usage: number) => {
    if (usage >= 85) return '#fecaca'; // red-200
    if (usage >= 60) return '#fde68a'; // yellow-200
    return '#bbf7d0'; // green-200
  };

  const renderGauge = (title: string, usage: number, icon: string, label: string) => `
    <div style="background: ${getUsageBgColor(usage)}; padding: 15px; border-radius: 8px; border: 1px solid ${getUsageBorderColor(usage)}; text-align: center;">
      <h4 style="font-weight: bold; color: #1f2937; margin: 0 0 15px 0; font-size: 14px;">${icon} ${title}</h4>
      <div style="margin-bottom: 15px;">
        <div style="position: relative; width: 80px; height: 80px; margin: 0 auto;">
          <svg viewBox="0 0 36 36" style="width: 100%; height: 100%; transform: rotate(180deg);">
            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e5e7eb" stroke-width="3.8" />
            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="${getUsageColor(usage)}" stroke-width="3.8" stroke-dasharray="${usage}, 100" />
          </svg>
          <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center;">
             <span style="font-size: 18px; font-weight: bold; color: ${getUsageColor(usage)};">${usage}%</span>
          </div>
        </div>
        <div style="font-size: 10px; color: #6b7280; font-weight: 600; margin-top: 10px;">Terpakai</div>
      </div>
      <div style="padding: 8px; border-radius: 6px; background: white; border: 1px solid #e5e7eb;">
        <div style="font-size: 11px; font-weight: 600; color: #374151; margin-bottom: 2px;">
          ${usage < 60 ? 'Healthy' : usage < 85 ? 'Warning' : 'Critical'}
        </div>
        <div style="font-size: 9px; color: #6b7280;">
          ${label}
        </div>
      </div>
    </div>
  `;
  
  return `
    <div style="padding: 20px; font-family: Arial, sans-serif;">
      <div style="margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 15px;">
        <h1 style="font-size: 24px; font-weight: bold; color: #1f2937; margin: 0 0 10px 0;">Laporan Site: ${device.location}</h1>
        <p style="color: #6b7280; margin: 0;">${device.name} - ${device.ipAddress}</p>
      </div>
      
      <!-- Row 1: Merk, Model, Serial Number -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px;">
        <div style="background: #fdf2f8; padding: 15px; border-radius: 8px; border: 1px solid #fbcfe8;">
          <p style="font-size: 12px; color: #db2777; margin: 0 0 5px 0; font-weight: 600;">Merk</p>
          <p style="font-size: 16px; font-weight: bold; color: #9f1239; margin: 0;">${systemInfo.brand || 'Juniper Networks'}</p>
        </div>
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; border: 1px solid #c7d2fe;">
          <p style="font-size: 12px; color: #4f46e5; margin: 0 0 5px 0; font-weight: 600;">Model</p>
          <p style="font-size: 16px; font-weight: bold; color: #3730a3; margin: 0;">${systemInfo.model}</p>
        </div>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <p style="font-size: 12px; color: #6b7280; margin: 0 0 5px 0; font-weight: 600;">Serial Number</p>
          <p style="font-size: 16px; font-weight: bold; color: #1f2937; margin: 0;">${systemInfo.serialNumber}</p>
        </div>
      </div>
      
      <!-- Row 2: Hostname, IP DNS/NTP, IP Address -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px;">
        <div style="background: #eff6ff; padding: 15px; border-radius: 8px; border: 1px solid #bfdbfe;">
          <p style="font-size: 12px; color: #2563eb; margin: 0 0 5px 0; font-weight: 600;">Hostname</p>
          <p style="font-size: 16px; font-weight: bold; color: #1e3a8a; margin: 0;">${systemInfo.hostname}</p>
        </div>
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border: 1px solid #fde68a;">
          <p style="font-size: 12px; color: #d97706; margin: 0 0 5px 0; font-weight: 600;">IP DNS / NTP</p>
          <p style="font-size: 12px; font-weight: bold; color: #92400e; margin: 0; word-break: break-all;">${systemInfo.ipDns || 'N/A'}</p>
        </div>
        <div style="background: #fdf2f8; padding: 15px; border-radius: 8px; border: 1px solid #fbcfe8;">
          <p style="font-size: 12px; color: #db2777; margin: 0 0 5px 0; font-weight: 600;">IP Address</p>
          <p style="font-size: 16px; font-weight: bold; color: #9f1239; margin: 0;">${systemInfo.vlanIpAddress || device.ipAddress || 'N/A'}</p>
        </div>
      </div>
      
      <!-- Row 3: Junos OS, Versi Firmware, Uptime -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0;">
          <p style="font-size: 12px; color: #16a34a; margin: 0 0 5px 0; font-weight: 600;">Junos OS</p>
          <p style="font-size: 16px; font-weight: bold; color: #15803d; margin: 0;">${systemInfo.version}</p>
        </div>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0;">
          <p style="font-size: 12px; color: #16a34a; margin: 0 0 5px 0; font-weight: 600;">Versi Firmware</p>
          <p style="font-size: 12px; font-weight: bold; color: #15803d; margin: 0;">${systemInfo.firmwareVersion || systemInfo.version}</p>
        </div>
        <div style="background: #faf5ff; padding: 15px; border-radius: 8px; border: 1px solid #e9d5ff;">
          <p style="font-size: 12px; color: #9333ea; margin: 0 0 5px 0; font-weight: 600;">Uptime</p>
          <p style="font-size: 16px; font-weight: bold; color: #7e22ce; margin: 0;">${systemInfo.uptime}</p>
        </div>
      </div>

      <!-- System Resources Section -->
      <div style="margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">📊 System Resources</h3>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
          ${renderGauge('Utilisasi CPU', cpuUtilization, '⚡', 'User + Kernel + System')}
          ${renderGauge('Utilisasi Memory', memoryUtilization, '🧠', 'System Memory (RAM)')}
          ${renderGauge('Utilisasi Storage', storageUtilization, '💾', 'System Storage / Flash')}
        </div>
      </div>
      
      <div style="margin-top: 10px; margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">🔌 Interface Status</h3>

        <!-- Visual Panel -->
        <div style="background: #111827; border: 1px solid #374151; border-radius: 8px; padding: 20px; margin-bottom: 15px; position: relative; overflow: hidden;">
           <!-- Header: Model Name & Legend -->
           <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
              <div style="display: flex; align-items: center;">
                   <div style="width: 8px; height: 8px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 5px #22c55e; margin-right: 10px;"></div>
                   <div>
                       <div style="color: #e5e7eb; font-weight: bold; font-size: 14px; text-transform: uppercase;">${systemInfo.model || 'UNKNOWN MODEL'}</div>
                       <div style="color: #6b7280; font-size: 9px; text-transform: uppercase; font-family: monospace;">REAL-TIME PORT STATE</div>
                   </div>
              </div>
              <div style="display: flex; gap: 10px; background: rgba(31, 41, 55, 0.5); padding: 5px 10px; border-radius: 4px; border: 1px solid #374151;">
                   <div style="display: flex; align-items: center; gap: 5px;">
                      <div style="width: 8px; height: 8px; background: #22c55e; border-radius: 1px;"></div>
                      <span style="color: #d1d5db; font-size: 10px; font-weight: 600;">UP</span>
                   </div>
                   <div style="display: flex; align-items: center; gap: 5px;">
                      <div style="width: 8px; height: 8px; background: #374151; border: 1px solid #4b5563; border-radius: 1px;"></div>
                      <span style="color: #9ca3af; font-size: 10px; font-weight: 600;">DOWN</span>
                   </div>
              </div>
           </div>

           <!-- Ports Grid -->
           <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-start;">
              ${interfaces.map((iface: any) => `
                  <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
                      <div style="width: 32px; height: 26px; background: ${iface.status === 'up' ? '#22c55e' : '#1f2937'}; border: 1px solid ${iface.status === 'up' ? '#4ade80' : '#4b5563'}; border-radius: 3px; position: relative;">
                          <!-- Metal part -->
                          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 10px; background: rgba(0,0,0,0.3);"></div>
                          <!-- LEDs -->
                          <div style="position: absolute; top: -3px; left: 2px; width: 2px; height: 2px; background: #4b5563; border-radius: 50%;"></div>
                          <div style="position: absolute; top: -3px; right: 2px; width: 2px; height: 2px; background: ${iface.status === 'up' ? '#4ade80' : '#4b5563'}; border-radius: 50%;"></div>
                      </div>
                      <div style="color: #6b7280; font-family: monospace; font-size: 8px; font-weight: bold;">${iface.name.split('/').pop()}</div>
                  </div>
              `).join('')}
           </div>
        </div>

        <!-- Summary Section (New Layout) -->
        <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; display: flex; align-items: center; gap: 20px;">
           <!-- Left: Title -->
           <div style="text-align: left; min-width: 120px;">
              <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 2px 0; color: #374151;">Ringkasan Status</h4>
              <span style="font-size: 11px; color: #6b7280;">Total Port: <strong style="color: #1f2937;">${interfacesTotal}</strong></span>
           </div>

           <!-- Center: Progress -->
           <div style="flex-grow: 1;">
              <div style="display: flex; align-items: baseline; gap: 5px; margin-bottom: 12px;">
                 <span style="font-size: 24px; font-weight: bold; color: #1f2937; line-height: 1;">${Math.round(percentUp)}%</span>
                 <span style="font-size: 11px; font-weight: bold; color: #16a34a;">UP</span>
              </div>
              <div style="width: 100%; height: 10px; background: #fee2e2; border-radius: 5px; overflow: hidden;">
                 <div style="width: ${percentUp}%; height: 100%; background: #16a34a; border-radius: ${percentUp === 100 ? '5px' : '5px 0 0 5px'};"></div>
              </div>
           </div>

           <!-- Right: Counts -->
           <div style="display: flex; gap: 10px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 8px 15px; text-align: center; min-width: 70px;">
                 <div style="font-size: 9px; color: #16a34a; font-weight: bold; text-transform: uppercase;">ONLINE</div>
                 <div style="font-size: 16px; font-weight: bold; color: #15803d;">${interfacesUp}</div>
              </div>
              <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 8px 15px; text-align: center; min-width: 70px;">
                 <div style="font-size: 9px; color: #dc2626; font-weight: bold; text-transform: uppercase;">OFFLINE</div>
                 <div style="font-size: 16px; font-weight: bold; color: #991b1b;">${interfacesDown}</div>
              </div>
           </div>
        </div>
      </div>
      
      <div style="margin-top: 60px; margin-bottom: 20px; padding-top: 10px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">🌡️ Environment Monitoring</h3>
        ${environment && environment.length > 0 ? `
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
            ${environment.map((item: any) => {
              // Safely handle if measurement is not a string
              const measurementStr = String(item.measurement || '');
              const tempMatch = measurementStr.match(/(\d+)\s*(?:degrees\s*C|°C)/i);
              const temp = tempMatch ? parseInt(tempMatch[1]) : null;
              
              const isTemp = (item.item && String(item.item).toLowerCase().includes('temp')) || temp !== null;
              let tempColor = '#22c55e';
              let tempTextColor = '#15803d';
              if (temp !== null) {
                if (temp >= 55) {
                  tempColor = '#ef4444';
                  tempTextColor = '#991b1b';
                } else if (temp >= 40) {
                  tempColor = '#eab308';
                  tempTextColor = '#92400e';
                }
              }
              return `
                <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                    <h5 style="font-size: 11px; font-weight: 600; color: #374151; margin: 0;">${item.item || 'Unknown Item'}</h5>
                    <span style="padding: 3px 6px; font-size: 9px; font-weight: bold; border-radius: 3px; background: ${(item.status || '').toLowerCase() === 'ok' ? '#dcfce7' : '#fee2e2'}; color: ${(item.status || '').toLowerCase() === 'ok' ? '#15803d' : '#991b1b'};">
                      ${item.status || 'N/A'}
                    </span>
                  </div>
                  ${isTemp && temp !== null ? `
                    <div style="margin-top: 8px;">
                      <span style="font-size: 28px; font-weight: bold; color: ${tempTextColor};">${temp}°C</span>
                      <div style="width: 100%; background: #f3f4f6; border-radius: 10px; height: 8px; margin-top: 8px;">
                        <div style="height: 8px; border-radius: 10px; background: ${tempColor}; width: ${Math.min((temp / 80) * 100, 100)}%;"></div>
                      </div>
                    </div>
                  ` : `
                    <p style="font-size: 10px; color: #6b7280; margin: 8px 0 0 0;">${item.measurement || 'Normal'}</p>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 30px; text-align: center;">
            <p style="color: #6b7280; margin: 0;">No environment data available.</p>
          </div>
        `}
      </div>

      <div style="margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">🚨 System Alarms</h3>
            ${alarms && alarms.length > 0 ? `
              <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb;">
                <thead style="background: #f9fafb;">
                  <tr>
                    <th style="padding: 10px; text-align: left; font-size: 11px; color: #6b7280; border: 1px solid #e5e7eb;">TIME</th>
                    <th style="padding: 10px; text-align: left; font-size: 11px; color: #6b7280; border: 1px solid #e5e7eb;">CLASS</th>
                    <th style="padding: 10px; text-align: left; font-size: 11px; color: #6b7280; border: 1px solid #e5e7eb;">DESCRIPTION</th>
                  </tr>
                </thead>
                <tbody>
                  ${alarms.map((alarm: any) => `
                    <tr>
                      <td style="padding: 10px; font-size: 12px; border: 1px solid #e5e7eb;">${alarm.time}</td>
                      <td style="padding: 10px; border: 1px solid #e5e7eb;">
                        <span style="padding: 4px 8px; font-size: 11px; font-weight: bold; border-radius: 4px; background: ${(alarm.class || '').toLowerCase() === 'major' ? '#fee2e2' : '#fef3c7'}; color: ${(alarm.class || '').toLowerCase() === 'major' ? '#991b1b' : '#92400e'};">
                          ${alarm.class}
                        </span>
                      </td>
                      <td style="padding: 10px; font-size: 12px; border: 1px solid #e5e7eb;">${alarm.description}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 30px; text-align: center; min-height: 100px; display: flex; flex-direction: column; justify-content: center;">
                <div style="width: 48px; height: 48px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
                  <span style="font-size: 24px;">✓</span>
                </div>
                <p style="color: #15803d; font-weight: bold; font-size: 16px; margin: 0 0 5px 0;">System Healthy</p>
                <p style="color: #16a34a; margin: 0;">No active alarms found.</p>
              </div>
            `}
      </div>
      
      <div style="margin-top: 30px; margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">📋 System Logs</h3>
        <div style="display: grid; grid-template-columns: 3fr 2fr; gap: 15px;">
          <div style="background: #1f2937; border: 1px solid #374151; border-radius: 8px; padding: 15px; overflow: hidden;">
            <h4 style="font-size: 12px; font-weight: bold; margin: 0 0 10px 0; color: #9ca3af; font-family: monospace;">Terminal Output (Last 10 Lines)</h4>
            <pre style="margin: 0; font-family: monospace; font-size: 9px; color: #22c55e; white-space: pre-wrap; word-wrap: break-word; max-height: 200px; overflow: hidden; line-height: 1.4;">${data.logs && data.logs.trim() ? data.logs.split('\n').slice(-10).join('\n') : '# No system logs available\n# The device may not have recent log entries'}</pre>
          </div>
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px;">
            <h4 style="font-size: 11px; font-weight: bold; margin: 0 0 8px 0; color: #1f2937;">Log Info</h4>
            <div style="margin-bottom: 6px;">
              <div style="margin-bottom: 5px;">
                <div style="font-size: 8px; color: #6b7280; margin-bottom: 1px;">Captured</div>
                <div style="font-size: 9px; font-weight: 600; color: #1f2937; background: white; padding: 3px 5px; border-radius: 2px; border: 1px solid #e5e7eb;">${data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString()}</div>
              </div>
              <div style="margin-bottom: 5px;">
                <div style="font-size: 8px; color: #6b7280; margin-bottom: 1px;">Lines</div>
                <div style="font-size: 9px; font-weight: 600; color: #1f2937;">${data.logs ? data.logs.split('\n').length : 0}</div>
              </div>
              <div style="margin-bottom: 5px;">
                <div style="font-size: 8px; color: #6b7280; margin-bottom: 1px;">Size</div>
                <div style="font-size: 9px; font-weight: 600; color: #1f2937;">${data.logs ? (data.logs.length / 1024).toFixed(2) : 0} KB</div>
              </div>
            </div>
            <div style="border-top: 1px solid #e5e7eb; padding-top: 6px; margin-top: 6px;">
              <div style="font-size: 8px; font-weight: 600; padding: 4px 6px; background: #dcfce7; color: #15803d; border-radius: 2px; border: 1px solid #bbf7d0; text-align: center;">
                ✓ OK
              </div>
            </div>
          </div>
        </div>
      </div>
      
      ${photos && photos.length > 0 ? `
        <div style="margin-top: 300px; padding-top: 55px; page-break-before: always;">
          <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">📸 Dokumentasi</h3>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
            ${photos.map((photo: string, idx: number) => `
              <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #f9fafb;">
                <div style="position: relative; width: 100%; padding-top: 100%; background: #f3f4f6;">
                  <img src="${photo}" alt="Foto ${idx + 1}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block;" crossorigin="anonymous" />
                </div>
                <div style="padding: 8px; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280; text-align: center;">Foto ${idx + 1}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
};

export const exportReportToPDF = async (
  reportData: any,
  filename: string
): Promise<void> => {
  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.left = '-9999px';
  tempContainer.style.width = '210mm';
  tempContainer.style.backgroundColor = '#ffffff';
  document.body.appendChild(tempContainer);
  
  tempContainer.innerHTML = generateReportHTML(reportData);
  
  // Helper to convert image to base64
  const toBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } else {
          reject('Canvas context not available');
        }
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  // Process all images to ensure they are loaded and base64 encoded if needed
  const images = Array.from(tempContainer.querySelectorAll('img'));
  await Promise.all(images.map(async (img) => {
    try {
      // If it's a blob URL or external URL, try to convert to base64 to avoid CORS/loading issues in html2canvas
      if (img.src.startsWith('blob:') || img.src.startsWith('http')) {
        const base64 = await toBase64(img.src);
        img.src = base64;
      }
    } catch (e) {
      console.warn('Failed to convert image to base64, leaving as is:', e);
    }
    
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
      setTimeout(resolve, 3000);
    });
  }));
  
  // Extra buffer for rendering
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const canvas = await html2canvas(tempContainer, {
    scale: 2,
    useCORS: true,
    allowTaint: true, 
    logging: false,
    backgroundColor: '#ffffff'
  });
  
  document.body.removeChild(tempContainer);
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const imgWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;
  
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  
  pdf.save(filename);
};
