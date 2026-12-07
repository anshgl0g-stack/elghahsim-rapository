import React from "react";

export default function NotFound() {
  return (
    <div className="page" dir="rtl" style={{ 
      maxWidth: "500px", 
      margin: "0 auto", 
      padding: "60px 20px", 
      textAlign: "center" 
    }}>
      <h1 style={{ 
        fontSize: "8rem", 
        fontWeight: 800, 
        color: "var(--accent)", 
        marginBottom: "16px",
        lineHeight: 1
      }}>404</h1>
      <p style={{ 
        fontSize: "1.5rem", 
        color: "var(--text-secondary)", 
        marginBottom: "32px" 
      }}>
        الصفحة مش موجودة
      </p>
      <a 
        href="#/" 
        className="btn btn-primary"
        style={{ 
          display: "inline-flex", 
          alignItems: "center", 
          gap: "8px", 
          padding: "12px 24px",
          fontSize: "1rem"
        }}
      >
        ← ارجع للصفحة الرئيسية
      </a>
    </div>
  );
}