"use client";

import { useCallback, useEffect, useRef } from "react";

const FILM = process.env.NEXT_PUBLIC_TRAILER_URL;
const SMALL_FILM = process.env.NEXT_PUBLIC_TRAILER_URL_SM || FILM;

export const TRAILER_EVENT = "trailer:play";

export default function Trailer() {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);

  const play = useCallback(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog || !video || dialog.open) return;

    const connection = navigator.connection;
    const useSmallFilm = window.matchMedia("(max-width: 767px)").matches ||
      connection?.saveData || /(^|-)(2g|3g)$/.test(connection?.effectiveType || "");
    const source = useSmallFilm ? SMALL_FILM : FILM;
    if (video.getAttribute("src") !== source) video.src = source;

    dialog.showModal();
    window.dispatchEvent(new Event("music-pause"));
    video.play().catch(() => {
      // Native controls remain available when a browser blocks programmatic playback.
    });
  }, []);

  useEffect(() => {
    if (!FILM) return;
    window.addEventListener(TRAILER_EVENT, play);
    return () => window.removeEventListener(TRAILER_EVENT, play);
  }, [play]);

  if (!FILM) return null;

  return (
    <section id="trailer" aria-label="Portfolio film" className="portfolio-shell portfolio-film">
      <button type="button" onClick={play} className="portfolio-text-link">
        Watch the portfolio film <span className="folio">0:48</span> <span aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialogRef} aria-labelledby="trailer-title" className="portfolio-film-dialog" onClose={() => videoRef.current?.pause()}>
        <div className="portfolio-film-heading">
          <h2 id="trailer-title">Portfolio film</h2>
          <form method="dialog">
            <button type="submit">Close <span aria-hidden="true">×</span></button>
          </form>
        </div>
        <video ref={videoRef} controls playsInline preload="none" poster="/trailer/poster.jpg" aria-describedby="trailer-description" />
        <p id="trailer-description" className="sr-only">
          A 48-second montage of the portfolio, four case studies and contact details, with music and no speech.
        </p>
      </dialog>
    </section>
  );
}
