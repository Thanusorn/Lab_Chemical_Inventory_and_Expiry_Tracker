// app/page.tsx
import Link from "next/link";
import { getServerSession } from "next-auth"; // เพิ่มตัวนี้
import { authOptions } from "./lib/auth"; // ตรวจสอบ path ให้ตรงกับไฟล์ auth.ts ของคุณ
import styles from "./Home.module.css";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  return (
    <div className={styles.hero}>
      <div className={styles.iconWrapper}>🧪</div>

      <h1 className={styles.title}>
        ยินดีต้อนรับสู่ <span className={styles.highlight}>LabTracker</span>
      </h1>
      
      <p className={styles.description}>
        ยกระดับการบริหารจัดการห้องปฏิบัติการด้วยระบบจัดการและการแจ้งเตือน
        <span style={{ fontWeight: 'bold' }}> สารเคมีใกล้หมด หรือหมดอายุ </span> 
        ที่แม่นยำและใช้งานง่ายที่สุด
      </p>
      
      <div className={styles.buttonGroup}>
        {session ? (
          // ถ้า Login แล้ว ให้ไปที่หน้า Dashboard เลย
          <Link href="/chemicals" className={styles.primaryBtn}>
            เข้าสู่ระบบจัดการคลัง
          </Link>
        ) : (
          // ถ้ายังไม่ได้ Login ให้ไปที่หน้า Login หรือเพิ่มปุ่ม Signup
          <>
            <Link href="/login" className={styles.primaryBtn}>
              เริ่มใช้งานตอนนี้
            </Link>
            <Link href="/signup" className={`${styles.secondaryBtn} ${styles.signupBtn}`}>
              สมัครสมาชิก
            </Link>
          </>
        )}
      </div>

      <div style={{ marginTop: '4rem', display: 'flex', gap: '3rem', color: '#94a3b8', fontSize: '0.9rem' }}>
        <div>✓ บันทึกข้อมูลรวดเร็ว</div>
        <div>✓ แจ้งเตือนวันหมดอายุ</div>
        <div>✓ รองรับการอัปโหลดรูปภาพ</div>
      </div>
    </div>
  );
}