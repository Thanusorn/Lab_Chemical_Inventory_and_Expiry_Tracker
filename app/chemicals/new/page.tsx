//app/chemicals/new/page.tsx
"use client";

import { useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase"; 
import styles from "./NewChemical.module.css";

export default function NewChemicalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // State สำหรับจัดการรูปภาพ
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // 🚨 1. เพิ่ม code ลงใน State
  const [formData, setFormData] = useState({
    code: "", // <-- เพิ่มตรงนี้
    name: "",
    location: "",
    expiresAt: "",
  });

  // จัดการการเลือกรูปภาพและแสดง Preview
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalImageUrl = "";

      // --- ขั้นตอนที่ 1: อัปโหลดรูปภาพไปยัง Supabase Storage ---
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}-${Date.now()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('chemical-images') 
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chemical-images')
          .getPublicUrl(filePath);
        
        finalImageUrl = publicUrl;
      }

      // --- ขั้นตอนที่ 2: ส่งข้อมูลไปยัง API ของคุณ ---
      const res = await fetch("/api/chemicals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: formData.code, // 🚨 2. ส่งรหัสสารเคมีไปให้ API
          name: formData.name,
          location: formData.location,
          expiresAt: formData.expiresAt,
          imageUrl: finalImageUrl, 
          importedAt: new Date().toISOString(), 
        }),
      });

      if (res.ok) {
        router.push("/chemicals");
        router.refresh();
      } else {
        const errorData = await res.json();
        alert(`เกิดข้อผิดพลาด: ${errorData.error || "ไม่สามารถบันทึกข้อมูลได้"}`);
      }
    } catch (error: any) {
      alert(`ข้อผิดพลาด: ${error.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>
          <span>➕</span> เพิ่มสารเคมีใหม่
        </h2>
        <p className={styles.subtitle}>กรอกข้อมูลสารเคมีเพื่อบันทึกเข้าสู่ระบบจัดการคลัง</p>

        <form onSubmit={handleSubmit}>
          
          {/* ส่วนอัปโหลดรูปภาพ */}
          <div className={styles.formGroup}>
            <label className={styles.label}>รูปภาพสารเคมี (Optional)</label>
            <div className={styles.imageUploadContainer}>
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className={styles.imagePreview} />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <span>📸</span>
                  <p>คลิกเพื่อเลือกรูปภาพ</p>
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

          {/* 🚨 3. เพิ่มช่องกรอก รหัสสารเคมี */}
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
            <label className={styles.label}>ชื่อสารเคมี (Chemical Name)</label>
            <input
              type="text"
              className={styles.input}
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="เช่น Sulfuric Acid, Ethanol"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>สถานที่จัดเก็บ (Location)</label>
            <input
              type="text"
              className={styles.input}
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="เช่น ตู้ A1, ชั้นวางที่ 4"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>วันหมดอายุ (Expiry Date)</label>
            <label className={styles.label2}>กรุณาใส่ เดือน-วัน-ปีคริสต์ศักราช (เช่น 12-31-2025)</label>
            <input
              type="date"
              className={styles.input}
              required
              value={formData.expiresAt}
              onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            />
          </div>

          <div className={styles.buttonGroup}>
            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? "⏳ กำลังบันทึก..." : "บันทึกเข้าสู่ระบบ"}
            </button>
            <Link href="/chemicals" className={styles.cancelBtn}>
              ยกเลิก
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}