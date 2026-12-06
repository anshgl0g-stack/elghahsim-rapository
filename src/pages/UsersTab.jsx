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

export function UsersTab({ users, searchUser, setSearchUser, filterIp, setFilterIp, lang }) {
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchSearch = !searchUser || (u.username || "").toLowerCase().includes(searchUser.toLowerCase()) || (u.email || "").toLowerCase().includes(searchUser.toLowerCase());
      const matchIp = !filterIp || (u.last_ip || "").includes(filterIp) || (u.reg_ip || "").includes(filterIp);
      return matchSearch && matchIp;
    });
  }, [users, searchUser, filterIp]);

  function exportUsersCsv() {
    const headers = ["username", "email", "role", "reg_ip", "last_ip", "last_seen", "created_at"];
    const rows = filteredUsers.map(u => [
      u.username || "",
      u.email || "",
      u.role || "",
      u.reg_ip || "",
      u.last_ip || "",
      u.last_seen ? new Date(u.last_seen).toISOString() : "",
      u.created_at ? new Date(u.created_at).toISOString() : ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadCsv(csv, "users.csv");
  }

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>👥 {t(lang, "navAdmin")} - {lang === "ar" ? "المستخدمون" : "Users"}</h1>
        </div>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
          <input
            type="text"
            className="search"
            placeholder={lang === "ar" ? "ابحث بالاسم أو الإيميل..." : "Search by username or email..."}
            value={searchUser}
            onChange={e => setSearchUser(e.target.value)}
            style={{ maxWidth: "300px" }}
          />
          <input
            type="text"
            className="search"
            placeholder={lang === "ar" ? "فلتر بالـ IP..." : "Filter by IP..."}
            value={filterIp}
            onChange={e => setFilterIp(e.target.value)}
            style={{ maxWidth: "200px" }}
          />
          <button className="btn btn-primary" onClick={exportUsersCsv}>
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
                <th>Email</th>
                <th>{lang === "ar" ? "الدور" : "Role"}</th>
                <th>{lang === "ar" ? "IP التسجيل" : "Reg IP"}</th>
                <th>{lang === "ar" ? "آخر IP" : "Last IP"}</th>
                <th>{lang === "ar" ? "آخر ظهور" : "Last Seen"}</th>
                <th>{lang === "ar" ? "تاريخ الإنشاء" : "Created At"}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>{lang === "ar" ? "لا توجد نتائج" : "No results"}</td></tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>{u.username || "-"}</td>
                    <td>{u.email || "-"}</td>
                    <td><span className="badge" style={{ background: u.role === "admin" ? "rgba(243,66,95,.18)" : "rgba(49,162,76,.18)", color: u.role === "admin" ? "var(--red)" : "var(--green)" }}>{u.role || "user"}</span></td>
                    <td><code>{u.reg_ip || "-"}</code></td>
                    <td><code>{u.last_ip || "-"}</code></td>
                    <td>{u.last_seen ? new Date(u.last_seen).toLocaleString() : "-"}</td>
                    <td>{u.created_at ? new Date(u.created_at).toLocaleString() : "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ marginTop: ".5rem" }}>{lang === "ar" ? `إجمالي: ${filteredUsers.length} من ${users.length}` : `Showing ${filteredUsers.length} of ${users.length}`}</p>
      </section>
    </div>
  );
}