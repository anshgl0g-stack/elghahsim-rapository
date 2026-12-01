import React, { useEffect, useState } from "react";

export default function AdminPage({ api, lang, user }) {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let on = true;
    async function load() {
      try {
        const [u, l] = await Promise.all([api.adminUsers(), api.adminLogs(300)]);
        if (!on) return;
        setUsers(u.users || []);
        setLogs(l.logs || []);
      } catch (e) {
        if (on) setErr(e.message);
      } finally {
        if (on) setLoading(false);
      }
    }
    load();
    return () => { on = false; };
  }, [api]);

  if (loading) return <div className="card"><p>...</p></div>;
  if (err) return <div className="card"><h2>Admin</h2><p className="form-error">{err}</p></div>;

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>🔒 {lang === "ar" ? "لوحة elghashim السرية" : "elghashim Secret Panel"}</h1>
          <p>{lang === "ar" ? "الحسابات المسجلة وعناوين IP وسجل الزيارات." : "Registered accounts, IPs, and visit logs."}</p>
        </div>
      </section>

      <section className="card">
        <h2>{lang === "ar" ? "المستخدمون" : "Users"} ({users.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{lang === "ar" ? "المستخدم" : "Username"}</th>
                <th>{lang === "ar" ? "الاسم" : "Name"}</th>
                <th>Email</th>
                <th>{lang === "ar" ? "الدور" : "Role"}</th>
                <th>{lang === "ar" ? "مزود" : "Provider"}</th>
                <th>{lang === "ar" ? "آخر IP" : "Last IP"}</th>
                <th>{lang === "ar" ? "آخر ظهور" : "Last seen"}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username || "-"}</td>
                  <td>{u.name || "-"}</td>
                  <td>{u.email || "-"}</td>
                  <td>{u.role}</td>
                  <td>{u.provider}</td>
                  <td><code>{u.last_ip || "-"}</code></td>
                  <td>{u.last_seen ? new Date(u.last_seen).toLocaleString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>{lang === "ar" ? "سجل الزيارات" : "Visit Logs"} ({logs.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === "ar" ? "الوقت" : "Time"}</th>
                <th>{lang === "ar" ? "المستخدم" : "User"}</th>
                <th>IP</th>
                <th>{lang === "ar" ? "الإجراء" : "Action"}</th>
                <th>{lang === "ar" ? "المسار" : "Path"}</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{l.created_at ? new Date(l.created_at).toLocaleString() : "-"}</td>
                  <td>{l.username || l.email || (lang === "ar" ? "زائر" : "guest")}</td>
                  <td><code>{l.ip || "-"}</code></td>
                  <td>{l.action || "-"}</td>
                  <td>{l.path || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
