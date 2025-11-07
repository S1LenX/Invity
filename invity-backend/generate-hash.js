import bcrypt from 'bcryptjs';

const plainPassword = 'Staff@2024';
const saltRounds = 10;

bcrypt.hash(plainPassword, saltRounds, (err, hash) => {
  if (err) throw err;
  console.log('New hash:', hash);
});
