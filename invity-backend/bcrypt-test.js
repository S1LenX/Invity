import bcrypt from 'bcryptjs';

const hash = '$2b$10$ppwMIGvu2KKBY45d.AdWE.8QxsPwP9LF2g7.rSd6fwLMNwyW21X..';
const result = await bcrypt.compare('Staff@2024', hash);
console.log('Password match:', result);
