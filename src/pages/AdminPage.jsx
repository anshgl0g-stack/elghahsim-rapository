// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import { DashboardTab } from "./DashboardTab.jsx";
import { UsersTab } from "./UsersTab.jsx";
import { LogsTab } from "./LogsTab.jsx";
import { AlertsTab } from "./AlertsTab.jsx";
import { PremiumRequestsTab } from "./PremiumRequestsTab.jsx";

export default function AdminPage({ api, lang, user }) {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchUser, setSearchUser] = useState("");
  const [filterIp, setFilterIp] = useState("");
  const [filterAction, setFilterAction] = useState("");

  useEffect(() => {
    let on = true;
    async function checkAuth() {
      try {
        const me = await api.me();
        if (!on) return;
        if (!me.user || me.user.role !== "admin") {
          window.location.href = "/";
          return;
        }
        await loadData();
      } catch (e) {
        if (on) {
          window.location.href = "/";
        }
      }
    }
    checkAuth();
    return () => { on = false; };
  }, [api]);

  async function loadData() {
    setLoading(true);
    setErr(null);
    try {
      const [u, l] = await Promise.all([
        api.adminUsers(),
        api.adminLogs(200)
      ]);
      setUsers(u.users || []);
      setLogs(l.logs || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="card" style={{ textAlign: "center", padding: "3rem" }}><div className="spinner" style={{ margin: "0 auto 1rem" }}/><p>جاري التحميل...</p></div>;
  if (err) return <div className="card"><h2>⚠️ Error</h2><p className="form-error">{err}</p></div>;

  const tabs = [
    { id: "dashboard", label: "📊 " + (lang === "ar" ? "لوحة التحكم" : "Dashboard") },
    { id: "users", label: "👥 " + (lang === "ar" ? "المستخدمون" : "Users") },
    { id: "premium-requests", label: "💳 " + (lang === "ar" ? "طلبات Premium" : "Premium Requests") },
    { id: "logs", label: "📋 " + (lang === "ar" ? "السجلات" : "Logs") },
    { id: "alerts", label: "⚠️ " + (lang === "ar" ? "التنبيهات" : "Alerts") },
  ];

  return (
    <div className="page" dir="rtl">
      <div className="tabs" style={{ marginBottom: "1rem" }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "dashboard" && <DashboardTab users={users} logs={logs} lang={lang} />}
      {activeTab === "users" && <UsersTab users={users} searchUser={searchUser} setSearchUser={setSearchUser} filterIp={filterIp} setFilterIp={setFilterIp} lang={lang} />}
      {activeTab === "premium-requests" && <PremiumRequestsTab api={api} lang={lang} />}
      {activeTab === "logs" && <LogsTab logs={logs} filterIp={filterIp} setFilterIp={setFilterIp} filterAction={filterAction} setFilterAction={setFilterAction} lang={lang} />}
      {activeTab === "alerts" && <AlertsTab logs={logs} lang={lang} />}
    </div>
  );
}