import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { MongoClient, type Collection, type Document } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "marketPlaceDB";

if (!uri) {
  throw new Error("MONGODB_URI is required. Run `npm run seed` from client/ with a valid .env file.");
}

const client = new MongoClient(uri);

type SeedUserInput = {
  email: string;
  name: string;
  password: string;
  role: "user" | "seller" | "admin";
  sellerStatus: "none" | "pending" | "approved" | "rejected" | "suspended";
  phone?: string;
  address?: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
};

const now = () => new Date();

async function upsertUser(
  users: Collection<Document>,
  accounts: Collection<Document>,
  input: SeedUserInput,
) {
  const existing = (await users.findOne({ email: input.email })) as Document | null;
  const timestamp = now();
  const base = {
    name: input.name,
    role: input.role,
    sellerStatus: input.sellerStatus,
    phone: input.phone ?? "",
    address: input.address ?? "",
    image: input.image ?? "",
    businessName: input.businessName ?? "",
    businessDescription: input.businessDescription ?? "",
    isBanned: false,
    updatedAt: timestamp,
  };

  let userId: string;
  if (existing) {
    userId = String(existing.id ?? existing._id);
    await users.updateOne({ email: input.email }, { $set: base });
  } else {
    userId = randomUUID();
    await users.insertOne({
      id: userId,
      email: input.email,
      emailVerified: true,
      ...base,
      createdAt: timestamp,
    });
  }

  const credential = await accounts.findOne({ userId, providerId: "credential" });
  if (!credential) {
    await accounts.insertOne({
      id: randomUUID(),
      userId,
      accountId: userId,
      providerId: "credential",
      password: await hashPassword(input.password),
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  return userId;
}

async function main() {
  await client.connect();
  const db = client.db(dbName);
  const users = db.collection("user");
  const accounts = db.collection("account");
  const categories = db.collection("categories");
  const listings = db.collection("listings");
  const applications = db.collection("sellerApplications");
  const orders = db.collection("orders");
  const payments = db.collection("payments");
  const reviews = db.collection("reviews");

  const adminId = await upsertUser(users, accounts, {
    email: "admin@bechedaw.com",
    name: "Bechedaw Admin",
    password: "Admin@123",
    role: "admin",
    sellerStatus: "none",
    address: "Bechedaw Operations, Dhaka",
  });

  const sellerId = await upsertUser(users, accounts, {
    email: "seller@bechedaw.com",
    name: "Rahim Uddin",
    password: "Seller@123",
    role: "seller",
    sellerStatus: "approved",
    phone: "+880 1711 000111",
    address: "Dhanmondi, Dhaka",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    businessName: "Rahim's Pre-Loved Corner",
    businessDescription: "Carefully checked pre-owned electronics and home goods at fair community prices.",
  });

  const buyerId = await upsertUser(users, accounts, {
    email: "buyer@bechedaw.com",
    name: "Karim Ahmed",
    password: "Buyer@123",
    role: "user",
    sellerStatus: "none",
    phone: "+880 1819 000222",
    address: "Mirpur, Dhaka",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
  });

  await applications.updateOne(
    { userId: sellerId },
    {
      $set: {
        userId: sellerId,
        businessName: "Rahim's Pre-Loved Corner",
        description: "Carefully checked pre-owned electronics and home goods at fair community prices.",
        documentUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
        status: "approved",
        reviewNote: "Verified community seller.",
        reviewedBy: adminId,
        reviewedAt: now(),
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true },
  );

  const categorySeeds = [
    {
      name: "Electronics",
      description: "Phones, laptops, cameras, audio gear, and other pre-owned electronics.",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Furniture",
      description: "Chairs, tables, shelves, and home furniture in good condition.",
      image: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Vehicles",
      description: "Bicycles, motorcycles, and other community vehicles.",
      image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Books",
      description: "Textbooks, novels, and study materials.",
      image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Fashion",
      description: "Clothing, shoes, watches, and accessories.",
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Home Appliances",
      description: "Fans, refrigerators, microwaves, and other working home appliances.",
      image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
    },
  ];

  const categoryIds = new Map<string, string>();
  for (const category of categorySeeds) {
    const existing = (await categories.findOne({ name: category.name })) as Document | null;
    let id: string;
    if (existing) {
      id = String(existing._id);
      await categories.updateOne({ _id: existing._id }, { $set: { ...category, isActive: true } });
    } else {
      const result = await categories.insertOne({ ...category, isActive: true, createdAt: now() });
      id = result.insertedId.toHexString();
    }
    categoryIds.set(category.name, id);
  }

  const listingSeeds = [
    {
      title: "iPhone 12 Pro 128GB - Graphite",
      description: "Battery health 88%, unlocked, original box and one case included. A small scratch on the frame, screen is flawless.",
      images: ["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80"],
      price: 28500,
      category: "Electronics",
      condition: "used",
      location: "Dhanmondi, Dhaka",
      status: "approved",
      isFeatured: true,
      views: 148,
    },
    {
      title: "Solid Oak Study Desk",
      description: "Sturdy solid oak desk with two drawers. Perfect for a home office. Collection only from Dhanmondi.",
      images: ["https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80"],
      price: 7200,
      category: "Furniture",
      condition: "like-new",
      location: "Dhanmondi, Dhaka",
      status: "approved",
      isFeatured: true,
      views: 96,
    },
    {
      title: "City Bicycle - Medium Frame",
      description: "Well maintained city bicycle with recent tyre and brake service. Ideal for daily commuting.",
      images: ["https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1000&q=80"],
      price: 5400,
      category: "Vehicles",
      condition: "used",
      location: "Mirpur, Dhaka",
      status: "approved",
      isFeatured: false,
      views: 71,
    },
    {
      title: "Complete Set of Engineering Mathematics Books",
      description: "Clean set of eight textbooks with minimal highlighting. Great for first-year engineering students.",
      images: ["https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80"],
      price: 1800,
      category: "Books",
      condition: "used",
      location: "Dhanmondi, Dhaka",
      status: "approved",
      isFeatured: false,
      views: 45,
    },
    {
      title: "Minimalist Wrist Watch",
      description: "Clean minimalist watch with a fresh strap. Works perfectly and fits both casual and formal wear.",
      images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80"],
      price: 3200,
      category: "Fashion",
      condition: "like-new",
      location: "Dhanmondi, Dhaka",
      status: "approved",
      isFeatured: false,
      views: 63,
    },
    {
      title: "Compact Microwave Oven",
      description: "Working 20-litre microwave oven with original turntable. Tested before listing.",
      images: ["https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=80"],
      price: 4600,
      category: "Home Appliances",
      condition: "used",
      location: "Dhanmondi, Dhaka",
      status: "pending",
      isFeatured: false,
      views: 0,
    },
  ];

  const listingIds = new Map<string, string>();
  for (const item of listingSeeds) {
    const existing = (await listings.findOne({ title: item.title, sellerId })) as Document | null;
    const doc = {
      title: item.title,
      description: item.description,
      images: item.images,
      price: item.price,
      categoryId: categoryIds.get(item.category)!,
      condition: item.condition,
      location: item.location,
      sellerId,
      status: item.status,
      isFeatured: item.isFeatured,
      views: item.views,
      updatedAt: now(),
    };
    let id: string;
    if (existing) {
      id = String(existing._id);
      await listings.updateOne({ _id: existing._id }, { $set: doc });
    } else {
      const result = await listings.insertOne({ ...doc, createdAt: now() });
      id = result.insertedId.toHexString();
    }
    listingIds.set(item.title, id);
  }

  const orderListingId = listingIds.get("iPhone 12 Pro 128GB - Graphite")!;
  const orderTitle = "iPhone 12 Pro 128GB - Graphite";
  const orderImage = listingSeeds[0].images[0];
  const existingOrder = (await orders.findOne({
    buyerId,
    sellerId,
    listingId: orderListingId,
  })) as Document | null;

  let orderId: string;
  if (existingOrder) {
    orderId = String(existingOrder._id);
  } else {
    const result = await orders.insertOne({
      buyerId,
      sellerId,
      listingId: orderListingId,
      amount: 28500,
      status: "delivered",
      paymentStatus: "paid",
      shippingAddress: "Flat 4B, Road 7, Mirpur, Dhaka",
      listingTitle: orderTitle,
      listingImage: orderImage,
      sellerName: "Rahim Uddin",
      timeline: [
        { status: "pending", note: "Order placed by buyer.", at: new Date(Date.now() - 86400000 * 4) },
        { status: "confirmed", note: "Payment received. Order confirmed.", at: new Date(Date.now() - 86400000 * 4 + 600000) },
        { status: "shipped", note: "Seller shipped the item.", at: new Date(Date.now() - 86400000 * 3) },
        { status: "delivered", note: "Buyer confirmed delivery.", at: new Date(Date.now() - 86400000 * 2) },
      ],
      createdAt: new Date(Date.now() - 86400000 * 4),
      updatedAt: new Date(Date.now() - 86400000 * 2),
    });
    orderId = result.insertedId.toHexString();
  }

  const transactionId = `BCK-DEMO-${orderId.slice(-8).toUpperCase()}`;
  await payments.updateOne(
    { orderId, transactionId },
    {
      $set: {
        orderId,
        transactionId,
        amount: 28500,
        method: "demo",
        status: "paid",
        gatewayResponse: { simulated: true, note: "Seeded demo payment for local testing." },
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true },
  );

  await reviews.updateOne(
    { orderId },
    {
      $set: {
        orderId,
        reviewerId: buyerId,
        sellerId,
        listingId: orderListingId,
        rating: 5,
        comment: "Item was exactly as described and the seller handover was smooth. Highly recommended!",
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true },
  );

  const notifications = db.collection("notifications");
  await notifications.updateOne(
    { userId: buyerId, type: "payment", title: "Payment confirmed" },
    {
      $set: {
        userId: buyerId,
        type: "payment",
        title: "Payment confirmed",
        message: "Your demo payment for the iPhone 12 Pro was successful.",
        href: `/dashboard/user/orders/${orderId}`,
        readAt: null,
        createdAt: now(),
      },
    },
    { upsert: true },
  );

  console.log("Bechedaw demo data ready.");
  console.log("Admin:  admin@bechedaw.com  / Admin@123");
  console.log("Seller: seller@bechedaw.com / Seller@123");
  console.log("Buyer:  buyer@bechedaw.com  / Buyer@123");
  console.log(`Database: ${dbName}`);
  await client.close();
}

main()
  .catch(async (error) => {
    console.error(error);
    await client.close().catch(() => undefined);
    process.exitCode = 1;
  });
