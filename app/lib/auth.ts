import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "./prisma"; // นำเข้า prisma ของคุณ
import bcrypt from "bcrypt"; // นำเข้า bcrypt เพื่อใช้ตรวจสอบรหัสผ่าน

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        // 1. ค้นหา User ในฐานข้อมูลจาก username
        const user = await prisma.user.findUnique({
          where: { username: credentials.username }
        });

        // ถ้าไม่พบ User ให้ส่งกลับ null
        if (!user) return null;

        // 2. ตรวจสอบรหัสผ่าน
        // ใช้ bcrypt.compare เพื่อเทียบ password (ตัวอักษรปกติ) กับ user.password (ค่าที่ Hash ใน DB)
        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (isPasswordValid) {
          // ล็อกอินสำเร็จ: ส่งข้อมูล User กลับไป (id, name, role)
          return { 
            id: user.id, 
            name: user.username, 
            role: user.role 
          };
        }

        // กรณีพิเศษ: ถ้ายังต้องการให้รหัสผ่านแบบตัวอักษรปกติ (Mock) ยังใช้ได้อยู่
        // (สำหรับการทดสอบหรือ User เก่าอย่าง demo/1234 ที่ยังไม่ได้ Hash)
        if (credentials.password === user.password) {
           return { id: user.id, name: user.username, role: user.role };
        }

        return null; // รหัสผ่านไม่ถูกต้อง
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};