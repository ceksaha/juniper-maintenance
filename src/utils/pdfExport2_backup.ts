import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generate HTML content for PDF export
 */
export const generateReportHTML = (data: any): string => {
  const { device, systemInfo, interfaces, environment, alarms, photos } = data;
  const interfacesUp = interfaces?.filter((i: any) => i.status === 'up').length || 0;
  const interfacesTotal = interfaces?.length || 0;
  const interfacesDown = interfacesTotal - interfacesUp;
  
  const majorAlarms = alarms ? alarms.filter((a: any) => a.class.toLowerCase() === 'major').length : 0;
  const minorAlarms = alarms ? alarms.filter((a: any) => a.class.toLowerCase() === 'minor').length : 0;
  const totalAlarms = alarms ? alarms.length : 0;
  
  const percentUp = interfacesTotal > 0 ? (interfacesUp / interfacesTotal) * 100 : 0;
  const percentDown = interfacesTotal > 0 ? (interfacesDown / interfacesTotal) * 100 : 0;
  
  return `
    <div style="padding: 20px; font-family: Arial, sans-serif;">
      <!-- Header -->
      <div style="margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 15px;">
        <h1 style="font-size: 24px; font-weight: bold; color: #1f2937; margin: 0 0 10px 0;">Laporan Site: ${device.location}</h1>
        <p style="color: #6b7280; margin: 0;">${device.name} - ${device.ipAddress}</p>
      </div>
      
      <!-- System Info -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
        <div style="background: #eff6ff; padding: 15px; border-radius: 8px; border: 1px solid #bfdbfe;">
          <p style="font-size: 12px; color: #2563eb; margin: 0 0 5px 0; font-weight: 600;">Hostname</p>
          <p style="font-size: 16px; font-weight: bold; color: #1e3a8a; margin: 0;">${systemInfo.hostname}</p>
        </div>
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; border: 1px solid #c7d2fe;">
          <p style="font-size: 12px; color: #4f46e5; margin: 0 0 5px 0; font-weight: 600;">Model</p>
          <p style="font-size: 16px; font-weight: bold; color: #3730a3; margin: 0;">${systemInfo.model}</p>
        </div>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <p style="font-size: 12px; color: #6b7280; margin: 0 0 5px 0; font-weight: 600;">Serial Number</p>
          <p style="font-size: 16px; font-weight: bold; color: #1f2937; margin: 0;">${systemInfo.serialNumber}</p>
        </div>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0;">
          <p style="font-size: 12px; color: #16a34a; margin: 0 0 5px 0; font-weight: 600;">Version</p>
          <p style="font-size: 16px; font-weight: bold; color: #15803d; margin: 0;">${systemInfo.version}</p>
        </div>
        <div style="background: #faf5ff; padding: 15px; border-radius: 8px; border: 1px solid #e9d5ff;">
          <p style="font-size: 12px; color: #9333ea; margin: 0 0 5px 0; font-weight: 600;">Uptime</p>
          <p style="font-size: 16px; font-weight: bold; color: #7e22ce; margin: 0;">${systemInfo.uptime}</p>
        </div>
        <div style="background: ${device.status === 'Connected' ? '#f0fdfa' : '#fef2f2'}; padding: 15px; border-radius: 8px; border: 1px solid ${device.status === 'Connected' ? '#99f6e4' : '#fecaca'};">
          <p style="font-size: 12px; color: ${device.status === 'Connected' ? '#0d9488' : '#dc2626'}; margin: 0 0 5px 0; font-weight: 600;">Status</p>
          <p style="font-size: 16px; font-weight: bold; color: ${device.status === 'Connected' ? '#115e59' : '#991b1b'}; margin: 0;">${device.status}</p>
        </div>
      </div>
      
      <!-- Alarms with Summary -->
      <div style="margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">🚨 System Alarms</h3>
        
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 15px;">
          <!-- Alarm Table -->
          <div>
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
                        <span style="padding: 4px 8px; font-size: 11px; font-weight: bold; border-radius: 4px; background: ${alarm.class.toLowerCase() === 'major' ? '#fee2e2' : '#fef3c7'}; color: ${alarm.class.toLowerCase() === 'major' ? '#991b1b' : '#92400e'};">
                          ${alarm.class}
                        </span>
                      </td>
                      <td style="padding: 10px; font-size: 12px; border: 1px solid #e5e7eb;">${alarm.description}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 30px; text-align: center; min-height: 150px; display: flex; flex-direction: column; justify-content: center;">
                <div style="width: 48px; height: 48px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
                  <span style="font-size: 24px;">✓</span>
                </div>
                <p style="color: #15803d; font-weight: bold; font-size: 16px; margin: 0 0 5px 0;">System Healthy</p>
                <p style="color: #16a34a; margin: 0;">No active alarms found.</p>
              </div>
            `}
          </div>
          
          <!-- Alarm Summary -->
          <div style="background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">
            <h4 style="font-weight: bold; color: #1f2937; margin: 0 0 15px 0; font-size: 14px;">📊 Ringkasan Alarm</h4>
            
            <div style="margin-bottom: 15px;">
              <div style="background: white; padding: 12px; border-radius: 6px; border: 1px solid #e5e7eb; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: #6b7280; font-size: 12px;">Total Active</span>
                  <span style="font-size: 20px; font-weight: bold; color: #1f2937;">${totalAlarms}</span>
                </div>
              </div>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div style="background: #fef2f2; padding: 12px; border-radius: 6px; border: 1px solid #fecaca; text-align: center;">
                  <span style="display: block; font-size: 10px; color: #991b1b; font-weight: 600; margin-bottom: 5px;">MAJOR</span>
                  <span style="font-size: 24px; font-weight: bold; color: #dc2626;">${majorAlarms}</span>
                </div>
                <div style="background: #fef3c7; padding: 12px; border-radius: 6px; border: 1px solid #fde68a; text-align: center;">
                  <span style="display: block; font-size: 10px; color: #92400e; font-weight: 600; margin-bottom: 5px;">MINOR</span>
                  <span style="font-size: 24px; font-weight: bold; color: #d97706;">${minorAlarms}</span>
                </div>
              </div>
            </div>
            
            <div style="padding: 10px; border-radius: 6px; text-align: center; font-weight: bold; font-size: 11px; background: ${totalAlarms > 0 ? '#fef2f2' : '#f0fdf4'}; color: ${totalAlarms > 0 ? '#991b1b' : '#15803d'}; border: 1px solid ${totalAlarms > 0 ? '#fecaca' : '#bbf7d0'};">
              ${totalAlarms > 0 ? '⚠️ ATTENTION REQUIRED' : '✅ SYSTEM NORMAL'}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Interface Status with Pie Chart -->
      <div style="margin-bottom: 20px; page-break-inside: avoid;">
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">🔌 Interface Status</h3>
        
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 15px;">
          <!-- Left: Interface Table -->
          <div>
            <p style="font-size: 12px; margin: 0 0 10px 0;">
              <span style="color: #16a34a; font-weight: 600;">Up: ${interfacesUp}</span> | 
              <span style="color: #dc2626; font-weight: 600;">Down: ${interfacesDown}</span> | 
              <span style="color: #6b7280; font-weight: 600;">Total: ${interfacesTotal}</span>
            </p>
            ${interfaces && interfaces.length > 0 ? `
              <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb; font-size: 11px;">
                <thead style="background: #f9fafb;">
                  <tr>
                    <th style="padding: 8px; text-align: left; color: #6b7280; border: 1px solid #e5e7eb;">INTERFACE</th>
                    <th style="padding: 8px; text-align: left; color: #6b7280; border: 1px solid #e5e7eb;">ADMIN</th>
                    <th style="padding: 8px; text-align: left; color: #6b7280; border: 1px solid #e5e7eb;">OPER</th>
                    <th style="padding: 8px; text-align: left; color: #6b7280; border: 1px solid #e5e7eb;">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  ${interfaces.slice(0, 8).map((iface: any) => `
                    <tr>
                      <td style="padding: 8px; font-weight: 600; border: 1px solid #e5e7eb;">${iface.name}</td>
                      <td style="padding: 8px; border: 1px solid #e5e7eb;">${iface.adminStatus}</td>
                      <td style="padding: 8px; border: 1px solid #e5e7eb;">${iface.operStatus}</td>
                      <td style="padding: 8px; border: 1px solid #e5e7eb;">
                        <span style="padding: 3px 6px; font-size: 10px; font-weight: bold; border-radius: 3px; background: ${iface.status === 'up' ? '#dcfce7' : '#fee2e2'}; color: ${iface.status === 'up' ? '#15803d' : '#991b1b'};">
                          ${iface.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  `).join('')}
                  ${interfaces.length > 8 ? `
                    <tr>
                      <td colspan="4" style="padding: 8px; text-align: center; color: #6b7280; font-style: italic; border: 1px solid #e5e7eb;">
                        ... dan ${interfaces.length - 8} interface lainnya
                      </td>
                    </tr>
                  ` : ''}
                </tbody>
              </table>
            ` : '<p style="color: #6b7280; font-style: italic;">No interface data available.</p>'}
          </div>
          
          <!-- Right: Pie Chart -->
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; text-align: center;">
            <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 15px 0; color: #1f2937;">Ringkasan Status</h4>
            
            <!-- CSS Pie Chart -->
            <div style="margin: 0 auto 15px; width: 140px; height: 140px; border-radius: 50%; background: conic-gradient(#22c55e 0% ${percentUp}%, #ef4444 ${percentUp}% 100%); position: relative; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <!-- Inner white circle for donut effect -->
              <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 90px; height: 90px; background: white; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <span style="font-size: 24px; font-weight: bold; color: #1f2937; display: block;">${Math.round(percentUp)}%</span>
                <span style="font-size: 10px; color: #6b7280; font-weight: 500;">UP</span>
              </div>
            </div>
            
            <!-- Summary boxes -->
            <div style="margin-top: 10px;">
              <div style="background: #dcfce7; border: 1px solid #bbf7d0; border-radius: 6px; padding: 8px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: #15803d; font-weight: 600;">Up</span>
                <span style="font-size: 14px; color: #15803d; font-weight: bold;">${interfacesUp}</span>
              </div>
              <div style="background: #fee2e2; border: 1px solid #fecaca; border-radius: 6px; padding: 8px; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: #991b1b; font-weight: 600;">Down</span>
                <span style="font-size: 14px; color: #991b1b; font-weight: bold;">${interfacesDown}</span>
              </div>
            <h4 style="font-size: 12px; font-weight: bold; margin: 0 0 10px 0; color: #9ca3af; font-family: monospace;">Terminal Output (Last 10 Lines)</h4>
            <pre style="margin: 0; font-family: monospace; font-size: 10px; color: #22c55e; white-space: pre-wrap; word-wrap: break-word; max-height: 200px; overflow: hidden;">${data.logs ? data.logs.split('\n').slice(-10).join('\n') : 'No logs available'}</pre>
          </div>
          
          <!-- Right: Log Resume -->
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px;">
            <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 15px 0; color: #1f2937;">Log Resume</h4>
            
            <div style="margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 11px; color: #6b7280;">Captured At</span>
                <span style="font-size: 11px; font-weight: 600; color: #1f2937; background: white; padding: 4px 8px; border-radius: 4px; border: 1px solid #e5e7eb;">${new Date(data.timestamp).toLocaleTimeString()}</span>
              </div>
              
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 11px; color: #6b7280;">Total Lines</span>
                <span style="font-size: 11px; font-weight: 600; color: #1f2937;">${data.logs ? data.logs.split('\n').length : 0} lines</span>
              </div>
              
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 11px; color: #6b7280;">Data Size</span>
                <span style="font-size: 11px; font-weight: 600; color: #1f2937;">${data.logs ? (data.logs.length / 1024).toFixed(2) : 0} KB</span>
              </div>
            </div>
            
            <div style="border-top: 1px solid #e5e7eb; padding-top: 12px; margin-top: 12px;">
              <span style="font-size: 10px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 8px;">Status</span>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <span style="font-size: 10px; font-weight: 600; padding: 4px 8px; background: #dcfce7; color: #15803d; border-radius: 4px; border: 1px solid #bbf7d0; display: inline-flex; align-items: center; gap: 4px;">
                  <span style="width: 6px; height: 6px; background: #22c55e; border-radius: 50%; display: inline-block;"></span>
                  Log Captured
                </span>
                <span style="font-size: 10px; font-weight: 600; padding: 4px 8px; background: #dbeafe; color: #1e40af; border-radius: 4px; border: 1px solid #bfdbfe; display: inline-flex; align-items: center; gap: 4px;">
                  <span style="width: 6px; height: 6px; background: #3b82f6; border-radius: 50%; display: inline-block;"></span>
                  Parsed
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Photos -->
      ${photos && photos.length > 0 ? `
        <div style="margin-top: 30px;">
          <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0;">📸 Dokumentasi / Foto</h3>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
            ${photos.map((photo: string, idx: number) => `
              <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #fff;">
                <img src="${photo}" alt="Dokumentasi ${idx + 1}" style="width: 100%; height: auto; display: block;" />
                <div style="padding: 8px; background: #f9fafb; border-top: 1px solid #e5e7eb;">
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

/**
 * Export report data to PDF
 */
export const exportReportToPDF = async (
  reportData: any,
  filename: string
): Promise<void> => {
  // Create a temporary container for rendering
  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.left = '-9999px';
  tempContainer.style.width = '210mm'; // A4 width
  tempContainer.style.backgroundColor = '#ffffff';
  document.body.appendChild(tempContainer);
  
  // Render the report content to the temporary container
  tempContainer.innerHTML = generateReportHTML(reportData);
  
  // Wait a bit for images to load
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Create canvas from the temporary container
  const canvas = await html2canvas(tempContainer, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  });
  
  // Remove temporary container
  document.body.removeChild(tempContainer);
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  
  // Add first page
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;
  
  // Add additional pages if content is longer than one page
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  
  // Save PDF
  pdf.save(filename);
};
