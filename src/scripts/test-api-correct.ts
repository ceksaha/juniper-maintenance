
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'juniper-maintenance-secure-secret-key-2025-change-me';

async function main() {
  // Generate token
  const token = jwt.sign(
    { userId: 1, username: 'engineer', role: 'engineer' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  console.log('Generated Token:', token);

  try {
    const response = await fetch('http://localhost:3000/api/devices', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('Response Status:', response.status);
    const data = await response.json();
    console.log('Response Data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error fetching API:', error);
  }
}

main();
