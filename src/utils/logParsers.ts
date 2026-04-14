// Helper to clean log content (remove ANSI codes, normalize newlines)
const cleanLog = (log: string) => {
  if (!log) return '';
  return log
    .replace(/\x1B\[\d+;?\d*m/g, '') // Remove ANSI color codes
    .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '') // Remove other ANSI codes
    .replace(/\r\n/g, '\n') // Normalize Windows newlines
    .replace(/\r/g, '\n') // Normalize Mac/Serial newlines
    .trim();
};

export const parseSystemInfo = (rawLogContent: string) => {
  const info = {
    hostname: 'N/A',
    model: 'N/A',
    serialNumber: 'N/A',
    version: 'N/A',
    uptime: 'N/A',
    ipDns: 'N/A',
    vlanIpAddress: 'N/A',
    firmwareVersion: 'N/A'
  };

  if (!rawLogContent) return info;

  const logContent = cleanLog(rawLogContent);

  // DEBUGGING: Cek di Browser Console (F12)
  console.log("🔍 PARSING LOG START (Length: " + logContent.length + ")");

  // 1. Parse Hostname
  const hostnameMatch = logContent.match(/hostname\s+([\w-]+)/i) || 
                        logContent.match(/set\s+system\s+host-name\s+([\w-]+)/i) ||
                        logContent.match(/Hostname:\s*([\w-]+)/i);
  if (hostnameMatch) info.hostname = hostnameMatch[1];

  // 2. Parse Model & Serial Number
  const modelMatch = logContent.match(/Model:\s+([\w.-]+)/i) || 
                     logContent.match(/Model\s+([\w.-]+)/i);
  if (modelMatch) info.model = modelMatch[1];

  // Try multiple patterns for Serial Number
  const serialMatch = logContent.match(/Serial\s+number\s*:\s*(\w+)/i) ||
                      logContent.match(/Serial\s+Number\s*:\s*(\w+)/i) ||
                      logContent.match(/set\s+chassis\s+serial-number\s+(\w+)/i) ||
                      logContent.match(/Chassis\s+(?!environment)(\w{10,})/i); // Exclude 'environment' keyword
  
  if (serialMatch) {
    info.serialNumber = serialMatch[1];
    console.log("   👉 Serial Number found:", serialMatch[1]);
  } else {
    console.log("   ❌ Serial Number NOT FOUND");
  }

  // 3. Parse Version
  const versionMatch = logContent.match(/Junos:\s+([\w.-]+)/i) ||
                       logContent.match(/JUNOS\s+Software\s+Release\s+\[([\w.-]+)\]/i) ||
                       logContent.match(/JUNOS\s+Base\s+OS\s+boot\s+\[([\w.-]+)\]/i) || // Common in SSH
                       logContent.match(/Junos\s+version\s+([\w.-]+)/i);
  if (versionMatch) info.version = versionMatch[1];

  // 4. Parse Firmware Version
  const ubootMatch = logContent.match(/U-Boot\s+([^\n]+)/i);
  const chassisFirmwareMatch = logContent.match(/FPC\s+0\s+.*?\s+([\d\.]+)/);

  if (ubootMatch) {
    info.firmwareVersion = `U-Boot ${ubootMatch[1].trim()}`;
  } else if (chassisFirmwareMatch) {
    info.firmwareVersion = chassisFirmwareMatch[1].trim();
  } else {
    info.firmwareVersion = info.version;
  }

  // 5. Parse DNS and NTP
  const dnsServers: string[] = [];
  const ntpServers: string[] = [];
  
  const dnsRegex = /set\s+system\s+name-server\s+(\d+\.\d+\.\d+\.\d+)/gi;
  let dnsMatch;
  while ((dnsMatch = dnsRegex.exec(logContent)) !== null) {
    dnsServers.push(dnsMatch[1]);
  }
  
  const ntpRegex = /set\s+system\s+ntp\s+server\s+(\d+\.\d+\.\d+\.\d+)/gi;
  let ntpMatch;
  while ((ntpMatch = ntpRegex.exec(logContent)) !== null) {
    ntpServers.push(ntpMatch[1]);
  }

  console.log("   👉 DNS Found:", dnsServers);
  console.log("   👉 NTP Found:", ntpServers);

  const dnsNtpList: string[] = [];
  if (dnsServers.length > 0) {
    dnsNtpList.push(`DNS: ${dnsServers.join(', ')}`);
  }
  if (ntpServers.length > 0) {
    dnsNtpList.push(`NTP: ${ntpServers.join(', ')}`);
  }
  
  info.ipDns = dnsNtpList.length > 0 ? dnsNtpList.join(' | ') : 'N/A';

  // 6. Parse IP Address (VLAN/IRB)
  const vlanIpMatch = logContent.match(/vlan\.(\d+)\s+\w+\s+\w+\s+inet\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i) ||
                      logContent.match(/set\s+interfaces\s+vlan\s+unit\s+\d+\s+family\s+inet\s+address\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i) ||
                      logContent.match(/set\s+interfaces\s+irb\s+unit\s+\d+\s+family\s+inet\s+address\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i);
  
  if (vlanIpMatch) {
    const ip = vlanIpMatch[2] || vlanIpMatch[1];
    if (ip && ip.includes('.')) {
        info.vlanIpAddress = ip;
    } else {
        info.vlanIpAddress = vlanIpMatch[0].match(/(\d+\.\d+\.\d+\.\d+)/)?.[1] || 'N/A';
    }
  }

  // 7. Parse Uptime
  const uptimeMatch = logContent.match(/System\s+booted:\s+([^\n]+)/i) ||
                      logContent.match(/Up\s+([^\n]+)/i); // Fallback for simple uptime
  if (uptimeMatch) info.uptime = uptimeMatch[1];

  console.log("✅ PARSING COMPLETE:", info);

  return info;
};

