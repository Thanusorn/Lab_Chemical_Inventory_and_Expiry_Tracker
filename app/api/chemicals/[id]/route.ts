// app/api/chemicals/[id]/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth"; 
import prisma from "../../../lib/prisma";

// --- 1. เพิ่มฟังก์ชัน GET เพื่อดึงข้อมูลสารเคมีตัวเดียวไปแสดงในหน้า Edit ---
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const chemical = await prisma.chemical.findUnique({
      where: { id: params.id }
    });

    if (!chemical) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(chemical);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch chemical" }, { status: 500 });
  }
}

// --- 2. แก้ไขฟังก์ชัน PUT เพื่อบันทึกการแก้ไข (เพิ่ม code แล้ว) ---
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const role = (session.user as any).role;
    const userId = (session.user as any).id;

    const chemical = await prisma.chemical.findUnique({
      where: { id: params.id }
    });

    if (!chemical) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // สิทธิ์การแก้ไข: เป็น admin OR เป็น manager OR เป็นเจ้าของข้อมูลเอง
    const canEdit = role === "admin" || role === "manager" || chemical.authorId === userId;

    if (!canEdit) {
      return NextResponse.json({ error: "Forbidden - คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้" }, { status: 403 });
    }

    const updated = await prisma.chemical.update({
      where: { id: params.id },
      data: {
        code: body.code || null, // 🚨 เพิ่มตรงนี้: บันทึกรหัสสารเคมี (ถ้าลบออกให้กลายเป็น null)
        name: body.name,
        location: body.location,
        expiresAt: new Date(body.expiresAt),
        imageUrl: body.imageUrl, 
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

// --- 3. แก้ไขฟังก์ชัน DELETE (แถมให้) เพื่อให้ Admin เท่านั้นที่ลบได้ ---
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const role = (session.user as any).role;
    const userId = (session.user as any).id;

    const chemical = await prisma.chemical.findUnique({
      where: { id: params.id }
    });

    if (!chemical) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // 🚨 ถ้าจะให้เฉพาะ Admin เท่านั้นที่ลบได้ทุกอย่าง (Manager ลบไม่ได้)
    const canDelete = role === "admin" || chemical.authorId === userId;

    if (!canDelete) {
      return NextResponse.json({ error: "Forbidden - ลบได้เฉพาะแอดมินหรือข้อมูลของตนเองเท่านั้น" }, { status: 403 });
    }

    await prisma.chemical.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}