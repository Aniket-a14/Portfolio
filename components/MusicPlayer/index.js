"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { musicTracks } from "@/lib/data";

const LANGS = ["All", "English", "Hindi"];

// true: music keeps playing after the card is closed (the video is then hidden).
// YouTube's embed rules (Required Minimum Functionality, "background player") do not allow
// that. Set to false to pause on close, so the video is always visible while it plays.
const BACKGROUND_PLAY = true;
const ERRORS = {
  100: "This track is unavailable.",
  101: "This track can't be played here.",
  150: "This track can't be played here.",
  153: "This track can't be played here.",
};
const mmss = (s) => {
  const n = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};

// The YouTube IFrame API is only fetched the first time the card is opened, so visitors
// who never touch the player never load YouTube's scripts.
let apiPromise = null;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === "function") prev();
        resolve(window.YT);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      s.onerror = () => {
        apiPromise = null;
        reject(new Error("YouTube API failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

const Glyph = ({ name }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
    {name === "pause" && <path d="M3.5 2h3.2v12H3.5zM9.3 2h3.2v12H9.3z" />}
    {name === "play" && <path d="M4 2.2v11.6L13.2 8z" />}
    {name === "next" && <path d="M2.5 2.5v11l8-5.5zM11.5 2.5h2.2v11h-2.2z" />}
    {name === "prev" && <path d="M13.5 2.5v11l-8-5.5zM2.3 2.5h2.2v11H2.3z" />}
  </svg>
);

/**
 * The masthead soundtrack button opens the
 * YouTube player (visible, per YouTube's embed rules) with our own controls, an
 * English / Hindi filter and the track list. Nothing loads or plays until the visitor
 * opens it and presses play; closing the card pauses the music.
 */
export default function MusicPlayer() {
  const [open, setOpen] = useState(false);
  const [engaged, setEngaged] = useState(false); // the player is created once requested
  const [lang, setLang] = useState("All");
  const [currentId, setCurrentId] = useState(musicTracks[0].id);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(80);
  const [message, setMessage] = useState("");

  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const openerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const live = useRef({ queue: [], currentId: musicTracks[0].id, playing: false, fails: 0 });
  const wantPlay = useRef(false);

  const queue = useMemo(() => musicTracks.filter((t) => lang === "All" || t.lang === lang), [lang]);
  const track = musicTracks.find((t) => t.id === currentId) || musicTracks[0];
  live.current.queue = queue;
  live.current.currentId = currentId;
  live.current.playing = playing;

  const load = useCallback((id, autoplay) => {
    const p = playerRef.current;
    setCurrentId(id);
    live.current.currentId = id;
    setMessage("");
    setTime(0);
    setDur(0);
    if (!p) return;
    if (autoplay) p.loadVideoById(id);
    else p.cueVideoById(id);
  }, []);

  const step = useCallback((dir, autoplay) => {
    const { queue: q, currentId: cur } = live.current;
    if (!q.length) return;
    const i = q.findIndex((t) => t.id === cur);
    load(q[(i + dir + q.length) % q.length].id, autoplay);
  }, [load]);

  // Create the player the first time the card opens.
  useEffect(() => {
    if (!(open || engaged) || playerRef.current || !hostRef.current) return;
    let cancelled = false;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || playerRef.current || !hostRef.current) return;
        playerRef.current = new YT.Player(hostRef.current, {
          width: "100%",
          height: 200,
          videoId: live.current.currentId,
          host: "https://www.youtube-nocookie.com",
          playerVars: { controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, origin: window.location.origin },
          events: {
            onReady: (e) => {
              e.target.setVolume(80);
              setReady(true);
              if (wantPlay.current) { wantPlay.current = false; e.target.playVideo(); }
            },
            onStateChange: (e) => {
              const s = e.data;
              if (s === 1) { live.current.fails = 0; setPlaying(true); setDur(e.target.getDuration()); }
              else if (s === 2 || s === 5) setPlaying(false);
              else if (s === 0) step(1, true);
            },
            onAutoplayBlocked: () => { setPlaying(false); setMessage("Your browser blocked playback. Press play."); },
            onError: (e) => {
              setPlaying(false);
              setMessage(ERRORS[e.data] || "Playback error.");
              live.current.fails += 1;
              // Skip an unplayable track, but stop if every track in the list has failed in a row.
              if (live.current.fails < live.current.queue.length) setTimeout(() => step(1, true), 1200);
            },
          },
        });
      })
      .catch(() => setMessage("The player couldn't load. Check your connection."));
    return () => { cancelled = true; };
  }, [open, engaged, step]);

  // Progress while playing.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const p = playerRef.current;
      if (p?.getCurrentTime) { setTime(p.getCurrentTime()); setDur(p.getDuration() || 0); }
    }, 500);
    return () => clearInterval(id);
  }, [playing]);

  const close = useCallback(() => {
    if (!BACKGROUND_PLAY) {
      playerRef.current?.pauseVideo?.();
      setPlaying(false);
    }
    setOpen(false);
    openerRef.current?.focus();
  }, []);

  useEffect(() => {
    const on = () => {
      if (open) { close(); return; }
      openerRef.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener("music:open", on);
    return () => window.removeEventListener("music:open", on);
  }, [close, open]);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const toggle = () => {
    const p = playerRef.current;
    if (!p || !ready) return;
    if (playing) p.pauseVideo();
    else { setMessage(""); p.playVideo(); }
  };

  // The command palette's "Play / pause music": same effect as pressing the disc's play button, and it starts
  // the player (card stays closed) if it has not been created yet.
  useEffect(() => {
    const on = () => {
      const p = playerRef.current;
      if (playing) { p?.pauseVideo?.(); return; }
      if (p && ready) { setMessage(""); p.playVideo(); return; }
      setEngaged(true);
      wantPlay.current = true;
    };
    window.addEventListener("music-toggle", on);
    return () => window.removeEventListener("music-toggle", on);
  }, [playing, ready]);

  // The trailer has its own soundtrack: pause the music when it starts.
  useEffect(() => {
    const on = () => { if (playing) playerRef.current?.pauseVideo?.(); };
    window.addEventListener("music-pause", on);
    return () => window.removeEventListener("music-pause", on);
  }, [playing]);

  const chooseLang = (l) => {
    setLang(l);
    const q = musicTracks.filter((t) => l === "All" || t.lang === l);
    live.current.queue = q;
    if (!q.some((t) => t.id === currentId)) load(q[0].id, playing);
  };

  const onSeek = (v) => {
    setTime(v);
    playerRef.current?.seekTo?.(v, true);
  };
  const onVolume = (v) => {
    setVol(v);
    playerRef.current?.setVolume?.(v);
  };

  const count = (l) => musicTracks.filter((t) => l === "All" || t.lang === l).length;

  return (
    <>
      <div
        id="music-player"
        role="region"
        aria-label="Music player"
        aria-hidden={!open}
        data-lenis-prevent
        className={`${open ? "" : "invisible pointer-events-none"} fixed right-4 top-[4.5rem] z-[60] w-[min(20rem,calc(100vw-2rem))] border border-ink bg-ground p-3 shadow-[6px_6px_0_0_rgb(var(--hard-shadow))] md:right-6`}
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="folio text-[11px] text-vermilion">{playing ? "Now playing" : "Music"}</p>
          <button ref={closeButtonRef} type="button" onClick={close} className="folio -mr-1 px-2 py-2 text-[11px] hover:text-vermilion focus-visible:text-vermilion">Close ×</button>
        </div>

        {/* YouTube's embed rules require the player to be visible (at least 200 x 200) while it plays. */}
        <div className="relative h-[200px] w-full overflow-hidden bg-ink">
          <div ref={hostRef} />
        </div>

        <div aria-live="polite" className="mt-3 min-h-[2.6rem]">
          <p className="display text-[1.15rem] font-normal leading-tight">{track.title}</p>
          <p className="text-[.85rem] text-ink/70">{track.artist}</p>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(1, Math.round(dur))}
          step="1"
          value={Math.min(Math.round(time), Math.max(1, Math.round(dur)))}
          onChange={(e) => onSeek(+e.target.value)}
          disabled={!ready || !dur}
          aria-label="Seek"
          aria-valuetext={`${mmss(time)} of ${mmss(dur)}`}
          className="mp-range mt-1 w-full"
        />
        <div className="folio flex justify-between text-[11px] normal-case tracking-[0.04em] text-ink/70">
          <span>{mmss(time)}</span>
          <span>{mmss(dur)}</span>
        </div>

        <div className="mt-1 flex items-center gap-1">
          <button type="button" onClick={() => step(-1, playing)} aria-label="Previous track" disabled={!ready} className="grid h-11 w-11 place-items-center hover:text-vermilion disabled:opacity-40"><Glyph name="prev" /></button>
          <button
            type="button"
            onClick={toggle}
            disabled={!ready}
            aria-label={playing ? "Pause" : "Play"}
            className="grid h-11 w-11 place-items-center rounded-full border border-ink bg-ink text-ground transition-colors hover:border-vermilion hover:bg-vermilion disabled:opacity-40"
          >
            <Glyph name={playing ? "pause" : "play"} />
          </button>
          <button type="button" onClick={() => step(1, playing)} aria-label="Next track" disabled={!ready} className="grid h-11 w-11 place-items-center hover:text-vermilion disabled:opacity-40"><Glyph name="next" /></button>
          <input
            type="range"
            min="0"
            max="100"
            value={vol}
            onChange={(e) => onVolume(+e.target.value)}
            aria-label="Volume"
            className="mp-range ml-auto w-24"
          />
        </div>

        <p role="status" className="folio min-h-[1.2rem] text-[11px] normal-case tracking-[0.04em] text-vermilion">
          {message || (!ready && open ? "Loading player…" : "")}
        </p>

        <div role="group" aria-label="Filter by language" className="mt-1 flex gap-1.5 border-t border-ink/20 pt-3">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => chooseLang(l)}
              className={`folio border px-3 py-2 text-[11px] ${lang === l ? "border-ink bg-ink text-ground" : "border-ink/30 hover:border-ink"}`}
            >
              {l} <span className="opacity-70">{count(l)}</span>
            </button>
          ))}
        </div>

        <ol className="mt-2 max-h-[8.6rem] overflow-y-auto [scrollbar-width:thin]" data-lenis-prevent aria-label={`${lang} tracks`}>
          {queue.map((t, i) => {
            const on = t.id === currentId;
            return (
              <li key={t.id} className="border-b border-ink/15 last:border-0">
                <button
                  type="button"
                  onClick={() => load(t.id, true)}
                  aria-current={on ? "true" : undefined}
                  disabled={!ready}
                  className={`grid min-h-11 w-full grid-cols-[1.6rem_1fr_auto] items-center gap-2 py-1.5 text-left hover:text-vermilion disabled:opacity-50 ${on ? "text-vermilion" : ""}`}
                >
                  <span className="folio text-[11px]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[.9rem] leading-tight">{t.title}</span>
                    <span className="block truncate text-[.75rem] text-ink/70">{t.artist}</span>
                  </span>
                  <span className="folio text-[11px] text-ink/70">{t.lang === "Hindi" ? "HI" : "EN"}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

    </>
  );
}
