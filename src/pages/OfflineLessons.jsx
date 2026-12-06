import React, { useEffect, useState } from "react";
import { getAllLessons, deleteLesson } from "../utils/offlineDB";

export default function OfflineLessons() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllLessons().then((data) => { setLessons(data.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))); setLoading(false); });
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("هل تريد حذف هذا الدرس من الجهاز؟")) return;
    await deleteLesson(id);
    setLessons((prev) => prev.filter((l) => l.id !== id));
  };

  if (loading) return <div>جاري التحميل...</div>;

  return (
    <div className="page" dir="rtl" style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h1>الدروس المحملة ({lessons.length})</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>هذه الدروس متاحة بدون إنترنت. يمكنك حذفها لتوفير مساحة.</p>
      {lessons.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>لا توجد دروس محملة. اذهب لأي درس واضغط "تحميل للـ offline".</div>
      ) : (
        <div style={{ display: "grid", gap: "12px" }}>
          {lessons.map((lesson) => (
            <div key={lesson.id} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "8px", padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ margin: "0 0 4px 0" }}>{lesson.title?.ar || lesson.title}</h3>
                <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>تم التحميل: {new Date(lesson.downloadedAt).toLocaleDateString("ar-EG")}</p>
              </div>
              <button onClick={() => handleDelete(lesson.id)} style={{ background: "transparent", border: "1px solid var(--error)", color: "var(--error)", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>حذف</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}