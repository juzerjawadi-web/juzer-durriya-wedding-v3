import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FolderGallery1 } from '../components/swishy/folder-gallery-1';
import { January } from '../components/swishy/january';
import { MlDynamicNewspaperKeywordHighlight } from '../components/swishy/ml-dynamic-newspaper-keyword-highlight';
import { FlipFadeText } from '../components/ui/flip-fade-text';
import { TextGenerateEffect } from '../components/ui/text-generate-effect';
import { NEW_PIC_ITEMS } from './gallery-data.js';

interface MediaItem {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  name: string;
}

const items = NEW_PIC_ITEMS as MediaItem[];
const previewImages = items.filter((item) => item.type === 'image').slice(0, 4).map((item) => item.src);

function NewPicGallery() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (drawerOpen || activeIndex !== null) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
    return () => lenis?.start();
  }, [drawerOpen, activeIndex]);

  useEffect(() => {
    if (!drawerOpen && activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeIndex !== null) setActiveIndex(null);
        else setDrawerOpen(false);
      } else if (activeIndex !== null && e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      } else if (activeIndex !== null && e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, activeIndex]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className="ornament" aria-hidden="true"><span></span></div>
      <small className="gallery-kicker">OUR MEMORIES</small>
      <h2 className="gallery-title">New pic</h2>
      <div
        className="swishy-folder-trigger"
        role="button"
        tabIndex={0}
        aria-label="Open New pic folder gallery"
        onClick={() => setDrawerOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setDrawerOpen(true);
          }
        }}
      >
        <FolderGallery1
          fit="contain"
          style={{ width: '100%' }}
          folderName="New pic"
          image1={previewImages[0] || ''}
          image2={previewImages[1] || ''}
          image3={previewImages[2] || ''}
          image4={previewImages[3] || ''}
          backgroundColor="rgba(246, 231, 206, 0.86)"
          folderColor="#c5a467"
          folderDarkColor="#9f8048"
          windowColor="#252c1e"
          textColor="#39452d"
          accentColor="#ad8c4d"
          placeholderColor="#e8d4ae"
          loadFonts={false}
        />
      </div>
      <p className="gallery-hint">
        {items.length === 1
          ? 'Tap the folder to view our photo'
          : `Tap the folder to view all ${items.length} photos & videos`}
      </p>

      {drawerOpen && (
        <div
          className="gallery-modal"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="New pic gallery"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="gallery-sheet" data-lenis-prevent>
            <div className="gallery-sheet-head">
              <div>
                <strong>New pic</strong>
                <span>
                  {items.length === 1 ? '1 photo' : `${items.length} photos & videos`}
                </span>
              </div>
              <button
                type="button"
                className="gallery-close"
                aria-label="Close gallery"
                onClick={() => setDrawerOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="gallery-grid" data-lenis-prevent>
              {items.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  className="gallery-thumb"
                  aria-label={`Enlarge ${item.name}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <img
                    src={item.type === 'video' ? item.poster : item.src}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                  />
                  {item.type === 'video' && <span className="gallery-play-badge" aria-hidden="true">▶</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeItem && (
        <div
          className="gallery-lightbox"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close enlarged view"
            onClick={() => setActiveIndex(null)}
          >
            ×
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            aria-label="Previous item"
            onClick={() => setActiveIndex((activeIndex! - 1 + items.length) % items.length)}
          >
            ‹
          </button>
          <div className="lightbox-stage">
            {activeItem.type === 'video' ? (
              <video
                key={activeItem.src}
                src={activeItem.src}
                poster={activeItem.poster}
                controls
                playsInline
                autoPlay
              />
            ) : (
              <img src={activeItem.src} alt={activeItem.name} />
            )}
            <div className="lightbox-counter">
              {activeIndex! + 1} / {items.length}
            </div>
          </div>
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            aria-label="Next item"
            onClick={() => setActiveIndex((activeIndex! + 1) % items.length)}
          >
            ›
          </button>
        </div>
      )}
    </>
  );
}

const mountEl = document.getElementById('swishy-gallery-root');
if (mountEl) {
  createRoot(mountEl).render(<NewPicGallery />);
}

const namesEl = document.getElementById('invite-names-root');
if (namesEl) {
  createRoot(namesEl).render(
    <FlipFadeText
      words={['JUZER', '&', 'DURRIYA', 'JUZER & DURRIYA']}
      interval={2200}
      letterDuration={0.55}
      staggerDelay={0.08}
      exitStaggerDelay={0.04}
      className="invite-flip-container"
      textClassName="invite-flip-word"
    />
  );
}

const scratchTextEl = document.getElementById('scratch-text-root');
if (scratchTextEl) {
  createRoot(scratchTextEl).render(
    <>
      <TextGenerateEffect
        words="We are honored to welcome you to the Khakeshifa Ceremony of"
        className="scratch-tge-line"
        duration={0.5}
        staggerDelay={0.1}
      />
      <TextGenerateEffect
        words="Juzer & Durriya"
        className="scratch-tge-names"
        duration={0.6}
        staggerDelay={0.14}
      />
      <TextGenerateEffect
        words="As they begin their journey together in faith and love, we thank you for being part of this blessed occasion."
        className="scratch-tge-line"
        duration={0.5}
        staggerDelay={0.1}
      />
    </>
  );
}

const calendarEl = document.getElementById('december-calendar-root');
if (calendarEl) {
  createRoot(calendarEl).render(
    <January
      month="DECEMBER"
      year="2026"
      daysInMonth={31}
      startDayIndex={2}
      highlightDay={24}
      backgroundColor="#faefd9"
      textColor="#363222"
      secondaryColor="#6b5e42"
      accentColor="#39452d"
      fit="contain"
      style={{ width: '100%' }}
    />
  );
}

function NewspaperPlayer() {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setFrame((f) => (f + 6) % 300);
    }, 180);
    return () => clearInterval(id);
  }, []);

  return (
    <MlDynamicNewspaperKeywordHighlight
      keyword="I LOVE YOU JAAN"
      fontSize={44}
      framesPerCut={6}
      backgroundColor="#faefd9"
      textColor="#363222"
      highlightColor="#e6c87a"
      fit="contain"
      frame={frame}
      style={{ width: '100%' }}
    />
  );
}

const newspaperEl = document.getElementById('newspaper-root');
if (newspaperEl) {
  createRoot(newspaperEl).render(<NewspaperPlayer />);
}
