import { PrismaClient, VariantStatus } from "@prisma/client";

const prisma = new PrismaClient();

const brands = [
  "Bosch",
  "Valeo",
  "Magneti Marelli",
  "Continental",
  "Brembo",
  "Sachs",
  "NGK",
  "Michelin",
  "Motul",
  "Total"
];

const categories = [
  "Freinage",
  "Moteur",
  "Filtration",
  "Éclairage",
  "Échappement",
  "Transmission",
  "Suspension",
  "Électronique",
  "Accessoires",
  "Pneumatiques",
  "Batteries",
  "Lubrifiants",
  "Outils",
  "Protection",
  "Carrosserie",
  "Refroidissement",
  "Direction",
  "Intérieur",
  "Diagnostic",
  "Nettoyage",
  "Électricité",
  "Systèmes d'injection",
  "Embrayage",
  "Allumage",
  "Filtration air",
  "Filtration huile",
  "Filtration carburant",
  "Filtres habitacle",
  "Accessoires moto",
  "Entretien moto"
];

const sampleSpecs = [
  { compatible: ["Renault Clio", "Peugeot 208"] },
  { compatible: ["Yamaha MT-07", "Honda CB500"] },
  { compatible: ["Citroën C3", "Peugeot 2008"] }
];

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();

  const brandRecords = await Promise.all(
    brands.map((name) => prisma.brand.create({ data: { name, slug: slugify(name) } }))
  );

  const categoryRecords = await Promise.all(
    categories.map((name) => prisma.category.create({ data: { name, slug: slugify(name) } }))
  );

  const products = [];
  for (let i = 0; i < 80; i++) {
    const brand = brandRecords[i % brandRecords.length];
    const category = categoryRecords[i % categoryRecords.length];
    const name = `${brand.name} Pièce ${i + 1}`;
    const product = await prisma.product.create({
      data: {
        name,
        slug: `${slugify(name)}-${i}`,
        sku: `SKU-${i + 1000}`,
        oemRef: `OEM-${i + 5000}`,
        brandId: brand.id,
        description: `Pièce détachée ${name} compatible avec divers modèles.`,
        images: { urls: [
          `https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80`
        ] },
        specs: sampleSpecs[i % sampleSpecs.length],
        categories: {
          connect: [{ id: category.id }]
        },
        compatibility: {
          create: [
            {
              make: "Renault",
              model: `Model ${i % 5}`,
              yearFrom: 2015,
              yearTo: 2024
            },
            {
              make: "Peugeot",
              model: `Série ${i % 7}`,
              yearFrom: 2010,
              yearTo: 2023
            }
          ]
        },
        variants: {
          create: [
            {
              sku: `SKU-${i + 1000}-A`,
              priceCents: 5000 + i * 50,
              stock: 5 + (i % 10),
              currency: "EUR",
              status: VariantStatus.ACTIVE,
              attributes: { weightKg: 1 + (i % 5) }
            },
            {
              sku: `SKU-${i + 1000}-B`,
              priceCents: 7000 + i * 75,
              stock: 3 + (i % 5),
              currency: "EUR",
              status: VariantStatus.ACTIVE,
              attributes: { weightKg: 1.5 + (i % 3) }
            }
          ]
        }
      }
    });
    products.push(product);
  }

  console.log(`Seeded ${products.length} products`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
