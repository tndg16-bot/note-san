import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  let settings = await prisma.serverSettings.findUnique({ where: { id: 1 } });
  if (!settings) {
    settings = await prisma.serverSettings.create({
      data: { id: 1, noteEmail: "", notePassword: "" },
    });
  }
  // Mask password for security
  return NextResponse.json({
    noteEmail: settings.noteEmail,
    notePassword: settings.notePassword ? "********" : "",
  });
}

export async function PUT(req: Request) {
  const body = await req.json();
  const data: Record<string, string> = {};
  if (body.noteEmail !== undefined) data.noteEmail = body.noteEmail;
  if (body.notePassword !== undefined && body.notePassword !== "********") {
    data.notePassword = body.notePassword;
  }

  const settings = await prisma.serverSettings.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, noteEmail: data.noteEmail ?? "", notePassword: data.notePassword ?? "" },
  });

  return NextResponse.json({
    noteEmail: settings.noteEmail,
    notePassword: settings.notePassword ? "********" : "",
  });
}
