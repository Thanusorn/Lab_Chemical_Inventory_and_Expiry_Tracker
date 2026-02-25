//app/chemicals/edit/[id]/page.tsx
"use client";

import { useState, useEffect, ChangeEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react"; 
import Link from "next/link";
import { supabase } from "../../../lib/supabase"; 
import styles from "../../new/NewChemical.module.css"; 

export default function EditChemicalPage() {
  const { data: session, status } = useSession(); 
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  // 🚨 1. เพิ่ม code เข้าไปใน State
  const [formData, setFormData] = useState({
    code: "", // <-- เพิ่มตรงนี้
    name: "",
    location: "",
    expiresAt: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      const userRole = (session?.user as any)?.role;
      if (userRole === "user") {
        alert("คุณไม่มีสิทธิ์แก้ไขข้อมูล");
        router.push("/chemicals");
        return;
      }
      
      fetchChemical();
    }
  }, [status, session, router, id]);

  const fetchChemical = async () => {
    try {
      const res = await fetch(`/api/chemicals/${id}`);
      if (res.ok) {
        const data = await res.json();
        const formattedDate = data.expiresAt ? data.expiresAt.split("T")[0] : "";
        
        // 🚨 2. ดึงรหัสเดิมมาแสดง (ถ้าของเก่าไม่มีให้เป็นค่าว่าง)
        setFormData({
          code: data.code || "", // <-- เพิ่มตรงนี้
          name: data.name,
          location: data.location,
          expiresAt: formattedDate,
        });
        
        if (data.imageUrl) {
          setPreviewUrl(data.imageUrl);
          setExistingImageUrl(data.imageUrl);
        }
      } else {
        alert("ไม่พบข้อมูลสารเคมีนี้");
        router.push("/chemicals");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);

    try {
      let finalImageUrl = existingImageUrl;

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}-${Date.now()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('chemical-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chemical-images')
          .getPublicUrl(filePath);
        
        finalImageUrl = publicUrl;
      }

      const res = await fetch(`/api/chemicals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: formData.code, // 🚨 3. ส่งรหัสที่ถูกแก้ไขไปอัปเดต
          name: formData.name,
          location: formData.location,
          expiresAt: formData.expiresAt,
          imageUrl: finalImageUrl,
        }),
      });

      if (res.ok) {
        router.push("/chemicals");
        router.refresh(); 
      } else {
        const errorData = await res.json();
        alert(`เกิดข้อผิดพลาด: ${errorData.error || "ไม่สามารถอัปเดตข้อมูลได้"}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  if (status === "loading" || loading) {
    return <div className={styles.container}>กำลังตรวจสอบสิทธิ์และโหลดข้อมูล...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>
          <span>✏️</span> แก้ไขข้อมูลสารเคมี 
          <small style={{ fontSize: '0.9rem', color: '#64748b', display: 'block', marginTop: '5px' }}>
            โดยสิทธิ์: {(session?.user as any)?.role}
          </small>
        </h2>
        <form onSubmit={handleSubmit}>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>รูปภาพสารเคมี</label>
            <div className={styles.imageUploadContainer}>
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className={styles.imagePreview} />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <span>📸</span>
                  <p>คลิกเพื่อเปลี่ยนรูปภาพ</p>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange}
                className={styles.fileInput}
              />
            </div>
          </div>

          {/* 🚨 4. เพิ่มช่องแก้ไขรหัสสารเคมี */}
          <div className={styles.formGroup}>
            <label className={styles.label}>รหัสสารเคมี (Chemical Code)</label>
            <input
              type="text"
              className={styles.input}
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="เช่น CHM-001, LAB-A01"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>ชื่อสารเคมี</label>
            <input
              type="text"
              className={styles.input}
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>สถานที่จัดเก็บ</label>
            <input
              type="text"
              className={styles.input}
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>วันหมดอายุ</label>
            <input
              type="date"
              className={styles.input}
              required
              value={formData.expiresAt}
              onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            />
          </div>

          <div className={styles.buttonGroup}>
            <button type="submit" disabled={updating} className={styles.submitBtn}>
              {updating ? "⏳ กำลังบันทึก..." : "อัปเดตข้อมูล"}
            </button>
            <Link href="/chemicals" className={styles.cancelBtn}>ยกเลิก</Link>
          </div>
        </form>
      </div>
    </div>
  );
}