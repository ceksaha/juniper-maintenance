module.exports = {
  apps: [
    {
      name: 'juniper-app',
      script: 'server-https.js', // Menjalankan server HTTPS custom kita
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    },
    {
      name: 'ngrok-tunnel',
      script: 'ngrok',
      args: 'http https://localhost:3000 --log=stdout', // Tunnel ke HTTPS localhost
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M'
    }
  ]
};
