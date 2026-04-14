const forge = require('node-forge');
const fs = require('fs');
const path = require('path');

const certDir = path.join(__dirname, 'certificates');

if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir);
}

console.log('Generating Self-Signed Certificate using node-forge...');

// Generate Keypair
const keys = forge.pki.rsa.generateKeyPair(2048);

// Create Certificate
const cert = forge.pki.createCertificate();
cert.publicKey = keys.publicKey;
cert.serialNumber = '01';
cert.validity.notBefore = new Date();
cert.validity.notAfter = new Date();
cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);

const attrs = [{
  name: 'commonName',
  value: 'juniper-maintenance'
}, {
  name: 'countryName',
  value: 'ID'
}, {
  shortName: 'ST',
  value: 'Jakarta'
}, {
  name: 'organizationName',
  value: 'Juniper Maintenance'
}];

cert.setSubject(attrs);
cert.setIssuer(attrs);

// Add extensions
cert.setExtensions([{
  name: 'basicConstraints',
  cA: true
}, {
  name: 'keyUsage',
  keyCertSign: true,
  digitalSignature: true,
  nonRepudiation: true,
  keyEncipherment: true,
  dataEncipherment: true
}, {
  name: 'extKeyUsage',
  serverAuth: true,
  clientAuth: true,
  codeSigning: true,
  emailProtection: true,
  timeStamping: true
}, {
  name: 'subjectAltName',
  altNames: [{
    type: 2, // DNS
    value: 'localhost'
  }, {
    type: 7, // IP
    ip: '127.0.0.1'
  }, {
    type: 7, // IP
    ip: '192.168.7.200' // Ganti sesuai IP server
  }]
}]);

// Sign certificate
cert.sign(keys.privateKey, forge.md.sha256.create());

// Export to PEM
const pem = {
  privateKey: forge.pki.privateKeyToPem(keys.privateKey),
  certificate: forge.pki.certificateToPem(cert)
};

fs.writeFileSync(path.join(certDir, 'key.pem'), pem.privateKey);
fs.writeFileSync(path.join(certDir, 'cert.pem'), pem.certificate);

console.log('✅ Certificate generated successfully!');
console.log(`📂 Location: ${certDir}`);
console.log('🔑 key.pem');
console.log('📜 cert.pem');
