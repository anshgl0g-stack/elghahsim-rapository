import React, { useMemo } from "react";
import { t } from "../i18n.js";

function downloadCsv(csv, filename) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function LogsTab({ logs, filterIp, setFilterIp, filterAction, setFilterAction, lang }) {
  const filteredLogs = useMemo(() => {
    return logs.filter(l => {
      const matchIp = !filterIp || (l.ip || "").includes(filterIp);
      const matchAction = !filterAction || (l.action || "").toLowerCase().includes(filterAction.toLowerCase());
      return matchIp && matchAction;
    });
  }, [logs, filterIp, filterAction]);

  function exportLogsCsv() {
    const headers = ["username", "ip", "user_agent", "path", "action", "created_at"];
    const rows = filteredLogs.map(l => [
      l.username || l.email || (lang === "ar" ? "زائر" : "guest"),
      l.ip || "",
      (l.user_agent || "").slice(0, 100),
      l.path || "",
      l.action || "",
      l.created_at ? new Date(l.created_at).toISOString() : ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadCsv(csv, "logs.csv");
  }

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>📋 {lang === "ar" ? "سجل الزيارات" : "Visit Logs"}</h1>
        </div>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
          <input
            type="text"
            className="search"
            placeholder={lang === "ar" ? "فلتر بالـ IP..." : "Filter by IP..."}
            value={filterIp}
            onChange={e => setFilterIp(e.target.value)}
            style={{ maxWidth: "200px" }}
          />
          <input
            type="text"
            className="search"
            placeholder={lang === "ar" ? "فلتر بالإجراء (login, quiz, ...)" : "Filter by action..."}
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            style={{ maxWidth: "250px" }}
          />
          <button className="btn btn-primary" onClick={exportLogsCsv}>
            📥 {lang === "ar" ? "تصدير CSV" : "Export CSV"}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === "ar" ? "المستخدم" : "User"}</th>
                <th>IP</th>
                <th>{lang === "ar" ? "User Agent" : "User Agent"}</th>
                <th>{lang === "ar" ? "المسار" : "Path"}</th>
                <th>{lang === "ar" ? "الإجراء" : "Action"}</th>
                <th>{lang === "ar" ? "الوقت" : "Time"}</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>{lang === "ar" ? "لا توجد سجلات" : "No logs"}</td></tr>
              ) : (
                filteredLogs.map(l => (
                  <tr key={l.id}>
                    <td>{l.username || l.email || (lang === "ar" ? "زائر" : "guest")}</td>
                    <td><code>{l.ip || "-"}</code></td>
                    <td style={{ maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><code style={{ fontSize: ".75rem" }}>{(l.user_agent || "-").slice(0, 120)}</code></td>
                    <td><code>{l.path || "-"}</code></td>
                    <td>{l.action || "-"}</td>
                    <td>{l.created_at ? new Date(l.created_at).toLocaleString() : "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ marginTop: ".5rem" }}>{lang === "ar" ? `عرض ${filteredLogs.length} من ${logs.length} سجل` : `Showing ${filteredLogs.length} of ${logs.length} logs`}</p>
      </section>
    </div>
  );
}