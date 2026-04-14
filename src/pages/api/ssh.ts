import { NextApiRequest, NextApiResponse } from 'next';
import { Client } from 'ssh2';
import { prisma } from '../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Metode tidak diizinkan' });
  }

  // Only engineer can execute SSH commands
  if (req.user?.role !== 'engineer') {
    return res.status(403).json({ message: 'Hanya Engineer yang dapat melakukan aksi ini' });
  }

  const { deviceId, command } = req.body;

  if (!deviceId || !command) {
      return res.status(400).json({ message: 'DeviceId atau command tidak ada' });
  }

  try {
    const where: any = { id: Number(deviceId) };
    if (req.user?.role === 'engineer') {
        where.userId = req.user.userId;
    }
    const device = await prisma.device.findFirst({ where });
    
    if (!device) {
      return res.status(404).json({ message: 'Perangkat tidak ditemukan' });
    }

    // Handle Serial connection
    if (device.connectionType === 'Serial') {
      try {
        console.log(`Attempting to connect to Serial port: ${device.port}`);
        const { SerialPort } = require('serialport');
        
        // First, check if the port exists
        const availablePorts = await SerialPort.list();
        console.log('Available ports:', availablePorts.map((p: any) => p.path).join(', '));
        
        const portExists = availablePorts.some((p: any) => p.path === device.port);
        
        if (!portExists) {
          const portList = availablePorts.map((p: any) => p.path).join(', ');
          const errorMsg = `Port ${device.port} tidak ditemukan.\n\nPort yang tersedia: ${portList || 'Tidak ada'}\n\nPastikan:\n- Perangkat terhubung ke komputer\n- Driver serial port terinstall\n- Port yang benar dipilih`;
          
          await prisma.device.update({
            where: { id: device.id },
            data: { status: 'Disconnected' }
          });
          
          return res.status(404).json({ error: errorMsg });
        }
        
        console.log(`Port ${device.port} found, attempting to open...`);
        
        const port = new SerialPort({
          path: device.port,
          baudRate: 9600,
          dataBits: 8,
          parity: 'none',
          stopBits: 1,
          autoOpen: false,
          highWaterMark: 256 * 1024 // 256KB buffer
        });

        port.on('error', (err: any) => {
          console.error('Serial Port Error:', err);
          if (err.message && err.message.includes('Overrun')) {
             console.warn('Buffer Overrun detected, ignoring but data might be lost.');
          } else {
             // Only reject if it's a critical error that stops us
             // reject(err); 
          }
        });

        let output = '';
        let isExecuting = false;

        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            console.log('Serial connection timeout');
            if (port.isOpen) port.close();
            reject(new Error('Timeout: Tidak ada respons dari perangkat'));
          }, 90000); // Increased timeout to 90s

          // Commands to execute
          let commandsToRun = Array.isArray(command) ? [...command] : [command];
          // Ensure we enter CLI mode if in shell
          commandsToRun.unshift('cli'); 
          // Add screen-length 0 at start
          commandsToRun.unshift('set cli screen-length 0');

          const executeNextCommand = async () => {
             if (commandsToRun.length === 0) {
                // All done
                setTimeout(async () => {
                    clearTimeout(timeout);
                    console.log(`Closing serial port. Output length: ${output.length}`);
                    if (port.isOpen) port.close();

                    // Save and respond (same as before)
                    await prisma.log.create({
                        data: {
                            deviceId: device.id,
                            content: output || 'No output received',
                            command: Array.isArray(command) ? 'Multiple Commands' : command
                        }
                    });

                    await prisma.device.update({
                        where: { id: device.id },
                        data: { status: output.length > 100 ? 'Connected' : 'Disconnected' }
                    });

                    res.status(200).json({ 
                        output: output,
                        message: 'Log berhasil diambil' 
                    });
                    resolve(null);
                }, 5000); // Wait for last command output
                return;
             }

             const cmd = commandsToRun.shift();
             console.log(`Sending command: ${cmd}`);
             
             // Write command + newline
             port.write(cmd + '\r\n');
             
             // Dynamic delay based on command type
             let delay = 2000;
             if (cmd?.includes('show configuration') || cmd?.includes('show log')) delay = 8000;
             if (cmd?.includes('show chassis hardware')) delay = 4000;

             setTimeout(executeNextCommand, delay);
          };

          port.on('data', (data: Buffer) => {
            const text = data.toString();
            // console.log('Recv:', text); // Too noisy
            output += text;

            // Simple Login Logic
            if (!isExecuting) {
                if (text.toLowerCase().includes('login:')) {
                    console.log('Login prompt. Sending username...');
                    port.write(device.username + '\r\n');
                } else if (text.toLowerCase().includes('password:')) {
                    console.log('Password prompt. Sending password...');
                    port.write((device.password || '') + '\r\n');
                } else if (text.includes('>') || text.includes('#') || text.includes('%')) {
                    console.log('Prompt detected. Starting execution...');
                    isExecuting = true;
                    executeNextCommand();
                }
            }
          });

          port.on('error', async (err: Error) => {
            clearTimeout(timeout);
            console.error('Serial port error:', err);
            if (port.isOpen) port.close();
            reject(err);
          });

          port.open(async (err: Error | null) => {
            if (err) {
              clearTimeout(timeout);
              console.error('Failed to open serial port:', err);
              res.status(500).json({ error: `Gagal membuka port ${device.port}: ${err.message}` });
              reject(err);
              return;
            }

            console.log(`Serial port ${device.port} opened. Waking up...`);
            await new Promise(r => setTimeout(r, 1000));
            port.write('\r\n'); // Wake up
          });
        });

      } catch (err: any) {
        console.error('Serial Error:', err);
        return res.status(500).json({ 
          error: 'Error Serial: ' + err.message,
          hint: 'Pastikan library serialport terinstall: npm install serialport'
        });
      }
      
      // Serial connection completed successfully, exit here
      return;
    }

    // Handle SSH connection (existing code)
    const conn = new Client();
    
    const executeCommand = (cmd: string): Promise<string> => {
      return new Promise((resolve, reject) => {
        conn.exec(cmd, (err, stream) => {
          if (err) return reject(err);
          let cmdOutput = `\n--- COMMAND: ${cmd} ---\n`;
          stream.on('close', () => {
            resolve(cmdOutput);
          }).on('data', (data: any) => {
            cmdOutput += data.toString();
          }).stderr.on('data', (data: any) => {
            cmdOutput += data.toString();
          });
        });
      });
    };

    conn.on('ready', async () => {
      try {
        let finalOutput = '';
        
        if (Array.isArray(command)) {
          for (const cmd of command) {
            finalOutput += await executeCommand(cmd);
          }
        } else {
          finalOutput = await executeCommand(command);
        }

        conn.end();

        // Save log to DB
        await prisma.log.create({
          data: {
            deviceId: device.id,
            content: finalOutput,
            command: Array.isArray(command) ? 'Multiple Commands' : command
          }
        });

        // Update Device Status to Connected
        await prisma.device.update({
          where: { id: device.id },
          data: { status: 'Connected' }
        });

        res.status(200).json({ output: finalOutput });

      } catch (err: any) {
        conn.end();
        res.status(500).json({ error: err.message });
      }
    }).on('error', async (err) => {
       console.error('SSH Connection Error:', err);
       // Update Device Status to Disconnected on connection error
       await prisma.device.update({
          where: { id: device.id },
          data: { status: 'Disconnected' }
       });
       res.status(500).json({ error: 'Koneksi SSH Gagal: ' + err.message });
    }).connect({
      host: device.ipAddress,
      port: parseInt(device.port) || 22, // Convert string port to number
      username: device.username,
      password: device.password || undefined,
      readyTimeout: 20000,
      algorithms: {
        serverHostKey: ['ssh-rsa', 'ssh-dss'] // Add support for older Juniper keys if needed
      }
    });

  } catch (error: any) {
      console.error('Handler Error:', error);
      res.status(500).json({ message: error.message });
  }
}

export default verifyToken(handler);
