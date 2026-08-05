const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      role: 'ADMIN',
      points: 0,
    },
  })

  const creator1 = await prisma.user.upsert({
    where: { username: 'creator_alice' },
    update: {},
    create: {
      username: 'creator_alice',
      role: 'CREATOR',
      points: 10,
    },
  })
  
  const creator2 = await prisma.user.upsert({
    where: { username: 'creator_bob' },
    update: {},
    create: {
      username: 'creator_bob',
      role: 'CREATOR',
      points: 0,
    },
  })

  console.log({ admin, creator1, creator2 })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
