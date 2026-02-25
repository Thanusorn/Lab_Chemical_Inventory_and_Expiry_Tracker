// middleware.ts
export { default } from "next-auth/middleware";

export const config = {
  // ระบุ Path ที่ต้องการให้ "ยาม" ตรวจสอบ
  matcher: [
    "/chemicals/:path*",  // ป้องกันทุกหน้าที่ขึ้นต้นด้วย /chemicals (รวม new และ edit)
    "/api/chemicals/:path*", // ป้องกัน API ด้วย
  ],
};