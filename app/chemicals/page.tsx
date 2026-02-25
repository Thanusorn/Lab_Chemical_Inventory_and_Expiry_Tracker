//app/chemicals/page.tsx

"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./Chemicals.module.css";

export default function ChemicalsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [chemicals, setChemicals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("dateAsc");
  
  // 🚨 1. เพิ่ม State สำหรับเก็บคำค้นหา
  const [searchQuery, setSearchQuery] = useState("");

  // ดึงค่า Role มาเก็บไว้เพื่อให้โค้ดสะอาดขึ้น
  const userRole = (session?.user as any)?.role;

  const fetchChemicals = () => {
    fetch("/api/chemicals")
      .then((res) => res.json())
      .then((data) => {
        setChemicals(data);
        setLoading(false);
      })
      .catch((err) => console.error("Error:", err));
  };

  useEffect(() => {
    fetchChemicals();
  }, []);

  const sortedChemicals = useMemo(() => {
    const now = new Date();
    const query = searchQuery.toLowerCase();

    // 🚨 2. กรองข้อมูลตามคำค้นหา (Search) ก่อนนำไปแยกหมวดหมู่
    const filteredChemicals = chemicals.filter((c: any) => {
      const matchName = c.name?.toLowerCase().includes(query);
      const matchCode = c.code?.toLowerCase().includes(query);
      return matchName || matchCode;
    });

    // ใช้ข้อมูลที่กรองแล้ว (filteredChemicals) มาแยกวันหมดอายุ
    const expired = filteredChemicals.filter((c: any) => new Date(c.expiresAt) < now);
    const valid = filteredChemicals.filter((c: any) => new Date(c.expiresAt) >= now);

    const sortFn = (a: any, b: any) => {
      // เงื่อนไขการจัดเรียงตามรหัสสารเคมี
      if (sortBy === "code") return (a.code || "").localeCompare(b.code || "");
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "dateAsc") return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      if (sortBy === "dateDesc") return new Date(b.expiresAt).getTime() - new Date(a.expiresAt).getTime();
      if (sortBy === "createdDesc") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === "createdAsc") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return 0;
    };

    return {
      expired: expired.sort(sortFn),
      valid: valid.sort(sortFn),
      totalFiltered: filteredChemicals.length // เก็บจำนวนที่กรองได้ไว้โชว์
    };
  }, [chemicals, sortBy, searchQuery]); // 🚨 3. เพิ่ม searchQuery เข้าไปใน dependency array

  const handleDelete = async (id: string) => {
    if (!confirm("คุณแน่ใจหรือไม่ที่จะลบรายการนี้?")) return;
    const res = await fetch(`/api/chemicals/${id}`, { method: "DELETE" });
    if (res.ok) fetchChemicals();
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.userInfo}>
          <h1>🧪 Inventory Management</h1>
          <p>User: <strong>{session?.user?.name}</strong> <span className={styles.roleBadge}>{userRole}</span></p>
        </div>

        {/* ซ่อนปุ่ม Add Chemical สำหรับ Role 'user' (แสดงเฉพาะ admin, manager) */}
        {userRole !== "user" && (
          <Link href="/chemicals/new" className={styles.addBtn}>+ Add Chemical เพิ่มสารเคมี</Link>
        )}
      </div>

      <div className={styles.toolbar} style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
        
        {/* 🚨 4. เพิ่มช่องค้นหา (Search Box) */}
        <div style={{ flex: '1 1 250px' }}>
          <input
            type="text"
            placeholder="🔍 ค้นหาชื่อ หรือ รหัสสารเคมี..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '10px 15px', 
              borderRadius: '8px', 
              border: '1px solid #cbd5e1',
              fontSize: '1rem',
              outline: 'none'
            }}
          />
        </div>

        <div className={styles.filterGroup}>
          <label style={{ fontWeight: 'bold', color: '#4b5563', marginRight: '10px' }}>Sort by:</label>
          <select
            className={styles.select}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <optgroup label="วันหมดอายุ">
              <option value="dateAsc">📅 ใกล้หมดอายุที่สุด</option>
              <option value="dateDesc">📅 วันหมดอายุไกลที่สุด</option>
            </optgroup>
            <optgroup label="ลำดับการเพิ่ม">
              <option value="createdDesc">🆕 เพิ่มล่าสุด</option>
              <option value="createdAsc">⏳ รายการเก่าสุด</option>
            </optgroup>
            <optgroup label="ชื่อและรหัส">
              <option value="code">🔢 รหัสสารเคมี A-Z</option>
              <option value="name">🔤 ชื่อสารเคมี A-Z</option>
            </optgroup>
          </select>
        </div>
        
        <div style={{ marginLeft: 'auto', fontWeight: '600', color: '#7c3aed', whiteSpace: 'nowrap' }}>
          Count: {sortedChemicals.totalFiltered}
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center' }}>กำลังโหลด...</p>
      ) : (
        <div className={styles.grid}>
          {sortedChemicals.expired.length > 0 && (
            <>
              <div className={styles.sectionTitle}>⚠️ หมดอายุแล้ว ({sortedChemicals.expired.length})</div>
              {sortedChemicals.expired.map((chem: any) => (
                <ChemicalCard key={chem.id} chem={chem} onDelete={handleDelete} isExpired={true} userRole={userRole} />
              ))}
            </>
          )}

          {sortedChemicals.valid.length > 0 && (
            <>
              <div className={styles.sectionTitle}>✅ สามารถใช้งานได้ ({sortedChemicals.valid.length})</div>
              {sortedChemicals.valid.map((chem: any) => (
                <ChemicalCard key={chem.id} chem={chem} onDelete={handleDelete} isExpired={false} userRole={userRole} />
              ))}
            </>
          )}

          {/* 🚨 5. เปลี่ยนข้อความเมื่อหาไม่เจอ */}
          {sortedChemicals.totalFiltered === 0 && (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2rem', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b' }}>
              {searchQuery ? `ไม่พบข้อมูลสารเคมีที่ตรงกับ "${searchQuery}"` : "ไม่พบข้อมูลสารเคมีในระบบ"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ChemicalCard({ chem, onDelete, isExpired, userRole }: any) {
  return (
    <div className={styles.card} style={isExpired ? { border: '1px solid #fee2e2' } : {}}>
      <div className={styles.imagePlaceholder}>
        {chem.imageUrl ? <img src={chem.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : "🧪"}
      </div>
      <div className={styles.cardContent}>

        {/* เพิ่มส่วนแสดงรหัสสารเคมีตรงนี้ */}
        {chem.code && (
          <span style={{ display: 'inline-block', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', color: '#475569', marginBottom: '8px', border: '1px solid #e2e8f0' }}>
            🏷️ {chem.code}
          </span>
        )}

        <h3 style={isExpired ? { color: '#dc2626', marginTop: 0 } : { marginTop: 0 }}>{chem.name}</h3>
        <p className={styles.details}>📍 พื้นที่จัดเก็บ: {chem.location}</p>
        <div className={`${styles.expiryBox} ${isExpired ? styles.expired : styles.valid}`}>
          {isExpired ? "🔴 หมดอายุแล้ว" : "🟢 ใช้งานได้"}
          <br />
          <small>{new Date(chem.expiresAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</small>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '1rem', gap: '2px' }}>
          <span style={{ fontSize: '1rem', color: '#000000' }}>รหัสสารเคมี: {chem.code || "-"}</span>
          {/* ป้องกัน error หากคุณไม่มีฟิลด์ status ในตาราง (ผมดักเผื่อไว้ให้ครับ) */}
          <span style={{ fontSize: '1rem', color: '#000000' }}>สถานะ: {chem.status || "ปกติ"}</span>
          <span style={{ fontSize: '1rem', color: '#000000' }}>เพิ่มเมื่อ: {new Date(chem.createdAt).toLocaleDateString('th-TH')}</span>
        </div>

        <div className={styles.cardFooter}>
          <div style={{ display: 'flex', gap: '10px', width: '100%' }}>

            {userRole !== "user" && (
              <Link
                href={`/chemicals/edit/${chem.id}`}
                className={styles.editBtn}
                style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}
              >
                ✏️ Edit
              </Link>
            )}

            {userRole !== "user" &&  (
              <button
                onClick={() => onDelete(chem.id)}
                className={styles.deleteBtn}
                style={{ flex: 1 }}
              >
                🗑️ Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}