"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { data: session } = useSession();

  // ดึงค่า Role มาเช็ค
  const userRole = (session?.user as any)?.role;

  return (
    <nav className={styles.nav}>
      {/* แถวบน: Branding และ User Profile */}
      <div className={styles.topRow}>
        <Link href="/" className={styles.logo}>
          🧪 LabTracker
        </Link>

        <div className={styles.userSection}>
          {session ? (
            <>
              <div style={{ textAlign: "right", lineHeight: "1.2" }}>
                <div className={styles.userName}>{session.user?.name}</div>
                <div className={styles.roleBadge}>
                  {userRole || "Staff"}
                </div>
              </div>
              <button onClick={() => signOut({ callbackUrl: "/" })} className={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className={styles.loginBtn}>
              Login
            </Link>
          )}
        </div>
      </div>

      {/* แถวล่าง: แสดงเมนูเฉพาะตอน Login */}
      {session && (
        <div className={styles.bottomRow}>
          <Link href="/chemicals" className={styles.menuLink}>
            รายการสารเคมี
          </Link>

          {/* 🚨 แก้ไขจุดนี้: ซ่อนเมนู "เพิ่มสารเคมีใหม่" ถ้าเป็น Role 'user' */}
          {userRole !== "user" && (
            <Link href="/chemicals/new" className={styles.menuLink}>
              เพิ่มสารเคมีใหม่
            </Link>
          )}

          {/* อนาคต: ถ้าเป็น Admin อาจจะเพิ่มเมนูจัดการผู้ใช้งาน (User Management) */}
          {userRole === "admin" && (
            <Link href="/admin/users" className={styles.menuLink}>
              จัดการผู้ใช้งาน
            </Link>
          )}

        </div>
      )}
    </nav>
  );
}