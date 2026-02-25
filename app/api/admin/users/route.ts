// app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../app/lib/auth"; // เช็ค path ให้ถูก
import prisma from "../../../../app/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  // ตรวจสอบสิทธิ์: ต้องล็อกอินและเป็น admin เท่านั้น
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden - เฉพาะแอดมินเท่านั้น" }, { status: 403 });
  }

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        _count: {
          select: { chemicals: true } // นับจำนวนสารเคมีที่ User คนนี้เป็นคนลง
        }
      },
      orderBy: { username: "asc" }
    });
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}