"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
// ดึง CSS จากหน้า Login มาใช้โดยตรง
import styles from "../login/Login.module.css"; 

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert("สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
        router.push("/login");
      } else {
        const data = await res.json();
        setError(data.error || "เกิดข้อผิดพลาดในการสมัครสมาชิก");
      }
    } catch (err) {
      setError("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginCard}>
        <div className={styles.iconCircle}>
          🧪
        </div>

        <h2 className={styles.title}>"Create Account"</h2>
        <p className={styles.subtitle}>เข้าร่วมระบบจัดการสารเคมี (LabTracker)</p>
        
        {error && <div className={styles.error} style={{ color: "red", marginBottom: "1rem" }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label}>ชื่อผู้ใช้งานที่ต้องการ (Username)</label>
            <input
              type="text"
              className={styles.input}
              placeholder="ตั้งชื่อผู้ใช้ของคุณ..."
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>รหัสผ่าน (Password)</label>
            <input
              type="password"
              className={styles.input}
              placeholder="ตั้งรหัสผ่านของคุณ..."
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "กำลังบันทึกข้อมูล..." : "สมัครสมาชิก"}
          </button>
        </form>

        <div className={styles.footer}>
          <p>มีบัญชีอยู่แล้ว? 
            <Link href="/login" style={{ color: "#7c3aed", fontWeight: "bold", marginLeft: "5px" }}>
              เข้าสู่ระบบที่นี่
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}