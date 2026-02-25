//app/api/chemicals/route.ts

//app/api/chemicals/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../app/lib/auth"; 
import prisma from "../../lib/prisma"; 

// ==========================================
// 1. GET: สำหรับดึงข้อมูลไปโชว์ในหน้าตาราง
// ==========================================
export async function GET() {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ดึงข้อมูลสารเคมีจาก Database (Prisma จะดึงฟิลด์ code มาให้อัตโนมัติ)
    const chemicals = await prisma.chemical.findMany({
      orderBy: { importedAt: 'desc' }
    });

    return NextResponse.json(chemicals);
  } catch (error) {
    console.error("Fetch Error:", error);
    return NextResponse.json({ error: "Failed to fetch chemicals" }, { status: 500 });
  }
}

// ==========================================
// 2. POST: สำหรับเพิ่มข้อมูลสารเคมี
// ==========================================
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    
    // 🚨 1. เพิ่ม code เข้าไปเพื่อรับค่าที่ส่งมาจากหน้าฟอร์ม
    const { code, name, location, expiresAt, imageUrl } = body; 

    const newChemical = await prisma.chemical.create({
      data: {
        code: code || null, // 🚨 2. สั่งให้บันทึกรหัสสารเคมีลง Database
        name: String(name),
        location: String(location),
        imageUrl: imageUrl || null, 
        expiresAt: expiresAt ? new Date(expiresAt) : new Date(),
        importedAt: new Date(), 
        author: {
          connectOrCreate: {
            where: { id: session.user.id },
            create: {
              id: session.user.id,
              username: session.user.name || "user_" + session.user.id,
              password: "mock_password_1234", 
              role: (session.user as any).role || "user",
            }
          }
        }
      },
    });

    return NextResponse.json(newChemical, { status: 201 });
    
  } catch (error: any) {
    console.error("Save Error:", error);
    return NextResponse.json({ error: "Failed to create chemical" }, { status: 500 });
  }
}