export const parseInterfaces = (rawLogContent: string) => {
  const interfaces: any[] = [];
  if (!rawLogContent) return interfaces;

  const logContent = cleanLog(rawLogContent);

  const interfaceRegex = /([a-z]+-\d+\/\d+\/\d+)\s+(up|down)\s+(up|down)/gi;
  let match;

  while ((match = interfaceRegex.exec(logContent)) !== null) {
    interfaces.push({
      name: match[1],
      adminStatus: match[2],
      operStatus: match[3],
      status: match[3] || 'down',
      description: 'N/A'
    });
  }

  return interfaces;
};

export const parseEnvironment = (rawLogContent: string) => {
  const environment: any[] = [];
  if (!rawLogContent) return environment;

  const logContent = cleanLog(rawLogContent);

  // 1. Parse Temperature
  // Format A: "FPC 0 Intake" 30 degrees C / 86 degrees F OK
  // Format B: "FPC 0 Intake" OK 30 degrees C / 86 degrees F
  const tempRegexA = /(FPC\s+\d+\s+.*?|Routing Engine)\s+(\d+)\s+degrees\s+C.*?(OK|Testing|Failed)/gi;
  const tempRegexB = /(FPC\s+\d+\s+.*?|Routing Engine)\s+(OK|Testing|Failed)\s+.*?(\d+)\s+degrees\s+C/gi;
  
  let match;
  while ((match = tempRegexA.exec(logContent)) !== null) {
    environment.push({
      item: match[1].trim(),
      measurement: `${match[2]}°C`,
      status: match[3]
    });
  }
  while ((match = tempRegexB.exec(logContent)) !== null) {
    environment.push({
      item: match[1].trim(),
      measurement: `${match[3]}°C`,
      status: match[2]
    });
  }

  // 2. Parse Fans
  // Format: "Fan 1" OK
  // Format: "Fan Tray 0" OK
  const fanRegex = /((?:FPC\s+\d+\s+)?Fan\s+(?:Tray\s+)?\d+|System\s+Fan).*?\s+(OK|Testing|Failed|Spinning\s+at\s+\w+)/gi;
  while ((match = fanRegex.exec(logContent)) !== null) {
    environment.push({
      item: match[1].trim(),
      measurement: 'Spinning',
      status: match[2].includes('Spinning') ? 'OK' : match[2]
    });
  }

  // 3. Parse Power Supply
  // Format: "FPC 0 Power Supply 0" OK
  // Format: "PEM 0" OK
  const psuRegex = /(Power\s+Supply\s+\d+|FPC\s+\d+\s+Power\s+Supply\s+\d+|PEM\s+\d+).*?\s+(OK|Testing|Failed)/gi;
  while ((match = psuRegex.exec(logContent)) !== null) {
    environment.push({
      item: match[1].trim(),
      measurement: 'On',
      status: match[2]
    });
  }

  // 4. Fallback: Routing Engine Temperature (if not found above)
  if (environment.length === 0) {
      const reTempMatch = logContent.match(/Temperature\s+(\d+)\s+degrees\s+C/i);
      if (reTempMatch) {
        environment.push({
          item: 'Routing Engine Temperature',
          measurement: `${reTempMatch[1]}°C`,
          status: parseInt(reTempMatch[1]) < 60 ? 'OK' : 'High'
        });
      }
      
      // Fallback: CPU Temperature
      const cpuTempMatch = logContent.match(/CPU\s+Temperature\s+(\d+)\s+degrees\s+C/i);
      if (cpuTempMatch) {
        environment.push({
          item: 'CPU Temperature',
          measurement: `${cpuTempMatch[1]}°C`,
          status: parseInt(cpuTempMatch[1]) < 60 ? 'OK' : 'High'
        });
      }
  }

  // 5. Fallback: Fan Tray (if not found above)
  // Check for "Fan Tray" if we haven't found any specific fans
  const hasFans = environment.some(e => e.item.toLowerCase().includes('fan'));
  if (!hasFans) {
      const fanMatch = logContent.match(/Fan\s+Tray\s+(OK|Testing|Failed)/i);
      if (fanMatch) {
          environment.push({
              item: 'Fan Tray',
              measurement: 'Present',
              status: fanMatch[1]
          });
      } else if (logContent.match(/Fan\s+Tray/i)) {
           // If just "Fan Tray" is present without clear status in the same line
           environment.push({
              item: 'Fan Tray',
              measurement: 'Present',
              status: 'OK'
          });
      }
  }

  // Deduplicate items
  const uniqueEnvironment = environment.filter((item, index, self) =>
    index === self.findIndex((t) => (
      t.item === item.item
    ))
  );

  // Filter out invalid items or noise
  const validEnvironment = uniqueEnvironment.filter(item => 
    item.item && 
    !item.item.toLowerCase().includes('measurement') && 
    !item.item.toLowerCase().includes('class') &&
    !item.item.toLowerCase().includes('item') && 
    !item.item.includes('degrees') &&
    item.measurement
  );

  console.log(`✅ parseEnvironment found ${validEnvironment.length} items`);
  return validEnvironment;
};

