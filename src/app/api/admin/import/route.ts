import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseCsv } from "@/lib/csv";

export async function POST(request: Request) {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const text = await file.text();
  const records = parseCsv(text);

  for (const record of records) {
    const images = record.images?.split("|").filter(Boolean) ?? [];
    let specs: any = undefined;
    if (record.specs) {
      try {
        specs = JSON.parse(record.specs);
      } catch (error) {
        console.warn("Invalid specs JSON", error);
      }
    }
    const brandSlug = record.brand?.toLowerCase().replace(/[^a-z0-9]+/g, "-") ?? null;
    const brand = brandSlug
      ? await prisma.brand.upsert({
          where: { slug: brandSlug },
          update: { name: record.brand },
          create: { name: record.brand, slug: brandSlug }
        })
      : null;

    const categoryNames = record.categories?.split("|").filter(Boolean) ?? [];
    const categories = await Promise.all(
      categoryNames.map(async (name) => {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return prisma.category.upsert({
          where: { slug },
          update: { name },
          create: { name, slug }
        });
      })
    );

    const product = await prisma.product.upsert({
      where: { sku: record.sku },
      update: {
        name: record.name,
        slug: record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60),
        oemRef: record.oemRef || null,
        description: record.description ?? null,
        images: { urls: images },
        specs,
        brandId: brand?.id,
        variants: {
          upsert: {
            where: { sku: `${record.sku}-base` },
            update: {
              priceCents: Number(record.priceCents ?? 0),
              stock: Number(record.stock ?? 0)
            },
            create: {
              sku: `${record.sku}-base`,
              priceCents: Number(record.priceCents ?? 0),
              stock: Number(record.stock ?? 0)
            }
          }
        }
      },
      create: {
        name: record.name,
        sku: record.sku,
        slug: record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60),
        oemRef: record.oemRef || null,
        description: record.description ?? null,
        images: { urls: images },
        specs,
        brandId: brand?.id,
        variants: {
          create: {
            sku: `${record.sku}-base`,
            priceCents: Number(record.priceCents ?? 0),
            stock: Number(record.stock ?? 0)
          }
        }
      }
    });

    if (categories.length) {
      await prisma.product.update({
        where: { id: product.id },
        data: {
          categories: {
            set: [],
            connect: categories.map((category) => ({ id: category.id }))
          }
        }
      });
    }
  }

  return NextResponse.json({ imported: records.length });
}
