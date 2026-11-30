// Creates the first manager account (from .env). With SEED_DEMO_DATA="true" it also adds
// four demo staff (PIN 1234) and a little sample data so every screen has something to show.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const todayIST = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const day = (offset: number) => {
  const d = new Date(`${todayIST()}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d;
};

async function main() {
  const name = process.env.SEED_ADMIN_NAME || "Manager";
  const phone = (process.env.SEED_ADMIN_PHONE || "").replace(/\D/g, "").slice(-10);
  const password = process.env.SEED_ADMIN_PASSWORD || "";
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error("SEED_ADMIN_PHONE must be a 10-digit Indian mobile number");
  if (password.length < 8) throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters");

  const secretHash = await bcrypt.hash(password, 10);
  const admin = await db.user.upsert({
    where: { phone },
    update: { secretHash, name },
    create: { name, phone, role: "ADMIN", preferredLanguage: "en", secretHash },
  });
  console.log(`Manager ready: ${admin.name} (${admin.phone})`);

  if (process.env.SEED_DEMO_DATA !== "true") return;

  const pin = await bcrypt.hash("1234", 10);
  const people = [
    { name: "सुनीता पाटील", phone: "9876500001", preferredLanguage: "mr" as const },
    { name: "रमेश यादव", phone: "9876500002", preferredLanguage: "hi" as const },
    { name: "Lakshmi Iyer", phone: "9876500003", preferredLanguage: "en" as const },
    { name: "गणेश जाधव", phone: "9876500004", preferredLanguage: "mr" as const },
  ];
  const staff = [];
  for (const p of people) {
    staff.push(await db.user.upsert({ where: { phone: p.phone }, update: {}, create: { ...p, role: "STAFF", secretHash: pin } }));
  }
  const [sunita, ramesh, lakshmi] = staff;

  if ((await db.task.count()) > 0) {
    console.log("Demo data already present.");
    return;
  }

  await db.task.createMany({
    data: [
      {
        title: "Clean the kitchen",
        description: "Wipe the counter, stove and fridge inside.",
        titleEn: "Clean the kitchen",
        descriptionEn: "Wipe the counter, stove and fridge inside.",
        titleMr: "स्वयंपाकघर स्वच्छ करा",
        descriptionMr: "ओटा, गॅस आणि फ्रीज आतून पुसा.",
        titleHi: "रसोई साफ करें",
        descriptionHi: "ओटा, गैस और फ्रिज अंदर से पोंछें।",
        assignedUserId: sunita.id,
        targetDate: day(1),
        createdById: admin.id,
      },
      {
        title: "Iron the clothes",
        description: null,
        titleEn: "Iron the clothes",
        descriptionEn: null,
        titleMr: "कपडे इस्त्री करा",
        descriptionMr: null,
        titleHi: "कपड़े इस्त्री करें",
        descriptionHi: null,
        assignedUserId: sunita.id,
        targetDate: day(3),
        createdById: admin.id,
        status: "IN_PROGRESS",
      },
      {
        title: "Water the balcony plants",
        description: null,
        titleEn: "Water the balcony plants",
        descriptionEn: null,
        titleMr: "बाल्कनीतील झाडांना पाणी",
        descriptionMr: null,
        titleHi: "बालकनी के पौधों में पानी डालें",
        descriptionHi: null,
        assignedUserId: sunita.id,
        targetDate: day(-1),
        createdById: admin.id,
        status: "COMPLETED",
      },
      {
        title: "Service the car",
        description: "Service center at 10 AM.",
        titleEn: "Service the car",
        descriptionEn: "Service center at 10 AM.",
        titleMr: "गाडीची सर्व्हिसिंग करून घ्या",
        descriptionMr: "सर्व्हिस सेंटर सकाळी १० वाजता.",
        titleHi: "गाड़ी की सर्विसिंग करवाएं",
        descriptionHi: "सर्विस सेंटर सुबह 10 बजे।",
        assignedUserId: ramesh.id,
        targetDate: day(0),
        createdById: admin.id,
      },
      {
        title: "Clean the guest room",
        description: null,
        titleEn: "Clean the guest room",
        descriptionEn: null,
        titleMr: "पाहुण्यांची खोली स्वच्छ करा",
        descriptionMr: null,
        titleHi: "अतिथि कक्ष साफ करें",
        descriptionHi: null,
        assignedUserId: lakshmi.id,
        targetDate: day(5),
        createdById: admin.id,
      },
    ],
  });

  await db.moneyTransaction.createMany({
    data: [
      { userId: sunita.id, amountGiven: 100000, amountSpent: 85000, remainingAmount: 15000, reason: "किराणा", date: day(-2), time: "10:30", createdById: admin.id },
      { userId: sunita.id, amountGiven: 100000, amountSpent: 80000, remainingAmount: 20000, reason: "भाजी आणि फळे", date: day(-1), time: "09:15", createdById: admin.id },
      { userId: ramesh.id, amountGiven: 200000, amountSpent: 150000, remainingAmount: 50000, reason: "पेट्रोल", date: day(-1), time: "08:00", notes: "टंकी फुल", createdById: admin.id },
    ],
  });

  await db.attendance.createMany({
    data: [
      { userId: sunita.id, date: day(-1), status: "PRESENT", markedById: sunita.id },
      { userId: ramesh.id, date: day(-1), status: "PRESENT", markedById: ramesh.id },
      { userId: lakshmi.id, date: day(-1), status: "ABSENT", markedById: admin.id },
    ],
  });

  await db.leave.createMany({
    data: [
      { userId: sunita.id, leaveDate: day(4), reason: "गावी लग्न आहे" },
      { userId: ramesh.id, leaveDate: day(-3), reason: "तबीयत ठीक नहीं थी", status: "APPROVED", approvedById: admin.id, approvedAt: new Date() },
    ],
  });

  await db.overtime.createMany({
    data: [
      { userId: sunita.id, date: day(-2), startTime: "18:00", endTime: "21:00", totalMinutes: 180, reason: "रात्री पाहुणे", createdById: admin.id },
      { userId: ramesh.id, date: day(-1), startTime: "19:00", endTime: "21:00", totalMinutes: 120, reason: "एयरपोर्ट से मेहमान लाना", createdById: admin.id },
    ],
  });

  console.log("Demo staff added (PIN 1234):", people.map((p) => `${p.name} ${p.phone}`).join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
