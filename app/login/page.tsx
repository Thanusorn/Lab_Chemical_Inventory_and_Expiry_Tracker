"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./Login.module.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("ชื่อผู้ใช้ หรือ รหัสผ่านไม่ถูกต้อง");
    } else {
      router.push("/chemicals");
      router.refresh();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginCard}>
        {/* วงกลมสไตล์ในภาพที่ให้มา */}
        <div className={styles.iconCircle}>
          🧪
        </div>

        <h2 className={styles.title}>"Login"</h2>
        <p className={styles.subtitle}>ระบบจัดการสารเคมี (LabTracker)</p>
        
        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label}>ชื่อผู้ใช้งาน (Username)</label>
            <input
              type="text"
              className={styles.input}
              placeholder="กรอกชื่อผู้ใช้..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>รหัสผ่าน (Password)</label>
            <input
              type="password"
              className={styles.input}
              placeholder="กรอกรหัสผ่าน..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className={styles.submitBtn}>
            เข้าสู่ระบบ
          </button>
        </form>

        <div className={styles.footer}>
          <p>เข้าใช้งานชั่วคราวด้วย:</p>
          <div style={{ color: "#7c3aed", fontWeight: "bold", marginTop: "5px" }}>
            demo / 1234
          </div>
        </div>
      </div>
    </div>
  );
}