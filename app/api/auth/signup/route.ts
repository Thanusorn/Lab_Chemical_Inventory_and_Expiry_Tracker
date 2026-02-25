import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import bcrypt from "bcrypt"; // แนะนำให้ลงเพิ่ม: npm install bcrypt @types/bcrypt

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    // 1. เช็คว่ามี User นี้หรือยัง
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ error: "ชื่อผู้ใช้นี้ถูกใช้ไปแล้ว" }, { status: 400 });
    }

    // 2. Hash Password (เพื่อความปลอดภัย ไม่ควรเก็บรหัสตรงๆ)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. บันทึกลง Database
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: "user", // Default เป็น user
      },
    });

    return NextResponse.json({ message: "User created" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}