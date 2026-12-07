// src/components/Skeleton.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Skeleton loaders with shimmer animation.

import React from "react";

const CSS = `
.skeleton { background: linear-gradient(90deg, var(--bg-card) 25%, var(--bg-hover) 50%, var(--bg-card) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: var(--radius); }
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
.skeleton-text { height: 1rem; margin-bottom: 8px; border-radius: 4px; }
.skeleton-text:last-child { width: 70%; }
.skeleton-title { height: 1.5rem; width: 60%; margin-bottom: 16px; border-radius: 4px; }
.skeleton-card { padding: 20px; }
.skeleton-avatar { width: 48px; height: 48px; border-radius: 50%; }
.skeleton-button { height: 44px; width: 100%; max-width: 200px; border-radius: var(--radius); }
.skeleton-image { aspect-ratio: 16/9; border-radius: var(--radius-lg); }
.skeleton-list-item { display: flex; gap: 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border); }
.skeleton-list-item:last-child { border-bottom: none; }
`;

export function SkeletonText({ lines = 3, className = "" }) {
  return (
    <>
      <style>{CSS}</style>
      <div className={className}>
        <div className="skeleton skeleton-title" />
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="skeleton skeleton-text" style={{ width: i === lines - 1 ? "70%" : "100%" }} />
        ))}
      </div>
    </>
  );
}

export function SkeletonCard({ className = "" }) {
  return (
    <>
      <style>{CSS}</style>
      <div className={`skeleton skeleton-card ${className}`}>
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" style={{ width: "80%" }} />
        <div className="skeleton skeleton-text" style={{ width: "60%", marginTop: "16px" }} />
      </div>
    </>
  );
}

export function SkeletonLessonCard({ className = "" }) {
  return (
    <>
      <style>{CSS}</style>
      <div className={`skeleton skeleton-card ${className}`} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="skeleton" style={{ height: "160px", borderRadius: "var(--radius-lg)" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div className="skeleton skeleton-title" style={{ width: "80%" }} />
          <div className="skeleton skeleton-text" style={{ width: "100%" }} />
          <div className="skeleton skeleton-text" style={{ width: "70%" }} />
          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <div className="skeleton" style={{ width: "80px", height: "28px", borderRadius: "999px" }} />
            <div className="skeleton" style={{ width: "80px", height: "28px", borderRadius: "999px" }} />
            <div className="skeleton" style={{ width: "80px", height: "28px", borderRadius: "999px" }} />
          </div>
        </div>
      </div>
    </>
  );
}

export function SkeletonLessonList({ count = 4 }) {
  return (
    <>
      <style>{CSS}</style>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonLessonCard key={i} />
        ))}
      </div>
    </>
  );
}

export function SkeletonQuiz({ questions = 3 }) {
  return (
    <>
      <style>{CSS}</style>
      <div className="skeleton skeleton-card" style={{ minHeight: "400px" }}>
        <div className="skeleton" style={{ height: "8px", borderRadius: "999px", marginBottom: "24px", width: "40%" }} />
        <div className="skeleton skeleton-title" style={{ marginBottom: "24px" }} />
        {Array.from({ length: questions }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: "56px", borderRadius: "10px", marginBottom: "12px" }} />
        ))}
      </div>
    </>
  );
}