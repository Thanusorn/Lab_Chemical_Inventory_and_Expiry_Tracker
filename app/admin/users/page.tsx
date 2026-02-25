"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "../../chemicals/Chemicals.module.css"; 

export default function UserManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 1. ส่วนตั้งค่าขนาดฟอนต์ (ปรับตัวเลขตรงนี้ได้เลย)
  const fontConfig = {
    title: "24px",
    header: "16px",
    body: "14px",
    badge: "12px",
    idText: "11px"
  };

  // 2. State สำหรับการกรองข้อมูล
  const [filterRole, setFilterRole] = useState("all");

  useEffect(() => {
    if (status === "authenticated" && (session?.user as any)?.role !== "admin") {
      alert("สิทธิ์ไม่เพียงพอ");
      router.push("/chemicals");
      return;
    }
    
    if (status === "authenticated") {
      fetch("/api/admin/users")
        .then(res => res.json())
        .then(data => {
          setUsers(data);
          setLoading(false);
        });
    }
  }, [status, session, router]);

  // 3. Logic: กรอง Role + บังคับเรียงตามชื่อ (A-Z)
  const processedUsers = useMemo(() => {
    // กรองข้อมูล
    let result = users;
    if (filterRole !== "all") {
      result = users.filter((u: any) => u.role === filterRole);
    }

    // บังคับเรียงชื่อ A-Z
    return [...result].sort((a: any, b: any) => 
      a.username.localeCompare(b.username)
    );
  }, [users, filterRole]);

  if (status === "loading" || loading) return <p style={{textAlign: 'center', marginTop: '50px', fontSize: fontConfig.body}}>กำลังโหลดข้อมูล...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 style={{ fontSize: "30px" }}>👥 User Management</h1>
        <p style={{ fontSize: "20px" }}>จัดการผู้ใช้งานระบบทั้งหมด</p>
      </div>

      {/* --- Filter Toolbar --- */}
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label style={{ fontWeight: 'bold', fontSize: fontConfig.body }}>Filter Role:</label>
        <select 
          value={filterRole} 
          onChange={(e) => setFilterRole(e.target.value)}
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #ddd', fontSize: fontConfig.body }}
        >
          <option value="all">ทั้งหมด (All)</option>
          <option value="admin">แอดมิน (Admin)</option>
          <option value="manager">ผู้ดูแล (Manager)</option>
          <option value="user">ผู้ใช้ทั่วไป (User)</option>
        </select>
        <span style={{ marginLeft: 'auto', fontSize: fontConfig.body, color: '#666' }}>
          พบ {processedUsers.length} คน
        </span>
      </div>

      <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '15px', fontSize:"20px" }}>Username (A-Z)</th>
              <th style={{ padding: '15px', fontSize: "20px"}}>Role</th>
              <th style={{ padding: '15px', fontSize: "20px" }}>Items Added</th>
              <th style={{ padding: '15px', fontSize: "20px" }}>ID</th>
            </tr>
          </thead>
          <tbody>
            {processedUsers.map((user: any) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '15px', fontWeight: 'bold', fontSize: "18px" }}>
                  {user.username}
                </td>
                <td style={{ padding: '15px' }}>
                  <span style={{ 
                    padding: '4px 10px', 
                    borderRadius: '20px', 
                    fontSize: "18px",
                    background: user.role === 'admin' ? '#fee2e2' : user.role === 'manager' ? '#fef3c7' : '#f1f5f9',
                    color: '#000000',
                    fontWeight: 'bold'
                  }}>
                    {user.role}
                  </span>
                </td>
                <td style={{ padding: '15px', fontSize: "18px" }}>
                  {user._count?.chemicals || 0} รายการ
                </td>
                <td style={{ padding: '15px', color: '#666', fontSize: "18px" }}>
                  {user.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {processedUsers.length === 0 && (
        <p style={{ textAlign: 'center', padding: '20px', fontSize: fontConfig.body }}>ไม่พบข้อมูลผู้ใช้งานในหมวดนี้</p>
      )}
    </div>
  );
}