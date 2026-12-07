import React, { useEffect, useState } from "react";
import { getAllLessons, deleteLesson } from "../utils/offlineDB.js";
import { t } from "../i18n.js";

export default function OfflinePage({ user, lang }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user?.is_premium) return;
    getAllLessons().then((data) => { 
      setLessons(data.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))); 
      setLoading(false); 
    });
  }, [user?.is_premium]);

  const filteredLessons = lessons.filter(l => 
    (l.title?.ar || l.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.title?.en || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalSize = lessons.reduce((sum, l) => sum + (l.size || 0), 0);
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDelete = async (id) => {
    const t = { ar: "هل تريد حذف هذا الدرس من الجهاز؟", en: "Delete this lesson from device?" }[lang] || "Delete this lesson from device?";
    if (!confirm(t)) return;
    await deleteLesson(id);
    setLessons(prev => prev.filter(l => l.id !== id));
  };

  if (loading) return <div className="page" dir={lang === "ar" ? "rtl" : "ltr"} style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><div className="spinner" /></div>;

  return (
    <div className="page" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, marginBottom: "8px", background: "linear-gradient(135deg, var(--text-primary), var(--accent))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          📥 {lang === "ar" ? "مكتبة Offline" : "Offline Library"}
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          {lang === "ar" ? "دروسك المحملة — متاحة بدون إنترنت" : "Your downloaded lessons — available without internet"}
        </p>
        <div className="card" style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", padding: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--warning)" }}>
            <span style={{ fontSize: "1.5rem" }}>💾</span>
            <div>
              <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{formatSize(totalSize)}</div>
              <div style={{ fontSize: ".8rem", color: "var(--text-muted)" }}>{lang === "ar" ? "مستخدم من 50 MB" : "of 50 MB used"}</div>
            </div>
          </div>
          <div style={{ flex: 1, height: "8px", background: "var(--bg-hover)", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.min(100, (totalSize / (50 * 1024 * 1024)) * 100)}%`, background: "linear-gradient(90deg, var(--warning), var(--premium))", borderRadius: "999px", transition: "width 0.3s" }} />
          </div>
        </div>
      </header>

      <div className="card" style={{ marginBottom: "24px" }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={lang === "ar" ? "🔍 ابحث في الدروس المحملة..." : "🔍 Search downloaded lessons..."}
          style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius)", border: "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", outline: "none" }}
        />
      </div>

      {filteredLessons.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: "4rem", marginBottom: "16px" }}>📦</div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "8px" }}>
            {lang === "ar" ? "مفيش دروس محملة" : "No downloaded lessons"}
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
            {lang === "ar" ? "اذهب لأي درس واضغط ⬇ تحميل للـ offline" : "Go to any lesson and press ⬇ Download for offline"}
          </p>
          <a href="#/chapters" className="btn btn-primary" style={{ textDecoration: "none" }}>
            {lang === "ar" ? "📚 تصفح الدروس" : "📚 Browse Lessons"}
          </a>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {filteredLessons.map((lesson) => (
            <div key={lesson.id} className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>
                    {lesson.title?.ar || lesson.title?.en || lesson.title}
                  </h3>
                  <p style={{ fontSize: ".8rem", color: "var(--text-muted)" }}>
                    {lang === "ar" ? "تم التحميل:" : "Downloaded:"} {new Date(lesson.downloadedAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US")}
                  </p>
                </div>
                <span style={{ fontSize: ".8rem", color: "var(--text-muted)" }}>{formatSize(lesson.size || 0)}</span>
              </div>
              <button
                onClick={() => handleDelete(lesson.id)}
                style={{ alignSelf: "flex-end", padding: "8px 16px", borderRadius: "8px", background: "transparent", border: "1px solid var(--error)", color: "var(--error)", fontSize: ".85rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                onMouseOver={e => e.target.style.background = "var(--error-bg)"}
                onMouseOut={e => e.target.style.background = "transparent"}
              >
                🗑️ {lang === "ar" ? "حذف" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}