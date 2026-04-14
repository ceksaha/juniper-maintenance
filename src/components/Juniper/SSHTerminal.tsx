import React, { useState, useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { toast } from 'react-toastify';

interface SSHTerminalProps {
  host: string;
  port: number;
  username: string;
  password?: string; // Optional password
}

const SSHTerminal: React.FC<SSHTerminalProps> = ({ host, port, username, password }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const terminal = useRef<Terminal | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('Menghubungkan...');
  const [sshError, setSshError] = useState<string | null>(null);

  useEffect(() => {
    if (terminalRef.current) {
      // Initialize xterm.js
      terminal.current = new Terminal();
      const fitAddon = new FitAddon();
      terminal.current.loadAddon(fitAddon);
      terminal.current.open(terminalRef.current);
      fitAddon.fit();

      // Function to handle SSH connection
      const connectSSH = async (command: string) => {
        try {
          setConnectionStatus('Menghubungkan...');
          const token = localStorage.getItem('token'); // Ambil token dari local storage
          const response = await fetch('/api/ssh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`, // Kirim token di header Authorization
            },
            body: JSON.stringify({ host, port, username, password, command }),
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const data = await response.json();
          setConnectionStatus('Terhubung');
          terminal.current?.write(data.output);
          toast.success('Perintah berhasil dijalankan!'); // Tampilkan notifikasi sukses
        } catch (error: any) {
          console.error('SSH Connection Error:', error);
          setConnectionStatus('Kesalahan Koneksi');
          setSshError(error.message || 'Kesalahan SSH tidak diketahui');
          terminal.current?.write('Kesalahan Koneksi SSH: ' + String(error) + '\r\n');
          toast.error('Perintah gagal: ' + error.message); // Tampilkan notifikasi error
        }
      };

      // Simulate terminal interaction (replace with actual SSH interaction)
      terminal.current?.onData(data => {
        terminal.current?.write(data);
        connectSSH(data);
      });

      // Fit terminal on window resize
      const resizeObserver = new ResizeObserver(() => {
        fitAddon.fit();
      });

      resizeObserver.observe(terminalRef.current);

      // Clean up on component unmount
      return () => {
        terminal.current?.dispose();
        resizeObserver.disconnect();
      };
    }
  }, [host, port, username, password]);

  return (
    <div>
      <p>Status: {connectionStatus}</p>
      {sshError && (
        <div style={{ color: 'red' }}>
          Error: {sshError}
        </div>
      )}
      <div ref={terminalRef} />
    </div>
  );
};

export default SSHTerminal;