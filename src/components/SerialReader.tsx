import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';

interface SerialReaderProps {
  deviceId: number;
  deviceName: string;
  commands?: string[];
  onDataReceived?: (data: string) => void;
  onComplete?: () => void;
}

/**
 * SerialReader Component
 * 
 * Handles Web Serial API connection and communication.
 * Features:
 * - Connect/Disconnect
 * - Interactive Terminal UI
 * - Manual Command Input (for login)
 * - Automated Command Execution
 * - HTTPS connection (production)
 */
const SerialReader: React.FC<SerialReaderProps> = ({
  deviceId,
  deviceName,
  commands = [
    'set cli screen-length 0',
    'show version',
    'show chassis hardware',
    'show chassis firmware',
    'show system uptime',
    'show chassis routing-engine',
    'show configuration | display set',
    'show interfaces vlan',
    'show chassis alarms',
    'show interfaces terse',
    'show chassis environment',
    'show log messages | last 50'
  ],
  onDataReceived,
  onComplete
}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState('');
  const [output, setOutput] = useState('');
  const [manualCommand, setManualCommand] = useState('');
  
  const portRef = useRef<any>(null);
  const readerRef = useRef<ReadableStreamDefaultReader | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef(''); // Ref to hold real-time output

  // Auto-scroll to bottom of terminal
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [output]);

  /**
   * Check if Web Serial API is supported
   */
  const isSerialSupported = () => {
    if (!('serial' in navigator)) {
      toast.error('Browser Anda tidak support Web Serial API. Gunakan Chrome atau Edge versi terbaru.');
      return false;
    }
    return true;
  };

  /**
   * Connect to serial port
   */
  const connectSerial = async () => {
    if (!isSerialSupported()) return;

    try {
      setProgress('Meminta akses serial port...');
      
      // Request user to select serial port
      const port = await (navigator as any).serial.requestPort();
      
      setProgress('Membuka koneksi serial...');
      
      // Open the port with standard settings for Juniper devices
      await port.open({
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
        flowControl: 'none'
      });

      portRef.current = port;
      setIsConnected(true);
      setProgress('Koneksi serial berhasil! Silakan login manual jika perlu.');
      toast.success(`Terhubung ke ${deviceName} via serial port`);

      // Start reading loop immediately to show output
      readLoop(port);

      // Send wake up signals
      wakeUpDevice();

    } catch (error: any) {
      console.error('Serial connection error:', error);
      
      if (error.name === 'NotFoundError') {
        toast.error('Tidak ada port serial yang dipilih');
      } else if (error.name === 'SecurityError') {
        toast.error('Akses serial port ditolak. Pastikan menggunakan HTTPS.');
      } else {
        toast.error(`Gagal koneksi serial: ${error.message}`);
      }
      
      setProgress('');
    }
  };

  /**
   * Wake up device by sending Enters
   */
  const wakeUpDevice = async () => {
    try {
      for (let i = 0; i < 3; i++) {
        await writeCommand('');
        await sleep(500);
      }
    } catch (e) {
      console.error('Wake up error:', e);
    }
  };

  /**
   * Continuous reading loop
   */
  const readLoop = async (port: any) => {
    while (port.readable && portRef.current) {
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            break;
          }
          if (value) {
            // Update both Ref (for logic) and State (for UI)
            outputRef.current += value;
            setOutput(prev => prev + value);
          }
        }
      } catch (error) {
        console.error('Read error:', error);
      } finally {
        reader.releaseLock();
        readerRef.current = null;
      }
    }
  };

  /**
   * Disconnect from serial port
   */
  const disconnectSerial = async () => {
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current = null;
      }

      if (writerRef.current) {
        await writerRef.current.close();
        writerRef.current = null;
      }

      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }

      setIsConnected(false);
      setProgress('');
      toast.info('Koneksi serial ditutup');

    } catch (error: any) {
      console.error('Disconnect error:', error);
      toast.error(`Error saat disconnect: ${error.message}`);
    }
  };

  /**
   * Write command to serial port
   */
  const writeCommand = async (command: string): Promise<void> => {
    if (!portRef.current || !portRef.current.writable) {
      throw new Error('Port tidak tersedia untuk menulis');
    }

    const writer = portRef.current.writable.getWriter();
    writerRef.current = writer;

    try {
      // Add Carriage Return + Line Feed
      const data = new TextEncoder().encode(command + '\r\n');
      await writer.write(data);
    } finally {
      writer.releaseLock();
      writerRef.current = null;
    }
  };

  /**
   * Helper: sleep function
   */
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  /**
   * Execute automated commands
   */
  const executeCommands = async () => {
    if (!portRef.current) {
      toast.error('Tidak terhubung ke serial port');
      return;
    }

    setIsReading(true);
    
    try {
      setProgress('Memulai pengambilan log otomatis...');
      
      // Execute each command
      for (let i = 0; i < commands.length; i++) {
        const cmd = commands[i];
        setProgress(`Menjalankan command ${i + 1}/${commands.length}: ${cmd}`);
        
        await writeCommand(cmd);
        
        // Wait for command to finish (adjust based on command heaviness)
        if (cmd.includes('show log')) {
            await sleep(5000);
        } else if (cmd.includes('show configuration')) {
            await sleep(8000); // Config can be long, give it more time
        } else {
            await sleep(2000);
        }
      }

      setProgress('Semua command selesai. Menyimpan ke server...');
      
      // Wait a bit for final output
      await sleep(2000);
      
      // Save output from REF, not STATE
      await saveToServer(outputRef.current);
      
      setProgress('Data berhasil disimpan!');
      toast.success('Log berhasil diambil dan disimpan ke server');

      if (onDataReceived) {
        onDataReceived(outputRef.current);
      }

      if (onComplete) {
        onComplete();
      }

    } catch (error: any) {
      console.error('Execute commands error:', error);
      toast.error(`Error: ${error.message}`);
      setProgress(`Error: ${error.message}`);
    } finally {
      setIsReading(false);
    }
  };

  /**
   * Save logs to server via API
   */
  const saveToServer = async (content: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Token tidak ditemukan');

      const response = await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          deviceId: deviceId,
          content: content || 'No output received from device',
          command: 'Web Serial API - Multiple Commands',
          source: 'web-serial-api'
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Gagal menyimpan ke server');
      }

      const result = await response.json();
      console.log('Saved to server:', result);

      // Update device status
      await fetch(`/api/devices/${deviceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'Connected'
        })
      });

    } catch (error: any) {
      console.error('Save to server error:', error);
      throw new Error(`Gagal menyimpan ke server: ${error.message}`);
    }
  };

  const handleManualCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCommand) return;
    
    await writeCommand(manualCommand);
    setManualCommand('');
  };

  const onClose = () => {
    disconnectSerial();
    if (onComplete) onComplete();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🔌</span> 
            Serial Port Reader - {deviceName}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col gap-4">
          {/* Connection Status & Controls */}
          <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="font-medium">{isConnected ? 'Connected' : 'Disconnected'}</span>
              {isConnected && <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">9600 8N1</span>}
            </div>
            
            <div className="flex gap-2">
              {!isConnected ? (
                <button
                  onClick={connectSerial}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2 transition-colors"
                >
                  <span>🔗</span> Connect Serial Port
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={executeCommands}
                    disabled={isReading}
                    className={`px-4 py-2 rounded flex items-center gap-2 text-white transition-colors ${
                      isReading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {isReading ? (
                      <>
                        <span className="animate-spin">⏳</span> Reading...
                      </>
                    ) : (
                      <>
                        <span>📥</span> Mulai Ambil Log
                      </>
                    )}
                  </button>
                  <button
                    onClick={disconnectSerial}
                    className="bg-red-100 text-red-600 px-4 py-2 rounded hover:bg-red-200 border border-red-200"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          {progress && (
            <div className="bg-blue-50 text-blue-800 px-4 py-3 rounded border border-blue-200 flex items-center gap-2">
              <span className="animate-pulse">▶</span>
              {progress}
            </div>
          )}

          {/* Terminal Output */}
          <div className="bg-black text-green-400 font-mono text-sm p-4 rounded overflow-auto shadow-inner border border-gray-700 h-[300px] flex flex-col">
            <div className="flex justify-between items-center mb-2 border-b border-gray-800 pb-1 sticky top-0 bg-black opacity-90">
              <span className="text-gray-500 text-xs uppercase tracking-wider">Terminal Output</span>
              <button 
                onClick={() => setOutput('')} 
                className="text-xs text-gray-500 hover:text-white px-2 py-1 rounded hover:bg-gray-800"
              >
                Clear
              </button>
            </div>
            <pre className="whitespace-pre-wrap break-all flex-1 font-mono leading-relaxed">
              {output || <span className="text-gray-600 italic">Waiting for data...</span>}
            </pre>
            <div ref={messagesEndRef} />
          </div>

          {/* Manual Input */}
          {isConnected && (
            <form onSubmit={handleManualCommand} className="flex gap-2">
              <input
                type="text"
                value={manualCommand}
                onChange={(e) => setManualCommand(e.target.value)}
                placeholder="Ketik command manual di sini (misal: login, password, show version)..."
                className="flex-1 border rounded px-3 py-2 font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                autoFocus
              />
              <button 
                type="submit" 
                className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 font-mono text-sm"
              >
                Send ↵
              </button>
            </form>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-500 flex justify-between items-center border-t pt-4">
          <div className="flex gap-4">
            <span>ℹ️ <strong>Cara Pakai:</strong></span>
            <span>1. Connect</span>
            <span>2. Login Manual (ketik user/pass di bawah)</span>
            <span>3. Klik "Mulai Ambil Log"</span>
          </div>
          <span>Web Serial API (Chrome/Edge Only)</span>
        </div>
      </div>
    </div>
  );
};

export default SerialReader;
