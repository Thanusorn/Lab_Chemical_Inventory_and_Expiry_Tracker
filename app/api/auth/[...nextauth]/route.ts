import NextAuth from "next-auth";
// ดึงตั้งค่ามาจากโฟลเดอร์ lib
import { authOptions } from "../../../lib/auth"; 

const handler = NextAuth(authOptions);

// ไฟล์นี้เอาไว้แค่ Export GET, POST เท่านั้น
export { handler as GET, handler as POST };