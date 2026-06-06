import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const dataFilePath = path.join(process.cwd(), 'reservations.json');
  
  if (!fs.existsSync(dataFilePath)) {
    console.log('reservations.json not found. Skipping migration.');
    return;
  }

  const fileData = fs.readFileSync(dataFilePath, 'utf8');
  const reservations = JSON.parse(fileData);

  console.log(`Found ${reservations.length} reservations to migrate.`);

  for (const res of reservations) {
    const symptomsString = Array.isArray(res.symptoms) 
      ? res.symptoms.join(',') 
      : res.symptoms || '';

    await prisma.reservation.create({
      data: {
        id: res.id,
        createdAt: new Date(res.createdAt),
        date: res.date,
        time: res.time,
        symptoms: symptomsString,
        name: res.name,
        kana: res.kana,
        phone: res.phone,
      }
    });
  }

  console.log('Migration completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
