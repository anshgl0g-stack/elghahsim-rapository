import React, { useEffect, useRef, useState } from "react";
import { t } from "../i18n.js";

const CSS = `
.video-embed { position: relative; width: 100%; aspect-ratio: 16/9; border-radius: var(--radius-lg); overflow: hidden; background: var(--bg-secondary); }
.video-embed iframe { width: 100%; height: 100%; border: none; border-radius: var(--radius-lg); }
.video-progress { position: absolute; bottom: 0; left: 0; height: 4px; background: var(--accent); border-radius: 0 0 var(--radius-lg) var(--radius-lg); transition: width 0.3s ease; }
.video-not-watched { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: #fff; border-radius: var(--radius-lg); z-index: 10; padding: 20px; text-align: center; }
.video-not-watched-icon { font-size: 3rem; }
.video-not-watched-text { font-size: 1.1rem; font-weight: 600; }
.video-not-watched-subtext { font-size: 0.9rem; color: var(--text-muted); max-width: 300px; }
.video-watched-badge { position: absolute; top: 12px; right: 12px; background: var(--success); color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(16,185,129,0.4); z-index: 5; }
`;

export default function VideoEmbed({ lessonId, videoUrl, onComplete, lang = "ar" }) {
  const playerRef = useRef(null);
  const iframeRef = useRef(null);
  const [watched, setWatched] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);
  const [showNotWatched, setShowNotWatched] = useState(false);
  const playerInstanceRef = useRef(null);

  // Load watched status from localStorage
  useEffect(() => {
    if (lessonId) {
      const saved = localStorage.getItem(`video-watched-${lessonId}`);
      const savedProgress = localStorage.getItem(`video-progress-${lessonId}`);
      if (saved === "true") {
        setWatched(true);
      }
      if (savedProgress) {
        setProgress(parseFloat(savedProgress));
      }
    }
  }, [lessonId]);

  // Initialize YouTube Player
  useEffect(() => {
    if (!iframeRef.current || !window.YT || watched) return;

    const initPlayer = () => {
      if (iframeRef.current && window.YT) {
        playerInstanceRef.current = new window.YT.Player(iframeRef.current, {
          events: {
            onReady: (e) => {
              setPlayerReady(true);
              // If there's saved progress, seek to it
              if (progress > 0 && progress < 1) {
                e.target.seekTo(progress * e.target.getDuration(), true);
              }
            },
            onStateChange: (e) => {
              const state = e.data;
              // state: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
              if (state === window.YT.PlayerState.PLAYING) {
                setShowNotWatched(false);
              }
              if (state === window.YT.PlayerState.ENDED) {
                handleVideoComplete();
              }
              if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.PAUSED) {
                // Track progress periodically
                trackProgress();
              }
            }
          }
        });
        setPlayerReady(true);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      // Wait for YouTube API to be ready
      const checkReady = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkReady);
          initPlayer();
        }
      }, 100);
      return () => clearInterval(checkReady);
    }
  }, [lessonId, watched, progress]);

  const trackProgress = () => {
    if (!playerInstanceRef.current || !playerReady) return;
    try {
      const currentTime = playerInstanceRef.current.getCurrentTime();
      const duration = playerInstanceRef.current.getDuration();
      if (duration > 0) {
        const p = currentTime / duration;
        setProgress(p);
        localStorage.setItem(`video-progress-${lessonId}`, p.toString());
      }
    } catch (e) {
      // Player not ready yet
    }
  };

  const handleVideoComplete = () => {
    setWatched(true);
    localStorage.setItem(`video-watched-${lessonId}`, "true");
    localStorage.removeItem(`video-progress-${lessonId}`);
    if (onComplete) onComplete();
  };

  const handleBeforeUnload = () => {
    if (playerInstanceRef.current && playerReady && !watched) {
      try {
        const currentTime = playerInstanceRef.current.getCurrentTime();
        const duration = playerInstanceRef.current.getDuration();
        if (duration > 0) {
          const p = currentTime / duration;
          localStorage.setItem(`video-progress-${lessonId}`, p.toString());
        }
      } catch (e) {}
    }
  };

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [watched, playerReady]);

  // Extract video ID from URL
  const getVideoId = (url) => {
    if (!url) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const videoId = getVideoId(videoUrl);
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}` : null;

  if (!embedUrl) {
    return (
      <div className="video-embed" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📹</div>
          <p>{lang === "ar" ? "لا يوجد فيديو لهذا الدرس" : "No video available for this lesson"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="video-embed" style={{ position: "relative" }}>
      <style>{CSS}</style>
      <iframe
        ref={iframeRef}
        src={embedUrl}
        title="Lesson Video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
      <div className="video-progress" style={{ width: `${progress * 100}%` }} />
      
      {watched && (
        <div className="video-watched-badge">
          ✅ {lang === "ar" ? "تمت المشاهدة" : "Watched"}
        </div>
      )}

      {!watched && showNotWatched && (
        <div className="video-not-watched" onClick={() => setShowNotWatched(false)}>
          <div className="video-not-watched-icon">📹</div>
          <div className="video-not-watched-text">
            {lang === "ar" ? "يجب مشاهدة الفيديو كاملاً لفتح الكويز" : "You must watch the full video to unlock the quiz"}
          </div>
          <div className="video-not-watched-subtext">
            {lang === "ar" ? "اضغط للإغلاق ومتابعة المشاهدة" : "Click to close and continue watching"}
          </div>
        </div>
      )}

      {!watched && !showNotWatched && progress < 1 && (
        <div 
          className="video-not-watched" 
          style={{ background: "rgba(0,0,0,0.5)", padding: "12px 24px", borderRadius: "8px", fontSize: "0.9rem" }}
          onClick={() => setShowNotWatched(true)}
        >
          {lang === "ar" ? "⚠️ يجب مشاهدة الفيديو كاملاً لفتح الكويز. اضغط لمعرفة المزيد." : "⚠️ Must watch full video to unlock quiz. Click for details."}
        </div>
      )}
    </div>
  );
}

export default VideoEmbed;