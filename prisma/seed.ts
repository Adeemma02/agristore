// prisma/seed.ts
import { PrismaClient, Role, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Dev only — clear related data so seed is repeatable
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.heroSlide.deleteMany();
  // keep users via upsert below (or deleteMany if you prefer a full wipe)

  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: {
      name: "Admin",
      password: hashedPassword,
      role: Role.ADMIN,
    },
    create: {
      name: "Admin",
      email: "test@example.com",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {
      name: "Chioma Okeke",
      password: hashedPassword,
      role: Role.CUSTOMER,
    },
    create: {
      name: "Chioma Okeke",
      email: "customer@example.com",
      password: hashedPassword,
      role: Role.CUSTOMER,
    },
  });

  const grains = await prisma.category.create({ data: { name: "Grains" } });
  const oils = await prisma.category.create({ data: { name: "Oils" } });
  const tubers = await prisma.category.create({ data: { name: "Tubers" } });

  const rice = await prisma.product.create({
    data: {
      name: "Premium Rice",
      description: "Locally sourced long-grain rice.",
      categoryId: grains.id,
      discountPct: 5,
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400",
          },
        ],
      },
      variants: {
        create: [
          { label: "5kg bag", price: 8500, stock: 40 },
          { label: "10kg bag", price: 16000, stock: 25 },
        ],
      },
    },
    include: { variants: true },
  });

  const beans = await prisma.product.create({
    data: {
      name: "Brown Beans",
      description: "High-quality brown beans.",
      categoryId: grains.id,
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400",
          },
        ],
      },
      variants: {
        create: [
          { label: "2kg", price: 4500, stock: 30 },
          { label: "5kg", price: 10000, stock: 15 },
        ],
      },
    },
    include: { variants: true },
  });

  const palmOil = await prisma.product.create({
    data: {
      name: "Palm Oil",
      description: "Fresh red palm oil.",
      categoryId: oils.id,
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400",
          },
        ],
      },
      variants: {
        create: [
          { label: "1 litre", price: 2800, stock: 50 },
          { label: "5 litres", price: 12000, stock: 20 },
        ],
      },
    },
    include: { variants: true },
  });

  const yam = await prisma.product.create({
    data: {
      name: "White Yam",
      description: "Fresh white yam tubers.",
      categoryId: tubers.id,
      discountPct: 10,
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
          },
        ],
      },
      variants: {
        create: [{ label: "1 tuber", price: 1500, stock: 100 }],
      },
    },
    include: { variants: true },
  });

  // Orders for /admin/orders
  const o1 = [
    {
      productVariantId: rice.variants[0].id,
      quantity: 2,
      price: rice.variants[0].price,
    },
    {
      productVariantId: palmOil.variants[0].id,
      quantity: 1,
      price: palmOil.variants[0].price,
    },
  ];
  await prisma.order.create({
    data: {
      userId: customer.id,
      customerName: "Chioma Okeke",
      phone: "08031234567",
      address: "12 Adeniyi Jones, Ikeja, Lagos",
      total: o1.reduce((s, i) => s + i.price * i.quantity, 0),
      status: OrderStatus.PENDING,
      items: { create: o1 },
    },
  });

  const o2 = [
    {
      productVariantId: beans.variants[1].id,
      quantity: 1,
      price: beans.variants[1].price,
    },
    {
      productVariantId: yam.variants[0].id,
      quantity: 4,
      price: yam.variants[0].price,
    },
  ];
  await prisma.order.create({
    data: {
      userId: customer.id,
      customerName: "Chioma Okeke",
      phone: "08031234567",
      address: "12 Adeniyi Jones, Ikeja, Lagos",
      total: o2.reduce((s, i) => s + i.price * i.quantity, 0),
      status: OrderStatus.PROCESSING,
      paystackRef: "seed_ref_processing_001",
      items: { create: o2 },
    },
  });

  const o3 = [
    {
      productVariantId: rice.variants[1].id,
      quantity: 1,
      price: rice.variants[1].price,
    },
  ];
  await prisma.order.create({
    data: {
      userId: customer.id,
      customerName: "Tunde Balogun",
      phone: "09087654321",
      address: "45 Ring Road, Ibadan, Oyo",
      total: o3.reduce((s, i) => s + i.price * i.quantity, 0),
      status: OrderStatus.DELIVERED,
      paystackRef: "seed_ref_delivered_001",
      items: { create: o3 },
    },
  });

  await prisma.heroSlide.createMany({
    data: [
      {
        imageUrl:
          "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200",
        title: "Fresh farm produce",
        subtitle: "Delivered to your door",
        link: "/products",
        order: 0,
        active: true,
      },
      {
        imageUrl:
          "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200",
        title: "Quality grains & oils",
        subtitle: "Best prices this week",
        link: "/products",
        order: 1,
        active: true,
      },
    ],
  });

  console.log("Seed complete.");
  console.log("Admin:    test@example.com / password123");
  console.log("Customer: customer@example.com / password123");
  console.log("Admin id:", admin.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());