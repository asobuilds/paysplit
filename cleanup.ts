import { prisma } from './src/lib/prisma';
async function cleanup() {
  await prisma.user.deleteMany({ where: { email: 'agenesunday143@gmail.com' } });
  console.log('User deleted');
}
cleanup();
