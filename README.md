# 🔧 Juniper Maintenance App

A comprehensive Network Device Management System for managing Juniper network devices, scheduling maintenance, and generating professional reports.

## ✨ Features

### 👨‍💼 Administrator Dashboard
- **Device Summary** - Visual charts and statistics
- **Maintenance Management** - Schedule and track maintenance targets
- **User Management** - Manage engineer and administrator accounts
- **Reports Viewer** - Access all saved site reports
- **Progress Tracking** - Monitor maintenance progress across 74 locations

### 👨‍🔧 Engineer Dashboard
- **Device Management** - Add, edit, and delete network devices
- **SSH & Serial Support** - Connect via SSH or Serial port
- **Command Templates** - Pre-configured commands for common tasks
- **Site Reports** - Generate professional PDF reports with:
  - System information
  - Alarm status
  - Interface details
  - Environment monitoring
  - Photo attachments
- **Profile Management** - Update photo and password

### 🔐 Security Features
- JWT-based authentication
- Role-based access control
- Secure password hashing (bcrypt)
- Security headers configured
- File upload validation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MySQL 8.0+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd juniper-maintenance
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Setup database**
   ```bash
   # Create database
   mysql -u root -p -e "CREATE DATABASE juniper_maintenance;"
   
   # Run setup script (optional - creates secure user)
   mysql -u root -p < setup_production_db.sql
   
   # Generate Prisma client
   npx prisma generate --schema=src/prisma/schema.prisma
   
   # Push schema to database
   npx prisma db push --schema=src/prisma/schema.prisma
   ```

5. **Seed initial data (optional)**
   ```bash
   node seed_commands.js
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

7. **Access the application**
   Open [http://localhost:3000](http://localhost:3000)

### Default Login Credentials

Create your first admin user through the setup page at `/setup` or use these demo credentials if seeded:

- **Administrator**
  - Email: `admin@juniper.com`
  - Password: `admin123`

- **Engineer**
  - Email: `engineer@juniper.com`
  - Password: `engineer123`

## 📦 Tech Stack

- **Frontend**: Next.js 12, React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **PDF Generation**: jsPDF, html2canvas
- **Device Connection**: SSH2, SerialPort
- **UI Components**: React Toastify, Recharts

## 🏗️ Project Structure

```
juniper-maintenance/
├── src/
│   ├── components/          # React components
│   │   ├── CommandManager.tsx
│   │   ├── DeviceForm.tsx
│   │   ├── DeviceList.tsx
│   │   ├── MaintenanceScheduler.tsx
│   │   ├── SiteReportVisualization/
│   │   └── UserManagement.tsx
│   ├── pages/
│   │   ├── api/            # API routes
│   │   ├── dashboard/      # Dashboard pages
│   │   ├── index.tsx       # Landing page
│   │   └── login.tsx       # Login page
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── utils/              # Utility functions
├── public/
│   ├── uploads/            # User uploads
│   └── reports/            # Generated reports
├── .env.example            # Environment template
├── DEPLOYMENT_GUIDE.md     # Deployment instructions
└── PRODUCTION_CHECKLIST.md # Pre-deployment checklist
```

## 🔧 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

### Database Commands

```bash
# Generate Prisma Client
npx prisma generate --schema=src/prisma/schema.prisma

# Push schema changes
npx prisma db push --schema=src/prisma/schema.prisma

# Open Prisma Studio
npx prisma studio --schema=src/prisma/schema.prisma
```

## 📚 Documentation

- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production deployment instructions
- [Production Checklist](PRODUCTION_CHECKLIST.md) - Pre-deployment checklist
- [Setup Roles](SETUP_ROLES.md) - User roles and permissions

## 🚀 Production Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed deployment instructions including:
- VPS/Dedicated Server setup
- Docker deployment
- Cloud platform deployment
- Security configuration
- Backup strategies

## 🔒 Security

- All passwords are hashed using bcrypt
- JWT tokens for authentication
- Security headers configured
- Input validation on all forms
- File upload restrictions
- SQL injection protection via Prisma

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- Prisma schema is in `src/prisma/` instead of standard `prisma/` location
- Serial port connection requires proper COM port configuration on Windows

## 📞 Support

For issues and questions:
1. Check the [Deployment Guide](DEPLOYMENT_GUIDE.md)
2. Review application logs
3. Check database connectivity
4. Verify environment variables

---

**Version:** 1.0.0  
**Last Updated:** 2025-11-28