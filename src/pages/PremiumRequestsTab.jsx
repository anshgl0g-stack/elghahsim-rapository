import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import { api } from "../api.js";

function downloadCsv(csv, filename) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PremiumRequestsTab({ api, lang }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    loadRequests();
  }, [api]);

  async function loadRequests() {
    setLoading(true);
    setErr(null);
    try {
      const res = await api.adminPremiumRequests();
      setRequests(res.requests || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyRequest(code) {
    try {
      await api.verifyPremium(code);
      await loadRequests();
      alert(lang === "ar" ? "تم تأكيد الطلب بنجاح" : "Request verified successfully");
    } catch (e) {
      alert(e.message);
    }
  }

  async function rejectRequest(code) {
    try {
      await api.rejectPremiumRequest(code);
      await loadRequests();
      alert(lang === "ar" ? "تم رفض الطلب" : "Request rejected");
    } catch (e) {
      alert(e.message);
    }
  }

  function exportRequestsCsv() {
    const headers = ["username", "code", "plan", "status", "created_at"];
    const rows = requests.map(r => [
      r.username || "",
      r.code || "",
      r.plan || "",
      r.status || "",
      r.created_at ? new Date(r.created_at).toISOString() : ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadCsv(csv, "premium_requests.csv");
  }

  if (loading) return <div className="card" style={{ textAlign: "center", padding: "3rem" }}><div className="spinner" style={{ margin: "0 auto 1rem" }}/><p>جاري التحميل...</p></div>;
  if (err) return <div className="card"><h2>⚠️ Error</h2><p className="form-error">{err}</p></div>;

  const pendingRequests = requests.filter(r => r.status === "pending");

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>💳 {lang === "ar" ? "طلبات Premium" : "Premium Requests"}</h1>
        </div>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={exportRequestsCsv}>
            📥 {lang === "ar" ? "تصدير CSV" : "Export CSV"}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === "ar" ? "اسم المستخدم" : "Username"}</th>
                <th>{lang === "ar" ? "الكود" : "Code"}</th>
                <th>{lang === "ar" ? "الخطة" : "Plan"}</th>
                <th>{lang === "ar" ? "الحالة" : "Status"}</th>
                <th>{lang === "ar" ? "التاريخ" : "Date"}</th>
                <th>{lang === "ar" ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {pendingRequests.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>{lang === "ar" ? "لا توجد طلبات معلقة" : "No pending requests"}</td></tr>
              ) : (
                pendingRequests.map(r => (
                  <tr key={r.id}>
                    <td>{r.username || "-"}</td>
                    <td><code>{r.code || "-"}</code></td>
                    <td><span className="badge" style={{ background: r.plan === "yearly" ? "rgba(247,185,40,.2)" : "rgba(59,130,246,.2)", color: r.plan === "yearly" ? "var(--premium)" : "var(--accent)" }}>{r.plan === "yearly" ? (lang === "ar" ? "سنوي" : "Yearly") : (lang === "ar" ? "شهري" : "Monthly")}</span></td>
                    <td><span className="badge" style={{ background: "rgba(247,185,40,.2)", color: "var(--premium)" }}>{lang === "ar" ? "معلق" : "Pending"}</span></td>
                    <td>{r.created_at ? new Date(r.created_at).toLocaleString() : "-"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "0.85rem" }} onClick={() => verifyRequest(r.code)}>
                          {lang === "ar" ? "تأكيد" : "Verify"}
                        </button>
                        <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.85rem" }} onClick={() => { if (confirm(lang === "ar" ? "هل تريد رفض هذا الطلب؟" : "Reject this request?")) rejectRequest(r.code); }}>
                          {lang === "ar" ? "رفض" : "Reject"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ marginTop: ".5rem" }}>{lang === "ar" ? `إجمالي الطلبات المعلقة: ${pendingRequests.length}` : `Pending requests: ${pendingRequests.length}`}</p>
      </section>
    </div>
  );
}

export default PremiumRequestsTab;