
const testData = `Class Item                           Status     Measurement
Power FPC 0 Power Supply 0           OK        
Temp  FPC 0 CPU Sensor               OK         42 degrees C / 107 degrees F
      FPC 0 PSU Sensor               OK         36 degrees C / 96 degrees F
Fans  FPC 0 Fan Tray 0 Fan 0         OK         Spinning at normal speed
      FPC 0 Fan Tray 1 Fan 0         OK         Spinning at normal speed`;

const lines = testData.split('\n');
const environment = [];

lines.forEach((line) => {
  // Skip headers
  if (line.includes('Class') || line.includes('Item') || line.includes('Status') || 
      line.includes('Measurement') || line.trim().startsWith('---') || line.trim() === '') {
    return;
  }

  console.log('Processing:', line);

  // Match lines with temperature (contains "degrees C")
  const tempMatch = line.match(/^(Temp|Power|Fans)\s+(.+?)\s+(OK|Testing|Failed|Check)\s+(\d+)\s+degrees\s+C/i);
  if (tempMatch) {
    console.log('  -> TEMP MATCH:', tempMatch[2].trim(), tempMatch[3], tempMatch[4]);
    environment.push({
      component: tempMatch[2].trim(),
      status: tempMatch[3],
      temperature: parseInt(tempMatch[4])
    });
    return;
  }

  // Match continuation lines (start with spaces, have component name)
  const contMatch = line.match(/^\s+(.+?)\s+(OK|Testing|Failed|Check)\s+(\d+)\s+degrees\s+C/i);
  if (contMatch) {
    console.log('  -> CONTINUATION TEMP:', contMatch[1].trim(), contMatch[2], contMatch[3]);
    environment.push({
      component: contMatch[1].trim(),
      status: contMatch[2],
      temperature: parseInt(contMatch[3])
    });
    return;
  }

  // Match lines with status but no temperature
  const statusMatch = line.match(/^(Temp|Power|Fans)\s+(.+?)\s+(OK|Testing|Failed|Check)\s+(.*)$/i);
  if (statusMatch) {
    const component = statusMatch[2].trim();
    const status = statusMatch[3];
    const measurement = statusMatch[4].trim();
    console.log('  -> STATUS MATCH:', component, status, measurement);
    
    if (component && component.length > 0) {
      environment.push({
        component: component,
        status: status + (measurement && !measurement.includes('degrees') ? ` (${measurement})` : '')
      });
    }
    return;
  }

  // Match continuation lines without temperature
  const contStatusMatch = line.match(/^\s+(.+?)\s+(OK|Testing|Failed|Check)\s+(.*)$/i);
  if (contStatusMatch) {
    const component = contStatusMatch[1].trim();
    const status = contStatusMatch[2];
    const measurement = contStatusMatch[3].trim();
    console.log('  -> CONTINUATION STATUS:', component, status, measurement);
    
    if (component && component.length > 0) {
      environment.push({
        component: component,
        status: status + (measurement && !measurement.includes('degrees') ? ` (${measurement})` : '')
      });
    }
  }
});

console.log('\n=== RESULTS ===');
environment.forEach(e => {
  console.log(`${e.component}: ${e.status}${e.temperature ? ' - ' + e.temperature + '°C' : ''}`);
});
