import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const articles = await prisma.article.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      noteUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json(articles);
}

export async function POST(req: Request) {
  const body = await req.json();
  const article = await prisma.article.create({
    data: {
      title: body.title ?? "",
      body: body.body ?? "",
    },
  });
  return NextResponse.json(article, { status: 201 });
}