export const parseAlarms = (rawLogContent: string) => {
  const alarms: any[] = [];
  if (!rawLogContent) return alarms;

  const logContent = cleanLog(rawLogContent);

  const alarmRegex = /(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\s+\w+)\s+(Major|Minor)\s+(.+)/gi;
  let match;

  while ((match = alarmRegex.exec(logContent)) !== null) {
    alarms.push({
      time: match[1],
      severity: match[2],
      description: match[3]
    });
  }

  return alarms;
};

export const parseCpuUtilization = (rawLogContent: string): number => {
    if (!rawLogContent) return 0;
    
    const logContent = cleanLog(rawLogContent);

    const idleMatch = logContent.match(/Idle\s+(\d+)\s+percent/i);
    if (idleMatch) {
        return 100 - parseInt(idleMatch[1]);
    }

    return 0;
};

export const parseMemoryUtilization = (rawLogContent: string): number => {
  if (!rawLogContent) return 0;
  
  const logContent = cleanLog(rawLogContent);

  // Pattern: "Memory utilization          45 percent"
  const memMatch = logContent.match(/Memory\s+utilization\s+(\d+)\s+percent/i);
  if (memMatch) {
      return parseInt(memMatch[1]);
  }

  return 0; // Default if not found
};

export const parseStorageUtilization = (rawLogContent: string): number => {
  if (!rawLogContent) return 0;
  
  const logContent = cleanLog(rawLogContent);

  // Example output for 'show system storage':
  // Filesystem              Size       Used      Avail  Capacity   Mounted on
  // /dev/da0s2a             184M       114M        55M       68%  /
  
  // We want to find the capacity of root '/'
  // Simple regex to find line ending in / and capture percentage
  const rootStorageMatch = logContent.match(/(\d+)%\s+\/$/m);
  
  if (rootStorageMatch) {
      return parseInt(rootStorageMatch[1]);
  }
  
  // Alternative pattern if mounted elsewhere or multiple lines
  const anyStorageMatch = logContent.match(/(\d+)%\s+\/var\/log/);
  if (anyStorageMatch) {
      return parseInt(anyStorageMatch[1]);
  }

  return 0; // Default if not found
};
