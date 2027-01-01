import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useSyncExternalStore, createContext, useContext } from "react";
import { Menu, X, Play, Pause, Volume2, VolumeX, Share2, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ArrowUpRight, MessageCircle, Car, HeartPulse } from "lucide-react";
import Asistente from "./src/portada/Asistente.jsx";
import defaultContent from "./src/content/site.json";
// Los carruseles «En cuadritos» de octubre de 2026, con sus láminas en
// public/cuadritos/. Se muestran mientras el contenido guardado desde /admin
// no tenga todavía la lista `cuadritos`; /admin los carga desde el mismo
// archivo la primera vez que se abre.
import cuadritosSemilla from "./public/cuadritos/semilla.json";

/* ─── Editable content ──────────────────────────────────────────────────────
   Runtime content is fetched from /api/content (which reads from Vercel Blob
   and falls back to the bundled defaults). The /admin panel writes to the
   same Blob via /api/admin/save. To change the *shape* of content, edit
   src/content/site.json (defaults) and the corresponding field rendering
   here in App.jsx. ────────────────────────────────────────────────────────── */
const SiteContentContext = createContext(defaultContent);
const useSiteContent = () => useContext(SiteContentContext);

/* ─── Social ──────────────────────────────────────────────────────────────── */
const SvgInstagram = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>;
const SvgYoutube  = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
const SvgFacebook = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;

// URLs oficiales de redes sociales (footer, hero, bloque "Síguenos" y sameAs en JSON-LD).
const SOC_LINKS = [
  { key: "youtube",   label: "YouTube",   handle: "@araucanafm",    cta: "Suscribirse", href: "https://www.youtube.com/@araucanafm?sub_confirmation=1", Icon: SvgYoutube,   what: "Podcast, entrevistas completas y shorts" },
  { key: "instagram", label: "Instagram", handle: "@araucanaradio", cta: "Seguir",      href: "https://www.instagram.com/araucanaradio", Icon: SvgInstagram, what: "Reels, fotos del estudio y avisos del día" },
  { key: "facebook",  label: "Facebook",  handle: "Radio Araucana", cta: "Seguir",      href: "https://www.facebook.com/radioaraucana", Icon: SvgFacebook, what: "Noticias regionales y transmisiones" },
];
const YT_CHANNEL = "https://www.youtube.com/@araucanafm";
const IG_PROFILE = "https://www.instagram.com/araucanaradio";

/* ─── Official brand logo SVG (from araucanayfrontera.cl) ─────────────────── */
const LogoSVG = ({ height = 40, color = "#ffffff" }) => (
  <svg
    height={height}
    viewBox="0 0 600 274.21"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    style={{ display: "block" }}
    aria-hidden="true"
    focusable="false"
  >
    <g>
      <g>
        <g>
          <path d="M5.43,45.99h37.15c8.43,0,14.79,2.29,19.07,6.88c4.29,4.59,6.43,10.76,6.43,18.52c0,4.73-1.18,8.93-3.55,12.59c-2.37,3.66-5.58,6.49-9.65,8.48c0.81,0.67,1.51,1.44,2.11,2.33c0.59,0.89,1.26,2.18,2,3.88l8.21,18.74H45.46l-7.54-17.19c-0.59-1.33-1.31-2.27-2.16-2.83c-0.85-0.55-2.05-0.83-3.6-0.83h-5.88v20.85H5.43V45.99z M37.25,80.59c3.03,0,5.38-0.79,7.04-2.38c1.66-1.59,2.49-3.86,2.49-6.82c0-6.28-2.96-9.43-8.87-9.43H26.27v18.63H37.25z"/>
          <path d="M99.01,45.99h22.07l27.39,71.42h-21.74l-5.99-15.19H99.23l-5.88,15.19H71.62L99.01,45.99z M117.97,87.25l-7.98-20.96L102,87.25H117.97z"/>
          <path d="M153.49,45.99h31.94c11.38,0,20.02,2.87,25.89,8.59c5.88,5.73,8.82,14.92,8.82,27.56c0,12.05-2.94,20.94-8.82,26.67c-5.88,5.73-14.51,8.59-25.89,8.59h-31.94V45.99z M182.77,101.44c3.7,0,6.69-0.54,8.98-1.61c2.29-1.07,4.05-2.99,5.27-5.77c1.22-2.77,1.83-6.75,1.83-11.92c0-5.25-0.55-9.33-1.66-12.25c-1.11-2.92-2.83-4.97-5.16-6.15c-2.33-1.18-5.42-1.77-9.26-1.77h-8.43v39.48H182.77z"/>
          <path d="M226.7,45.99h20.85v71.42H226.7V45.99z"/>
          <path d="M263.57,109.7c-6.14-5.88-9.2-15.14-9.2-27.78c0-13.01,3.05-22.44,9.15-28.28c6.1-5.84,15.21-8.76,27.34-8.76c12.12,0,21.24,2.94,27.34,8.82c6.1,5.88,9.15,15.29,9.15,28.22c0,12.57-3.07,21.81-9.2,27.72c-6.14,5.92-15.23,8.87-27.28,8.87C278.79,118.52,269.7,115.58,263.57,109.7z M302.43,96.29c2.4-2.99,3.6-7.78,3.6-14.36c0-6.95-1.18-11.9-3.55-14.86c-2.37-2.96-6.25-4.44-11.64-4.44c-5.4,0-9.28,1.48-11.64,4.44c-2.37,2.96-3.55,7.91-3.55,14.86c0,6.58,1.2,11.37,3.6,14.36c2.4,2.99,6.27,4.49,11.59,4.49C296.17,100.78,300.03,99.28,302.43,96.29z"/>
          <path d="M30.6,122.04h22.07l27.39,71.42H58.32l-5.99-15.19H30.82l-5.88,15.19H3.21L30.6,122.04z M49.56,163.29l-7.98-20.96l-7.98,20.96H49.56z"/>
          <path d="M85.08,122.04h37.15c8.43,0,14.79,2.29,19.07,6.88c4.29,4.59,6.43,10.76,6.43,18.52c0,4.73-1.18,8.93-3.55,12.59c-2.37,3.66-5.58,6.49-9.65,8.48c0.81,0.67,1.51,1.44,2.11,2.33c0.59,0.89,1.26,2.18,2,3.88l8.21,18.74h-21.74l-7.54-17.19c-0.59-1.33-1.31-2.27-2.16-2.83c-0.85-0.55-2.05-0.83-3.6-0.83h-5.88v20.85H85.08V122.04z M116.91,156.64c3.03,0,5.38-0.79,7.04-2.38c1.66-1.59,2.49-3.86,2.49-6.82c0-6.28-2.96-9.43-8.87-9.43h-11.64v18.63H116.91z"/>
          <path d="M178.67,122.04h22.07l27.39,71.42h-21.74l-5.99-15.19h-21.51l-5.88,15.19h-21.74L178.67,122.04z M197.63,163.29l-7.98-20.96l-7.98,20.96H197.63z"/>
          <path d="M238.13,187.08c-6.17-4.99-9.26-12.03-9.26-21.13v-43.91h20.85v41.7c0,8.72,4.33,13.09,12.98,13.09c8.58,0,12.86-4.36,12.86-13.09v-41.7h20.85v43.91c0,6.06-1.41,11.24-4.21,15.53c-2.81,4.29-6.76,7.54-11.87,9.76c-5.1,2.22-10.98,3.33-17.63,3.33C252.49,194.56,244.3,192.07,238.13,187.08z"/>
          <path d="M312.16,185.08c-6.8-6.32-10.2-15.32-10.2-27c0-12.05,3.34-21.25,10.04-27.61c6.69-6.36,16.58-9.54,29.66-9.54c4.21,0,8.04,0.32,11.48,0.94c3.44,0.63,6.89,1.57,10.37,2.83v18.19c-6.36-2.81-13.16-4.21-20.4-4.21c-6.8,0-11.81,1.55-15.03,4.66c-3.22,3.11-4.82,8.02-4.82,14.75c0,6.51,1.68,11.26,5.05,14.25c3.36,2.99,8.37,4.49,15.03,4.49c7.32,0,14.12-1.37,20.4-4.1v18.3c-6.88,2.37-14.19,3.55-21.96,3.55C328.83,194.56,318.96,191.4,312.16,185.08z"/>
          <path d="M394.9,122.04h22.07l27.39,71.42h-21.74l-5.99-15.19h-21.51l-5.88,15.19h-21.74L394.9,122.04z M413.86,163.29l-7.98-20.96l-7.98,20.96H413.86z"/>
          <path d="M449.38,122.04h17.74l26.95,37.82v-37.82h20.85v71.42h-17.85l-26.84-37.7v37.7h-20.85V122.04z"/>
          <path d="M547.33,122.04h22.07l27.39,71.42h-21.74l-5.99-15.19h-21.51l-5.88,15.19h-21.74L547.33,122.04z M566.3,163.29l-7.98-20.96l-7.98,20.96H566.3z"/>
          <path d="M5.43,198.08H59.1v15.53H26.27v12.31h28.61v15.75H26.27v27.83H5.43V198.08z"/>
          <path d="M63.4,198.08H83.7l17.74,36.26l17.63-36.26h20.18v71.42h-20.85v-35.71l-11.42,23.51h-11.2l-11.53-23.51v35.71H63.4V198.08z"/>
          <path d="M161.05,269.99c-2.88-0.41-5.69-1.13-8.43-2.16v-16.19c2.51,1.11,5.12,1.89,7.82,2.33c2.7,0.44,5.75,0.67,9.15,0.67c5.25,0,9.26-1,12.03-2.99c2.77-2,4.16-4.51,4.16-7.54v-2.11c-1.85,1.18-4.18,2.15-6.99,2.88c-2.81,0.74-5.47,1.11-7.98,1.11c-8.65,0-15.03-2.01-19.13-6.04c-4.1-4.03-6.15-9.96-6.15-17.8c0-7.76,2.4-13.9,7.21-18.41c4.8-4.51,12.31-6.76,22.51-6.76c10.28,0,17.85,2.4,22.73,7.21c4.88,4.81,7.32,12.05,7.32,21.74v13.75c0,5.99-1.35,11.31-4.05,15.97c-2.7,4.66-6.6,8.32-11.7,10.98c-5.1,2.66-11.09,3.99-17.96,3.99C167.45,270.6,163.94,270.4,161.05,269.99z M185.78,227.69v-5.1c0-3.77-0.87-6.52-2.61-8.26c-1.74-1.74-4.45-2.61-8.15-2.61c-3.55,0-6.25,0.83-8.1,2.49c-1.85,1.66-2.77,4.05-2.77,7.15c0,3.25,0.81,5.69,2.44,7.32c1.63,1.63,4.36,2.44,8.21,2.44C178.28,231.13,181.94,229.98,185.78,227.69z"/>
          <path d="M300.35,269.99c-2.88-0.41-5.69-1.13-8.43-2.16v-16.19c2.51,1.11,5.12,1.89,7.82,2.33c2.7,0.44,5.75,0.67,9.15,0.67c5.25,0,9.26-1,12.03-2.99c2.77-2,4.16-4.51,4.16-7.54v-2.11c-1.85,1.18-4.18,2.15-6.99,2.88c-2.81,0.74-5.47,1.11-7.98,1.11c-8.65,0-15.03-2.01-19.13-6.04c-4.1-4.03-6.15-9.96-6.15-17.8c0-7.76,2.4-13.9,7.21-18.41c4.8-4.51,12.31-6.76,22.51-6.76c10.28,0,17.85,2.4,22.73,7.21c4.88,4.81,7.32,12.05,7.32,21.74v13.75c0,5.99-1.35,11.31-4.05,15.97c-2.7,4.66-6.6,8.32-11.7,10.98c-5.1,2.66-11.09,3.99-17.96,3.99C306.74,270.6,303.23,270.4,300.35,269.99z M325.08,227.69v-5.1c0-3.77-0.87-6.52-2.61-8.26c-1.74-1.74-4.45-2.61-8.15-2.61c-3.55,0-6.25,0.83-8.1,2.49c-1.85,1.66-2.77,4.05-2.77,7.15c0,3.25,0.81,5.69,2.44,7.32c1.63,1.63,4.36,2.44,8.21,2.44C317.57,231.13,321.23,229.98,325.08,227.69z"/>
          <path d="M221.85,269.66c-4.32-0.63-7.86-1.57-10.59-2.83v-16.75c2.44,1.18,5.56,2.13,9.37,2.83c3.81,0.7,7.08,1.05,9.81,1.05c4.06,0,7.04-0.63,8.93-1.89c1.89-1.26,2.83-3.25,2.83-5.99c0-2.59-0.7-4.45-2.11-5.6c-1.41-1.14-3.88-1.72-7.43-1.72h-21.74v-9.54l1.89-31.16h46.24l-1.44,15.97h-26.95l-0.67,10.2h8.1c16.93,0,25.39,7.54,25.39,22.62c0,7.32-2.53,13.1-7.6,17.36c-5.06,4.25-12.44,6.38-22.12,6.38C230.14,270.6,226.17,270.29,221.85,269.66z"/>
          <path d="M268.41,254.52h16.41v14.97h-16.41V254.52z"/>
        </g>
      </g>
      {/* Signal wave arcs */}
      <g>
        <path d="M549.22,15.66c-0.22,3.39-1.68,6.56-4.12,8.75c-12.17,10.93-25.76,20.18-40.11,26.96l-0.73,0.25c-17.3,8.3-35.71,13.37-54.88,14.95V42.5c10.17-0.79,19.87-2.69,29.12-5.7c19.2-6.31,37.2-16.54,52.98-30.86c4.4-3.64,10.46-3.64,14.1,0.47C548.01,9.07,549.22,12.24,549.22,15.66z"/>
        <path d="M563.57,58.91c-1.93,1.71-3.64,3.42-5.58,4.88c-31.68,27.12-69.07,42.84-108.61,45.56V85.52c28.9-2.41,57.29-12.58,82.09-30c6.34-4.37,12.42-9.25,18.25-14.58c2.19-2.22,5.35-3.17,8.02-2.69c2.44,0.25,4.63,1.46,6.34,3.42h0.22l0.98,1.2C568.45,48.23,567.72,55.26,563.57,58.91z"/>
        <path d="M579.38,99.02c-7.76,6.81-15.81,13.02-24.11,18.6h-50.03c21.74-8.49,42.2-21.1,60.77-37.55c2.66-2.19,5.83-2.91,9-2.19c2.92,0.73,5.58,3.14,7.03,6.08l0.51,0.48v0.95C584.23,90.28,583.02,95.63,579.38,99.02z"/>
      </g>
    </g>
  </svg>
);

/* ─── Global Styles ───────────────────────────────────────────────────────── */
// Sistema visual: fondo entintado (nunca negro puro), crema como texto,
// verde araucaria como acento y el rojo solo para "en vivo". El mosaico verde
// de los contenidos digitales (thumbnails de YouTube) vuelve como textura.
const GlobalStyles = () => (
  <style>{`
    :root {
      --ink: #191919;
      --ink-2: #111311;
      --ink-3: #1f221f;
      --surface: #242724;
      --line: rgba(246,243,238,0.10);
      --line-strong: rgba(246,243,238,0.18);
      --cream: #F6F3EE;
      --cream-70: rgba(246,243,238,0.72);
      --cream-55: rgba(246,243,238,0.58);
      --green: #52B870;
      --green-deep: #29623A;
      --lime: #B4E356;
      --red: #D7261E;
      --font: 'Open Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      --ease: cubic-bezier(.22,1,.36,1);
      --container: 1240px;
      --gutter: clamp(20px, 4vw, 44px);
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; background: var(--ink); overscroll-behavior-y: none; -webkit-text-size-adjust: 100%; }
    body { font-family: var(--font); background: var(--ink); color: var(--cream); overscroll-behavior-y: none; -webkit-font-smoothing: antialiased; }
    img, svg, video { display: block; max-width: 100%; }
    button, a { font-family: inherit; }
    section[id], footer[id], div[id] { scroll-margin-top: 84px; }
    h1, h2, h3 { text-wrap: balance; }
    p { text-wrap: pretty; }

    :focus { outline: none; }
    :focus-visible { outline: 3px solid var(--lime); outline-offset: 3px; border-radius: 4px; }

    .skip-link { position: absolute; left: 16px; top: -60px; z-index: 20000; background: var(--lime); color: #111; font-weight: 700; padding: 12px 18px; border-radius: 6px; text-decoration: none; transition: top 160ms var(--ease); }
    .skip-link:focus { top: 16px; }

    .container { max-width: var(--container); margin: 0 auto; padding-left: var(--gutter); padding-right: var(--gutter); width: 100%; }
    .kicker { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; font-size: 12px; letter-spacing: .22em; text-transform: uppercase; color: var(--green); }
    .kicker::before { content: ''; width: 22px; height: 2px; background: var(--green); }
    .h2 { font-weight: 800; font-size: clamp(30px, 4.2vw, 52px); line-height: 1.02; letter-spacing: -0.025em; color: var(--cream); }
    .lede { font-weight: 400; font-size: clamp(15px, 1.4vw, 18px); line-height: 1.6; color: var(--cream-70); max-width: 58ch; }
    .meta { font-weight: 600; font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--cream-55); font-variant-numeric: tabular-nums; }

    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; padding: 0 22px; border-radius: 999px; font-weight: 700; font-size: 14px; letter-spacing: .02em; text-decoration: none; cursor: pointer; border: 1px solid transparent; transition: transform 160ms var(--ease), background 160ms var(--ease), color 160ms var(--ease), border-color 160ms var(--ease), box-shadow 160ms var(--ease); white-space: nowrap; }
    .btn:active { transform: translateY(1px) scale(.99); }
    .btn-red { background: var(--red); color: #fff; box-shadow: 0 10px 30px rgba(215,38,30,.28); }
    .btn-red:hover { background: #ee3b33; transform: translateY(-1px); box-shadow: 0 14px 34px rgba(215,38,30,.36); }
    .btn-cream { background: var(--cream); color: #131413; }
    .btn-cream:hover { background: #fff; transform: translateY(-1px); }
    .btn-ghost { background: rgba(246,243,238,.04); color: var(--cream); border-color: var(--line-strong); }
    .btn-ghost:hover { background: rgba(246,243,238,.09); border-color: rgba(246,243,238,.32); transform: translateY(-1px); }
    .btn-green { background: var(--green); color: #0f1a12; }
    .btn-green:hover { background: #63c67f; transform: translateY(-1px); }
    .btn-sm { min-height: 44px; padding: 0 16px; font-size: 13px; }
    .icon-btn { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: transparent; border: 1px solid var(--line-strong); color: var(--cream); cursor: pointer; transition: background 160ms var(--ease), border-color 160ms var(--ease), transform 160ms var(--ease); text-decoration: none; }
    .icon-btn:hover { background: rgba(246,243,238,.08); border-color: rgba(246,243,238,.32); }
    .icon-btn:active { transform: scale(.96); }
    .icon-btn[disabled] { opacity: .35; cursor: default; }

    /* Header */
    .site-header { position: sticky; top: 0; z-index: 1000; background: rgba(25,25,25,.78); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); border-bottom: 1px solid var(--line); }

    .nav-link { display: inline-flex; align-items: center; min-height: 44px; padding: 0 12px; border-radius: 8px; font-weight: 600; font-size: 14px; color: var(--cream-70); text-decoration: none; transition: color 150ms var(--ease), background 150ms var(--ease); }
    /* Con ocho enlaces, en notebook chico van más juntos para que quepan. */
    @media (max-width: 1179px) { .nav-link { padding: 0 7px; font-size: 13px; white-space: nowrap; } }
    .nav-link:hover { color: var(--cream); background: rgba(246,243,238,.06); }
    .nav-link[aria-current="true"] { color: var(--cream); }
    .live-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px 0 12px; border-radius: 999px; background: var(--red); color: #fff; font-weight: 800; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; border: none; cursor: pointer; transition: background 150ms var(--ease), transform 150ms var(--ease); }
    .live-pill:hover { background: #ee3b33; }
    .live-pill:active { transform: scale(.97); }
    .mobile-menu a { display: flex; align-items: center; justify-content: space-between; min-height: 52px; font-weight: 600; font-size: 17px; color: var(--cream); text-decoration: none; border-bottom: 1px solid var(--line); }

    /* Animations */
    @keyframes livePulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: .55; } }
    @keyframes waveform { from { transform: scaleY(0.25); } to { transform: scaleY(1); } }
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes signalRing { 0% { transform: scale(0.4); opacity: 0.7; } 100% { transform: scale(2.6); opacity: 0; } }
    @keyframes shimmer { from { background-position: -600px 0; } to { background-position: 600px 0; } }
    @keyframes driftMosaic { from { background-position: 0 0; } to { background-position: -96px 48px; } }

    .live-dot { animation: livePulse 1.6s ease-in-out infinite; }
    .wave-bar { animation: waveform 0.8s ease-in-out alternate infinite; transform-origin: bottom; }
    .marquee-track { animation: marquee 34s linear infinite; white-space: nowrap; display: inline-block; }
    .marquee:hover .marquee-track, .marquee:focus-within .marquee-track { animation-play-state: paused; }

    /* Huincha del tiempo */
    .wx { display: flex; align-items: stretch; overflow: hidden; background: var(--ink-2); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
    .wx-tag { display: flex; flex-direction: column; justify-content: center; gap: 2px; flex-shrink: 0; padding: 0 14px; background: var(--green); color: #0f1a12; }
    .wx-tag-title { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; white-space: nowrap; }
    .wx-tag-sub { display: none; font-weight: 600; font-size: 11px; letter-spacing: .02em; white-space: nowrap; opacity: .72; }
    .wx-view { flex: 1; min-width: 0; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 36px, #000 calc(100% - 56px), transparent 100%); mask-image: linear-gradient(90deg, transparent 0, #000 36px, #000 calc(100% - 56px), transparent 100%); }
    .wx-track { display: inline-flex; align-items: center; animation-duration: 70s; }
    .wx-item { display: inline-flex; align-items: center; gap: 10px; padding: 14px 0; }
    .wx-item::after { content: ''; width: 6px; height: 6px; margin: 0 26px 0 16px; background: var(--green); opacity: .5; }
    .wx-icon { width: 20px; height: 20px; flex-shrink: 0; color: var(--green); }
    .wx-city { font-weight: 700; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--cream-70); }
    .wx-temp { font-weight: 800; font-size: 17px; line-height: 1; letter-spacing: -0.01em; color: var(--cream); font-variant-numeric: tabular-nums; }
    .wx-label { font-weight: 500; font-size: 13px; color: var(--cream-55); }
    @media (min-width: 640px) {
      .wx-tag { padding: 0 22px; }
      .wx-tag-sub { display: block; }
    }
    .fiu-0 { animation: fadeInUp .7s var(--ease) forwards 0s; opacity: 0; }
    .fiu-1 { animation: fadeInUp .7s var(--ease) forwards .12s; opacity: 0; }
    .fiu-2 { animation: fadeInUp .7s var(--ease) forwards .24s; opacity: 0; }
    .fiu-3 { animation: fadeInUp .7s var(--ease) forwards .36s; opacity: 0; }
    .fiu-4 { animation: fadeInUp .8s var(--ease) forwards .3s; opacity: 0; }
    .reveal { opacity: 0; transform: translateY(22px); transition: opacity .8s var(--ease), transform .8s var(--ease); }
    .reveal.in { opacity: 1; transform: none; }
    .mosaic-drift { animation: driftMosaic 40s linear infinite alternate; }
    .skeleton { background: linear-gradient(90deg, rgba(246,243,238,.05) 0%, rgba(246,243,238,.11) 50%, rgba(246,243,238,.05) 100%); background-size: 1200px 100%; animation: shimmer 1.6s linear infinite; border-radius: 10px; }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .live-dot, .wave-bar, .marquee-track, .mosaic-drift, .skeleton { animation: none; }
      .fiu-0, .fiu-1, .fiu-2, .fiu-3, .fiu-4 { animation: none; opacity: 1; }
      .reveal { opacity: 1; transform: none; transition: none; }
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }

    /* Cards */
    .ep-card { display: grid; grid-template-columns: 148px 1fr; gap: 16px; align-items: center; padding: 14px; border-radius: 14px; text-decoration: none; color: inherit; background: transparent; border: 1px solid transparent; transition: background 180ms var(--ease), border-color 180ms var(--ease), transform 180ms var(--ease); text-align: left; width: 100%; cursor: pointer; }
    .ep-card:hover { background: rgba(246,243,238,.05); border-color: var(--line); transform: translateX(3px); }
    .ep-card .thumb { position: relative; aspect-ratio: 16/9; border-radius: 8px; overflow: hidden; background: #0e1a12; }
    .ep-card .thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
    .ep-card:hover .thumb img { transform: scale(1.05); }
    @media (max-width: 480px) { .ep-card { grid-template-columns: 112px 1fr; gap: 12px; padding: 10px; } }
    .ep-tema { font-weight: 700; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--green); }
    /* Una serie en la lista: la miniatura con dos capas detrás, como una pila. */
    .ep-card .thumb.thumb-pila { overflow: visible; margin: 8px 8px 0 0; }
    .ep-card .thumb.thumb-pila img { border-radius: 8px; box-shadow: 4px -4px 0 -1px #2c302c, 8px -8px 0 -2px #222622; }

    .tag-lima { display: inline-block; background: var(--lime); color: #111; font-weight: 800; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; padding: 6px 10px; border-radius: 6px; }
    /* Entrevista de la semana: la frase del invitado en grande, con comillas
       lima, y su cargo en una etiqueta delineada. */
    .cita-semana { font-weight: 800; font-size: clamp(26px, 3.2vw, 42px); line-height: 1.06; letter-spacing: -0.03em; color: var(--cream); text-wrap: balance; }
    .cita-semana::before { content: "«"; color: var(--lime); margin-right: .04em; }
    .cita-semana::after { content: "»"; color: var(--lime); margin-left: .04em; }
    .cargo-pill { display: inline-block; border: 1px solid rgba(180,227,86,.45); color: var(--lime); font-weight: 700; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; padding: 5px 11px; border-radius: 999px; line-height: 1.3; }
    .tag-oscura { display: inline-block; background: rgba(10,14,11,.78); color: var(--cream); font-weight: 700; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; padding: 7px 11px; border-radius: 6px; }

    /* Serie destacada: capítulos en una fila que se desliza, como la de reels. */
    .serie-fila { position: relative; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 2px 2px 8px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
    .serie-fila::-webkit-scrollbar { display: none; }
    .serie-cap { flex: 0 0 auto; width: clamp(160px, 15vw, 200px); display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; border: 1.5px solid var(--line); background: transparent; color: var(--cream); text-align: left; cursor: pointer; scroll-snap-align: start; font-family: var(--font); transition: border-color 160ms var(--ease), background 160ms var(--ease); }
    .serie-cap:hover { border-color: rgba(180,227,86,.6); }
    .serie-cap[aria-pressed="true"] { border-color: var(--lime); background: rgba(180,227,86,.08); }
    .serie-cap-thumb { display: block; aspect-ratio: 16/9; border-radius: 8px; overflow: hidden; background: #0e1a12; }
    .serie-cap-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .serie-cap-texto { font-weight: 700; font-size: 13px; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    /* Filtros por tema sobre la lista de capítulos. */
    .tema-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 14px 12px; }
    .tema-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 13px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--cream-70); font-family: var(--font); font-weight: 700; font-size: 13px; cursor: pointer; transition: background 160ms var(--ease), color 160ms var(--ease), border-color 160ms var(--ease); }
    .tema-chip span { font-weight: 600; color: var(--cream-55); font-variant-numeric: tabular-nums; }
    .tema-chip:hover { border-color: rgba(180,227,86,.6); color: var(--cream); }
    .tema-chip[aria-pressed="true"] { background: var(--cream); border-color: var(--cream); color: #111; }
    .tema-chip[aria-pressed="true"] span { color: rgba(17,17,17,.6); }
    .destacada-cargo { display: block; margin-top: 3px; font-weight: 700; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--lime); }
    .serie-cap-num { font-weight: 800; color: var(--cream-55); font-variant-numeric: tabular-nums; margin-right: 4px; }
    .serie-cap[aria-pressed="true"] .serie-cap-num { color: var(--lime); }
    .serie-cap-proximo { cursor: default; border-style: dashed; border-color: var(--line-strong); }
    .serie-cap-proximo:hover { border-color: var(--line-strong); }
    .serie-cap-proximo .serie-cap-thumb { display: flex; align-items: center; justify-content: center; padding: 0 10px; text-align: center; background: rgba(246,243,238,.04); color: var(--cream-70); font-weight: 700; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; }
    .serie-cap-proximo .serie-cap-texto { color: var(--cream-70); }

    /* La serie del club: el pasto cortado en franjas, las líneas de cal del
       círculo central y los capítulos numerados como dorsales. Verde y blanco,
       y el escudo sólo junto al programa oficial, al cierre. */
    .club { position: relative; overflow: hidden; padding: clamp(64px, 9vw, 120px) 0; border-top: 1px solid rgba(246,243,238,.14); border-bottom: 1px solid rgba(246,243,238,.14);
      background: repeating-linear-gradient(90deg, rgba(246,243,238,.028) 0 clamp(70px, 9vw, 130px), transparent clamp(70px, 9vw, 130px) clamp(140px, 18vw, 260px)), linear-gradient(165deg, #0d2a15 0%, #15431f 52%, #0a2010 100%); }
    .club-cal { position: absolute; top: 0; bottom: 0; right: clamp(-140px, 6vw, 120px); height: 100%; width: auto; color: rgba(246,243,238,.13); pointer-events: none; }
    .club-cal * { vector-effect: non-scaling-stroke; }
    .club .kicker { color: var(--cream); }
    .club .kicker::before { background: var(--cream); }
    .club .lede { color: rgba(246,243,238,.8); }
    .tag-crema { display: inline-block; background: var(--cream); color: #0d2a15; font-weight: 800; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; padding: 6px 10px; border-radius: 6px; }
    .club-fila { display: grid; grid-template-columns: 46px 112px 1fr; gap: 14px; align-items: center; width: 100%; padding: 12px 10px; border: 0; border-top: 1px solid rgba(246,243,238,.14); background: transparent; color: var(--cream); text-align: left; cursor: pointer; font-family: var(--font); transition: background 160ms var(--ease); }
    li:last-child > .club-fila { border-bottom: 1px solid rgba(246,243,238,.14); }
    .club-fila:hover { background: rgba(246,243,238,.06); }
    .club-dorsal { font-weight: 800; font-size: 30px; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: transparent; -webkit-text-stroke: 1.4px rgba(246,243,238,.6); transition: color 160ms var(--ease), -webkit-text-stroke-color 160ms var(--ease); }
    .club-fila:hover .club-dorsal { color: var(--cream); -webkit-text-stroke-color: var(--cream); }
    .club-fila .thumb { display: block; aspect-ratio: 16/9; border-radius: 8px; overflow: hidden; background: #0a1e10; }
    .club-fila .thumb img { width: 100%; height: 100%; object-fit: cover; }
    .club-fila-titulo { font-weight: 700; font-size: 15px; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    @media (max-width: 480px) { .club-fila { grid-template-columns: 38px 96px 1fr; gap: 10px; padding: 10px 4px; } .club-dorsal { font-size: 24px; } }
    /* Cinco filas al lado de la destacada (calzan con su alto) y el resto abajo,
       a todo el ancho. Plegado se ven tres líneas; en celular, sólo las cinco. */
    .club-resto { list-style: none; display: grid; grid-template-columns: minmax(0, 1fr); }
    .club-resto > li > .club-fila { height: 100%; border-bottom: 0; }
    .club-resto .club-fila-titulo { -webkit-line-clamp: 3; }
    .club-mas { display: flex; justify-content: center; margin-top: 20px; }
    @media (min-width: 640px) { .club-resto { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; margin-top: 24px; } }
    @media (min-width: 1180px) { .club-resto { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 32px; margin-top: 32px; } .club-mas.cabe { display: none; } }
    @media (max-width: 639px) { .club-resto.plegado { display: none; } }
    @media (min-width: 640px) and (max-width: 1179px) { .club-resto.plegado > li:nth-child(n+7) { display: none; } .club-mas.cabe-tablet { display: none; } }
    @media (min-width: 1180px) { .club-resto.plegado > li:nth-child(n+10) { display: none; } }
    .club-aire { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 28px; margin-top: clamp(32px, 5vw, 56px); padding: 18px 22px; border: 1px solid rgba(246,243,238,.2); border-radius: 16px; background: rgba(8,24,13,.45); }

    .fondo { position: relative; overflow: hidden; padding: clamp(56px, 8vw, 104px) 0; border-top: 1px solid rgba(246,243,238,.14); border-bottom: 1px solid rgba(246,243,238,.14); background: linear-gradient(180deg, #0D1B3E 0%, #16295A 62%, #1B2F66 100%); }
    /* El paisaje mantiene su proporción para que el volcán nunca se corte: en
       pantallas angostas no baja de 765 px de ancho y se ve su lado derecho. */
    .fondo-paisaje { position: absolute; right: 0; bottom: 0; width: max(100%, 765px); aspect-ratio: 1440 / 320; pointer-events: none; }
    .fondo-sol { position: absolute; top: clamp(36px, 6vw, 84px); right: clamp(24px, 9vw, 150px); width: clamp(120px, 14vw, 190px); aspect-ratio: 1; border-radius: 50%; background: #FFB84D; box-shadow: 0 0 0 clamp(18px, 2.4vw, 34px) rgba(255,184,77,.1), 0 0 0 clamp(40px, 5vw, 72px) rgba(255,184,77,.06); pointer-events: none; }
    @media (max-width: 1100px) { .fondo-sol { top: -40px; right: -40px; opacity: .22; } }
    .fondo .kicker { color: #FFB84D; }
    .fondo .kicker::before { background: #FFB84D; }
    .fondo .lede { color: rgba(246,243,238,.82); }
    .fondo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: clamp(20px, 3vw, 32px); }
    .fondo-cap { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
    .fondo-grid.uno .fondo-cap { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(20px, 3vw, 40px); align-items: center; }
    @media (max-width: 860px) { .fondo-grid.uno .fondo-cap { display: flex; } }
    /* Las miniaturas de la serie traen abajo su propia franja de logos (18% del
       alto). Acá se recorta, porque la sección ya muestra los logos una vez. */
    .fondo .feature-card { aspect-ratio: 16 / 7.38; border-color: rgba(246,243,238,.24); background: #0D1B3E; box-shadow: 0 24px 60px -28px rgba(4,9,26,.9); }
    .fondo .feature-card img { inset: 0 0 auto 0; height: auto; aspect-ratio: 16 / 9; }
    .fondo-frase { font-weight: 800; font-size: clamp(20px, 2.1vw, 28px); line-height: 1.12; letter-spacing: -0.02em; color: var(--cream); text-wrap: balance; }
    .fondo-grid.uno .fondo-frase { font-size: clamp(24px, 2.8vw, 38px); }
    /* Con cuatro entrevistas, auto-fit dejaba tres arriba y una sola abajo. */
    @media (min-width: 1180px) { .fondo-grid.cuatro { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; } }
    @media (min-width: 640px) and (max-width: 1179px) { .fondo-grid.cuatro { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .fondo-momentos { align-self: stretch; margin-top: 10px; padding-top: 14px; border-top: 1px solid rgba(246,243,238,.16); }
    .fondo-momentos > p { margin-bottom: 10px; font-weight: 800; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #FFB84D; }
    .fondo-momentos > div { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; max-width: 420px; }
    .fondo-momento { position: relative; display: block; width: 100%; aspect-ratio: 9 / 16; border-radius: 10px; overflow: hidden; padding: 0; cursor: pointer; border: 1px solid rgba(246,243,238,.24); background: #0D1B3E; color: inherit; }
    .fondo-momento img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
    .fondo-momento:hover img { transform: scale(1.05); }
    .fondo-momento .play-ring { position: absolute; left: 8px; bottom: 8px; width: 30px; height: 30px; background: #FFB84D; color: #0D1B3E; }
    .fondo-momento:hover .play-ring { background: #FFC76E; transform: scale(1.08); }
    .fondo-resumen { display: grid; grid-template-columns: clamp(92px, 12vw, 128px) minmax(0, 1fr); gap: clamp(16px, 2.4vw, 28px); align-items: center; max-width: 600px; margin-bottom: clamp(28px, 4vw, 44px); padding: 14px; border: 1px solid rgba(246,243,238,.2); border-radius: 18px; background: rgba(13,27,62,.6); }
    .fondo-invitado { font-size: 15px; line-height: 1.45; color: rgba(246,243,238,.8); }
    .tag-ambar { display: inline-block; background: #FFB84D; color: #0D1B3E; font-weight: 800; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; padding: 6px 10px; border-radius: 6px; }
    .btn-ambar { background: #FFB84D; color: #0D1B3E; }
    .btn-ambar:hover { background: #FFC76E; transform: translateY(-1px); }
    .fondo-financia { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 28px; margin-top: clamp(32px, 5vw, 56px); padding: 16px 22px; border-radius: 14px; background: #fff; color: #1F3763; }
    .fondo-logos { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; }
    .fondo-logos img { height: clamp(40px, 5vw, 54px); width: auto; }
    .fondo-financia p { flex: 1 1 260px; font-weight: 600; font-size: 14px; line-height: 1.45; }
    .feature-card { position: relative; display: block; border-radius: 18px; overflow: hidden; background: #0e1a12; aspect-ratio: 16/9; cursor: pointer; border: 1px solid var(--line); text-align: left; width: 100%; color: inherit; padding: 0; }
    .feature-card img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .9s var(--ease); }
    .feature-card:hover img { transform: scale(1.04); }
    .feature-card .scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(10,14,11,.94) 0%, rgba(10,14,11,.45) 45%, rgba(10,14,11,0) 75%); }
    .play-ring { display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: var(--cream); color: #0f1a12; box-shadow: 0 12px 32px rgba(0,0,0,.45); transition: transform 200ms var(--ease), background 200ms var(--ease); }
    .feature-card:hover .play-ring, .reel-card:hover .play-ring { transform: scale(1.08); background: var(--lime); }

    .reel-row { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 4px 4px 18px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
    .reel-row::-webkit-scrollbar { display: none; }
    /* En cuadritos: portadas 4:5 en la misma fila deslizable que los reels. */
    .cuad-card { flex: 0 0 auto; width: clamp(200px, 21vw, 260px); display: flex; flex-direction: column; gap: 10px; padding: 0; border: 0; background: none; color: inherit; text-align: left; cursor: pointer; scroll-snap-align: start; font-family: var(--font); }
    .cuad-img { position: relative; display: block; aspect-ratio: 4/5; border-radius: 14px; overflow: hidden; background: #0e1a12; border: 1px solid var(--line); }
    .cuad-img img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
    .cuad-card:hover .cuad-img img { transform: scale(1.03); }
    .cuad-n { position: absolute; top: 10px; right: 10px; display: inline-flex; align-items: center; gap: 5px; background: rgba(10,14,11,.8); color: var(--cream); font-weight: 700; font-size: 12px; letter-spacing: .06em; padding: 4px 8px; border-radius: 6px; font-variant-numeric: tabular-nums; }
    .cuad-txt { display: flex; flex-direction: column; gap: 3px; padding: 0 2px; }
    .cuad-txt strong { font-weight: 700; font-size: 14px; line-height: 1.3; color: var(--cream); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .cuad-txt span { font-weight: 600; font-size: 12px; color: var(--cream-55); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
    .cuad-cierre { flex: 0 0 auto; width: clamp(200px, 21vw, 260px); aspect-ratio: 4/5; border-radius: 14px; border: 1.5px dashed var(--line-strong); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 20px; text-align: center; color: var(--cream); text-decoration: none; scroll-snap-align: start; transition: border-color 160ms var(--ease); }
    .cuad-cierre:hover { border-color: var(--lime); }
    .cuad-cierre strong { font-weight: 800; font-size: 17px; line-height: 1.25; }
    .cuad-cierre span { font-size: 13px; color: var(--cream-55); }
    .cuad-visor { position: fixed; inset: 0; z-index: 10000; background: rgba(8,10,9,.92); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 20px 16px; overflow-y: auto; }
    .cuad-visor-caja { position: relative; width: 100%; max-width: 1040px; display: grid; grid-template-columns: auto minmax(0, 340px); gap: 28px; align-items: center; justify-content: center; }
    .cuad-cerrar { position: fixed; top: 16px; right: 16px; z-index: 1; background: rgba(246,243,238,.1); }
    .cuad-lamina { position: relative; height: min(82vh, 760px); aspect-ratio: 4/5; max-width: 100%; border-radius: 16px; overflow: hidden; background: #0e1a12; box-shadow: 0 40px 90px rgba(0,0,0,.6); touch-action: pan-y; }
    .cuad-lamina img { width: 100%; height: 100%; object-fit: cover; user-select: none; -webkit-user-drag: none; }
    .cuad-flecha { position: absolute; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(10,14,11,.75); color: var(--cream); display: flex; align-items: center; justify-content: center; cursor: pointer; }
    .cuad-flecha:disabled { opacity: 0; pointer-events: none; }
    .cuad-prev { left: 10px; } .cuad-next { right: 10px; }
    .cuad-puntos { position: absolute; left: 0; right: 0; bottom: 10px; display: flex; justify-content: center; gap: 5px; }
    .cuad-puntos i { display: block; width: 6px; height: 6px; border-radius: 50%; background: rgba(246,243,238,.35); transition: width .2s var(--ease), background .2s var(--ease); }
    .cuad-puntos i.on { width: 18px; border-radius: 3px; background: var(--lime); }
    .cuad-info { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    @media (max-width: 860px) {
      .cuad-visor { align-items: flex-start; padding-top: 72px; }
      .cuad-visor-caja { grid-template-columns: minmax(0, 1fr); gap: 18px; }
      .cuad-lamina { height: auto; width: 100%; }
    }
    .reel-card { position: relative; flex: 0 0 auto; width: clamp(190px, 22vw, 250px); aspect-ratio: 9/16; border-radius: 16px; overflow: hidden; background: #0e1a12; scroll-snap-align: start; cursor: pointer; border: 1px solid var(--line); padding: 0; text-align: left; color: inherit; }
    .reel-card img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .8s var(--ease); }
    .reel-card:hover img { transform: scale(1.05); }
    .reel-card .scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(10,14,11,.92) 0%, rgba(10,14,11,.2) 50%, rgba(10,14,11,.15) 100%); }
    .reel-card .play-ring { width: 44px; height: 44px; }
    /* Última tarjeta de la fila: el salto a Instagram. Misma silueta que un
       reel para que pertenezca a la fila, con el degradado de la marca
       apagado sobre el fondo del sitio para que invite sin gritar. */
    .reel-cta { display: flex; flex-direction: column; justify-content: space-between; padding: 18px; text-decoration: none; }
    .reel-cta::before { content: ""; position: absolute; inset: 0; background: radial-gradient(125% 95% at 18% 108%, #f77737 0%, #e1306c 34%, #833ab4 64%, transparent 84%); opacity: .5; transition: opacity .5s var(--ease); }
    .reel-cta:hover::before { opacity: .78; }
    .reel-cta > * { position: relative; z-index: 1; }
    .reel-cta .ig-ring { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #fff; background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.3); transition: background .3s var(--ease), transform .3s var(--ease); }
    .reel-cta:hover .ig-ring { background: rgba(255,255,255,.26); transform: scale(1.08); }

    .prog-row { display: grid; grid-template-columns: 120px 1fr auto; gap: 18px; align-items: center; padding: 18px 16px; border-top: 1px solid var(--line); border-radius: 0; transition: background 160ms var(--ease); }
    .prog-row:last-child { border-bottom: 1px solid var(--line); }
    .prog-row.active { background: linear-gradient(90deg, rgba(82,184,112,.16), rgba(82,184,112,.02)); border-radius: 12px; border-color: transparent; }
    @media (max-width: 560px) { .prog-row { grid-template-columns: 1fr; gap: 10px; padding: 16px 4px; } .prog-row.active { padding: 16px 12px; } .prog-row > :last-child:not(:nth-child(2)) { justify-self: start !important; } }
    /* El retrato del conductor; sin foto, sus iniciales. */
    .prog-foto { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid var(--line-strong); background: #1c3324; }
    .prog-row { padding-top: 12px; padding-bottom: 12px; }
    .prog-row .prog-foto { width: clamp(92px, 9vw, 112px); height: clamp(92px, 9vw, 112px); border-width: 1px; border-radius: 14px; }
    .prog-row.active .prog-foto { box-shadow: 0 0 0 2px var(--lime); }
    /* En grande, al lado de la parrilla: quien está al aire o quien sigue. */
    .prog-destacado { display: none; }
    @media (min-width: 1024px) { .prog-destacado { position: relative; display: block; width: 100%; margin-top: 12px; border-radius: 18px; overflow: hidden; border: 1px solid var(--line-strong); background: #1c3324; } }
    .prog-destacado img { display: block; width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; }
    .prog-destacado figcaption { padding: 14px 18px 16px; background: #16241b; }
    /* «Ahora suena» del inicio, con la cara del conductor. */
    .aire { display: flex; align-items: center; gap: 16px; padding: 14px 18px 14px 14px; border-radius: 16px; background: rgba(246,243,238,.05); border: 1px solid var(--line); max-width: 520px; }
    .aire-foto { flex: 0 0 auto; width: clamp(92px, 9vw, 112px); aspect-ratio: 1; border-radius: 12px; object-fit: cover; background: #1c3324; }
    .aire-sigue { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); }
    .prog-foto-iniciales { display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; letter-spacing: .04em; color: var(--cream-70); }
    .prog-row.active .prog-foto { border-color: var(--lime); }
    .prog-entrevista { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; margin-top: 4px; padding: 0; border: 0; background: transparent; color: var(--green); font-family: var(--font); font-weight: 700; font-size: 13px; cursor: pointer; transition: color 150ms var(--ease); }
    .prog-entrevista:hover { color: var(--lime); text-decoration: underline; text-underline-offset: 3px; }

    .soc-row { display: grid; grid-template-columns: minmax(220px, 1fr) 2fr auto; gap: 24px; align-items: center; padding: 22px 10px; border-top: 1px solid var(--line-strong); color: inherit; text-decoration: none; transition: background 160ms var(--ease); }
    li:last-child > .soc-row { border-bottom: 1px solid var(--line-strong); }
    .soc-row:hover { background: rgba(246,243,238,.05); }
    .soc-what { font-weight: 400; font-size: 16px; line-height: 1.5; color: var(--cream-70); }
    .soc-cta { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 15px; color: var(--cream); white-space: nowrap; transition: color 160ms var(--ease); }
    .soc-row:hover .soc-cta { color: var(--lime); }
    @media (max-width: 720px) {
      .soc-row { grid-template-columns: 1fr auto; gap: 8px 14px; padding: 18px 4px; }
      .soc-what { grid-column: 1 / -1; order: 3; font-size: 15px; }
    }

    .region-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    @media (max-width: 1023px) { .region-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } }
    @media (max-width: 639px) { .region-card { min-height: 200px !important; } .region-sub { display: none; } }

    .hito { display: grid; grid-template-columns: clamp(84px, 9vw, 120px) 1fr; gap: 18px; align-items: baseline; padding: 22px 0; border-top: 1px solid var(--line-strong); }
    .hito:last-child { border-bottom: 1px solid var(--line-strong); }
    @media (max-width: 480px) { .hito { grid-template-columns: 1fr; gap: 6px; } }
    .faq-item { border-top: 1px solid var(--line-strong); }
    .faq-item:last-child { border-bottom: 1px solid var(--line-strong); }
    .faq-item summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 0; min-height: 44px; font-weight: 700; font-size: clamp(16px, 1.4vw, 18px); line-height: 1.35; color: var(--cream); }
    .faq-item summary::-webkit-details-marker { display: none; }
    .faq-item summary:hover { color: var(--lime); }
    .faq-item summary:focus-visible { outline: 2px solid var(--lime); outline-offset: 4px; }
    .faq-item summary svg { flex: 0 0 auto; transition: transform .25s var(--ease); }
    .faq-item[open] summary svg { transform: rotate(180deg); }
    .faq-item p { padding: 0 0 20px; font-size: clamp(15px, 1.3vw, 17px); line-height: 1.6; color: var(--cream-70); max-width: 62ch; }

    .region-card { position: relative; display: block; border-radius: 16px; overflow: hidden; min-height: 320px; cursor: pointer; border: 1px solid var(--line); padding: 0; text-align: left; color: inherit; width: 100%; background: #0e1a12; }
    .region-card img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .9s var(--ease), filter .5s var(--ease); }
    .region-card:hover img { transform: scale(1.05); filter: brightness(1.08); }

    .footer-link { color: var(--cream-70); text-decoration: none; display: inline-flex; align-items: center; min-height: 36px; transition: color 150ms var(--ease); }
    .footer-link:hover { color: var(--green); }


    /* Video del header: la miniatura con el play de la marca; el iframe de
       YouTube recién se carga al tocarla. */
    .yt-facade { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: #0e1a12; color: var(--cream); cursor: pointer; text-align: left; font-family: var(--font); }
    .yt-facade img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .9s var(--ease); }
    .yt-facade:hover img { transform: scale(1.03); }
    .yt-facade .play-ring { position: absolute; left: 50%; top: 50%; margin: -36px 0 0 -36px; width: 72px; height: 72px; }
    .yt-facade:hover .play-ring { transform: scale(1.08); background: var(--lime); }

    .pantalla { background: var(--ink-2); border: 1px solid var(--line-strong); border-radius: 18px; padding: 8px; box-shadow: 0 2px 0 rgba(0,0,0,.5), 0 18px 40px rgba(0,0,0,.35); }
    .pantalla-barra { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 10px 14px; }
    .pantalla-pie { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 14px 10px 8px; }
    .pantalla-link { flex-shrink: 0; display: inline-flex; align-items: center; gap: 2px; min-height: 44px; font-weight: 700; font-size: 14px; color: var(--lime); text-decoration: none; white-space: nowrap; }
    .pantalla-link:hover { text-decoration: underline; text-underline-offset: 4px; }
    @media (max-width: 480px) { .pantalla-pie { flex-direction: column; align-items: flex-start; gap: 2px; padding-bottom: 2px; } }

    /* Las utilidades de Tailwind v4 viven en una capa y pierden contra estas
       reglas sin capa (un .icon-btn con «hidden» se seguía viendo), así que
       lo que se oculta por ancho de pantalla usa estas clases. */
    @media (max-width: 639px) { .hide-sm-down { display: none !important; } }
    @media (min-width: 640px) { .hide-sm-up { display: none !important; } }
    @media (min-width: 1024px) { .hide-lg-up { display: none !important; } }

    ::-webkit-scrollbar { height: 6px; width: 10px; }
    ::-webkit-scrollbar-track { background: var(--ink); }
    ::-webkit-scrollbar-thumb { background: var(--green-deep); border-radius: 4px; }
    ::selection { background: var(--lime); color: #111; }
  `}</style>
);

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const K = (style) => ({ fontFamily: "var(--font)", ...style });

/* ─── Espacios publicitarios ────────────────────────────────────────────────
   Cada espacio se enciende y se edita en /admin → Publicidad, y se guarda en
   settings.publicidad.<espacio> = { on, nombre, logo, url, frase, cta, color,
   imagen }. Apagado o sin nombre, el espacio no deja rastro en la página.
   ?publicidad=demo llena todos los espacios con marcas inventadas, para
   mostrarle a un cliente cómo se vería (también por letras: ?publicidad=ac). */
const ADS = (() => {
  if (typeof window === "undefined") return "";
  const v = (new URLSearchParams(window.location.search).get("publicidad") || "").toLowerCase();
  return v === "demo" ? "abcd" : v;
})();
const DEMO_AUTO = { nombre: "Automotora Lonquimay", Icono: Car, tinta: "#F2B33D", color: "#10294d", frase: "Camionetas 4×4 con bono de $2.000.000 hasta el 31 de diciembre.", cta: "Ver ofertas", demo: true };
const DEMO_CLINICA = { nombre: "Clínica Los Notros", Icono: HeartPulse, tinta: "#FF8A7A", color: "", frase: "Urgencia 24 horas en el centro de Temuco.", cta: "Pedir hora", demo: true };
const ESPACIOS = {
  podcast: ["a", DEMO_AUTO],
  albiverde: ["a", DEMO_CLINICA],
  noticias: ["a", DEMO_AUTO],
  tiempo: ["a", DEMO_CLINICA],
  player: ["c", DEMO_AUTO],
  franjaPodcast: ["b", DEMO_CLINICA],
  franjaReels: ["b", DEMO_AUTO],
  reel: ["d", DEMO_AUTO],
};
const texto = (v) => (typeof v === "string" ? v.trim() : "");
const urlSegura = (u) => (/^https?:\/\//i.test(texto(u)) ? texto(u) : "");
const colorSeguro = (c) => (/^#[0-9a-f]{6}$/i.test(texto(c)) ? texto(c) : "");
function useAviso(espacio) {
  const { settings } = useSiteContent();
  const hidratado = useHidratado();
  const [letra, demo] = ESPACIOS[espacio];
  if (hidratado && ADS.includes(letra)) return demo;
  const a = settings?.publicidad?.[espacio];
  if (!a || a.on !== true || !texto(a.nombre)) return null;
  return { nombre: texto(a.nombre), logo: texto(a.logo), imagen: texto(a.imagen), url: urlSegura(a.url), frase: texto(a.frase), cta: texto(a.cta), color: colorSeguro(a.color) };
}
function EnlaceAviso({ aviso, children, ...props }) {
  if (aviso.demo) return <a href="#" onClick={(e) => e.preventDefault()} {...props}>{children}</a>;
  if (!aviso.url) return <span {...props}>{children}</span>;
  return <a href={aviso.url} target="_blank" rel="sponsored noopener noreferrer" {...props}>{children}</a>;
}
function Marca({ aviso, size = 15 }) {
  if (aviso.logo) return <img src={aviso.logo} alt={aviso.nombre} loading="lazy" decoding="async" style={{ height: Math.round(size * 1.7), width: "auto", maxWidth: size * 11, objectFit: "contain" }} />;
  return (
    <span style={K({ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: size, letterSpacing: "-0.01em", color: "var(--cream)", whiteSpace: "nowrap" })}>
      {aviso.Icono && <aviso.Icono size={size + 3} color={aviso.tinta} aria-hidden="true" />}{aviso.nombre}
    </span>
  );
}
function Presenta({ espacio, verbo = "Presenta" }) {
  const aviso = useAviso(espacio);
  if (!aviso) return null;
  return (
    <EnlaceAviso aviso={aviso} style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 12px", border: "1px solid var(--line-strong)", borderRadius: 999, textDecoration: "none" }}>
      <span className="meta" style={{ fontSize: 11 }}>{verbo}</span><Marca aviso={aviso} size={14} />
    </EnlaceAviso>
  );
}
function FranjaPublicidad({ espacio }) {
  const aviso = useAviso(espacio);
  if (!aviso) return null;
  const conBoton = aviso.demo || aviso.url;
  return (
    <aside aria-label="Publicidad" style={{ background: aviso.color || "var(--ink-3)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px 28px", flexWrap: "wrap", paddingTop: 22, paddingBottom: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          <span className="meta" style={{ fontSize: 11 }}>Publicidad</span>
          <div style={{ display: "flex", alignItems: "center", gap: "6px 18px", flexWrap: "wrap" }}>
            <Marca aviso={aviso} size={22} />
            {aviso.frase && <span style={K({ fontSize: 15, color: "var(--cream-70)" })}>{aviso.frase}</span>}
          </div>
        </div>
        {conBoton && <EnlaceAviso aviso={aviso} className="btn btn-ghost btn-sm">{aviso.cta || "Conocer más"} <ArrowUpRight size={15} aria-hidden="true" /></EnlaceAviso>}
      </div>
    </aside>
  );
}
function ReelPublicidad({ espacio }) {
  const aviso = useAviso(espacio);
  if (!aviso) return null;
  const rotulo = <span className="meta" style={{ fontSize: 11, color: "rgba(255,255,255,.78)" }}>Publicidad</span>;
  if (aviso.imagen) {
    return (
      <EnlaceAviso aviso={aviso} className="reel-card" aria-label={`Publicidad: ${aviso.nombre}`} style={{ display: "block", borderColor: "var(--line-strong)" }}>
        <img src={aviso.imagen} alt={aviso.nombre} width="405" height="720" loading="lazy" decoding="async" />
        <div style={{ position: "absolute", top: 12, left: 12, padding: "4px 8px", borderRadius: 6, background: "rgba(10,14,11,.7)" }}>{rotulo}</div>
      </EnlaceAviso>
    );
  }
  return (
    <EnlaceAviso aviso={aviso} className="reel-card" aria-label={`Publicidad: ${aviso.nombre}`}
      style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 18, textDecoration: "none", background: aviso.color || "var(--ink-3)", borderColor: "var(--line-strong)" }}>
      {rotulo}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {aviso.logo
          ? <Marca aviso={aviso} size={26} />
          : <>
            {aviso.Icono && <aviso.Icono size={34} color={aviso.tinta} aria-hidden="true" />}
            <p style={K({ fontWeight: 800, fontSize: 20, lineHeight: 1.1, letterSpacing: "-0.01em", color: "#fff" })}>{aviso.nombre}</p>
          </>}
        {aviso.frase && <p style={K({ fontSize: 13, lineHeight: 1.4, color: "rgba(255,255,255,.8)" })}>{aviso.frase}</p>}
        {(aviso.demo || aviso.url) && <span style={K({ fontWeight: 700, fontSize: 13, color: "#fff", display: "flex", alignItems: "center", gap: 4 })}>{aviso.cta || "Conocer más"} <ArrowUpRight size={15} aria-hidden="true" /></span>}
      </div>
    </EnlaceAviso>
  );
}
function AlAireCon({ movil = false }) {
  const aviso = useAviso("player");
  if (!aviso) return null;
  if (movil) {
    return (
      <EnlaceAviso aviso={aviso} className="hide-sm-up" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", height: 26, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "rgba(17,19,17,.94)", borderTop: "1px solid var(--line)", textDecoration: "none" }}>
        <span className="meta" style={{ fontSize: 10 }}>Al aire con</span><Marca aviso={aviso} size={12} />
      </EnlaceAviso>
    );
  }
  return (
    <EnlaceAviso aviso={aviso} className="hide-sm-down" style={{ display: "flex", flexDirection: "column", gap: 3, borderLeft: "1px solid var(--line-strong)", paddingLeft: 14, marginLeft: 4, textDecoration: "none" }}>
      <span className="meta" style={{ fontSize: 10 }}>Al aire con</span>
      <Marca aviso={aviso} size={13} />
    </EnlaceAviso>
  );
}
function ConMarca({ espacio, porDefecto }) {
  const aviso = useAviso(espacio);
  return aviso ? <>con <strong style={{ fontWeight: 800 }}>{aviso.nombre}</strong></> : porDefecto;
}

const Waveform = ({ color = "#52B870", height = 24 }) => (
  <div aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: 3, height }}>
    {[0, 0.1, 0.2, 0.3, 0.4].map((d, i) => (
      <div key={i} className="wave-bar" style={{ width: 4, height, background: color, borderRadius: 2, animationDelay: `${d}s` }} />
    ))}
  </div>
);

// Mosaico verde: la misma textura pixelada de los thumbnails de Araucana
// Digital, generada como SVG determinista (misma semilla → mismo dibujo).
function mosaicDataUri(seed = 7, cols = 26, rows = 14, cell = 48) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const palette = ["#0b2416", "#123320", "#1a4a2a", "#23683a", "#2f8a45", "#4aab55", "#7ccb68", "#a8de5e"];
  const weights = [0.30, 0.22, 0.17, 0.12, 0.09, 0.05, 0.03, 0.02];
  let rects = "";
  const pickColor = () => { const r = rnd(); let acc = 0; for (let i = 0; i < weights.length; i++) { acc += weights[i]; if (r <= acc) return palette[i]; } return palette[0]; };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${pickColor()}"/>`;
  }
  // Bloques grandes (2×2) para romper la regularidad, como en las miniaturas.
  for (let i = 0; i < Math.floor(cols * rows * 0.05); i++) {
    const x = Math.floor(rnd() * (cols - 1)), y = Math.floor(rnd() * (rows - 1));
    rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell * 2}" height="${cell * 2}" fill="${pickColor()}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell}" height="${rows * cell}" shape-rendering="crispEdges">${rects}</svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}

function Mosaic({ seed = 7, opacity = 0.35, style, drift = true, mask = "linear-gradient(to bottom, rgba(0,0,0,.9), rgba(0,0,0,.35) 60%, transparent)" }) {
  const uri = useMemo(() => mosaicDataUri(seed), [seed]);
  return (
    <div aria-hidden="true" className={drift ? "mosaic-drift" : undefined} style={{
      position: "absolute", inset: 0, pointerEvents: "none", opacity,
      backgroundImage: uri, backgroundSize: "1248px 672px", backgroundRepeat: "repeat",
      WebkitMaskImage: mask, maskImage: mask,
      ...style,
    }} />
  );
}

const cleanTitle = (t = "") => t.replace(/#shorts?/gi, "").replace(/\|\s*Araucana Digital\s*$/i, "").replace(/\s{2,}/g, " ").trim();

// Extract YouTube videoId from common URL formats
function getYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : null;
}

// La portada se prerenderiza en el build (scripts/prerender.mjs) y el navegador
// la hidrata. Todo lo que depende de la hora, la fecha o la URL de quien visita
// tiene que pintar lo mismo que el HTML del build en el primer render; con esto
// se calcula recién después de hidratar (en el servidor y durante la hidratación
// vale false, y React re-renderiza con true apenas termina).
const sinSuscripcion = () => () => {};
function useHidratado() {
  return useSyncExternalStore(sinSuscripcion, () => true, () => false);
}

// Contador que avanza cada minuto: sirve para recalcular el programa al aire
// sin llamar setState dentro del cuerpo del efecto.
function useMinuteTick() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);
  return tick;
}

// Reveal on scroll (una coreografía por sección; visible de inmediato con
// prefers-reduced-motion porque el CSS anula la transición).
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { el?.classList.add("in"); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ─── Podcast y reels (lista manual de /admin) ────────────────────────────── */
// content.videos es la lista completa y ordenada a mano en /admin → «Podcast y
// reels»: [{ youtube, title, kind }], donde kind "short" es un reel vertical y
// cualquier otro valor (o ninguno) es un capítulo. El orden de la lista es el
// orden de la portada: los links nuevos entran arriba, así que el primer
// capítulo es el más nuevo (ver repartirCapitulos).
//
// Antes esto salía de /api/youtube, que leía los feeds Atom del canal. YouTube
// los dio de baja (404 para cualquier canal, sep 2026), así que la lista pasó a
// ser manual: no depende de ningún servicio externo y la portada no hace un
// fetch extra. Sin feed no hay fecha ni vistas, y tampoco tendría sentido
// mostrarlas: el orden es editorial, no cronológico.
function toVideoItem(v, vertical) {
  const id = getYouTubeId(v?.youtube);
  if (!id) return null;
  return {
    id,
    title: v.title || "",
    url: vertical ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
    // En un short, hqdefault es la miniatura diseñada que se subió a YouTube;
    // oar2 es un cuadro del propio video, que es lo que se quiere en la fila
    // vertical. Si el video no tiene oar2, la tarjeta cae a hqdefault.
    thumb: vertical ? `https://i.ytimg.com/vi/${id}/oar2.jpg` : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    thumbHd: vertical ? `https://i.ytimg.com/vi/${id}/oar2.jpg` : `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    thumbFallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    // Opcionales, desde /admin: la serie agrupa sus capítulos en una sola
    // tarjeta o fila, el tema se muestra bajo el título y `added` es el día
    // en que se pegó el link (para el «Estreno de hoy» del header).
    serie: typeof v.serie === "string" ? v.serie.trim() : "",
    tema: typeof v.tema === "string" ? v.tema.trim() : "",
    added: typeof v.added === "string" ? v.added : "",
    // Para la «Entrevista de la semana»: la frase va en grande y el invitado
    // con su cargo debajo. /admin los saca del título al marcar el ★ y se
    // pueden corregir ahí. `peso` marca a las autoridades y figuras: si no
    // hay ★ vigente, la entrevista de la semana es la última de ellas.
    frase: typeof v.frase === "string" ? v.frase.trim() : "",
    invitado: typeof v.invitado === "string" ? v.invitado.trim() : "",
    cargo: typeof v.cargo === "string" ? v.cargo.trim() : "",
    peso: v.peso === true,
    // Reels de «Temuco, Mi Ciudad»: el capítulo del que salió el momento.
    de: typeof v.de === "string" ? getYouTubeId(v.de) || v.de.trim() : "",
  };
}

// Hoy en Chile como AAAA-MM-DD (el formato sueco da justo eso), para comparar
// con las fechas que guarda /admin sin depender de la zona del navegador.
const hoyChile = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Santiago" });

// Orden de los filtros por tema de la lista de capítulos (los mismos temas
// que ofrece /admin); un tema que no esté acá va al final. Las series van
// juntas en «Especiales».
const TEMAS_ORDEN = ["Política", "Deporte", "Salud", "Cultura", "Negocios", "Sociedad"];
const ESPECIALES = "Especiales";
// La serie que tiene sección propia en la portada (ClubSection). Sus capítulos
// se marcan en /admin con este nombre en el campo «Serie»; como ya tienen su
// lugar, no se repiten como fila en «Más capítulos» ni en «Especiales».
const SERIE_CLUB = "Deportes Temuco";
// Sección temporal del Fondo de Medios (FondoSection): mientras esté encendida
// en /admin, los capítulos con esta serie tienen su propio lugar en la portada
// y tampoco se repiten en la lista. Apagada, la sección no existe y la serie
// vuelve a ser una fila más de «Más capítulos», así que nada se pierde.
const SERIE_FONDO = "#FFMCS2026";
const fondoActivo = (settings) => settings?.fondoMedios?.enabled === true;
const conSeccion = (serie, settings) => serie === SERIE_CLUB || (serie === SERIE_FONDO && fondoActivo(settings));

// Cada lugar de la portada tiene un solo rol, así ningún capítulo sale dos veces:
// - Arriba (reproductor del header): el ▶ fijado en /admin o, si no hay, el
//   capítulo más nuevo, que es el primero de la lista. Con el vivo encendido
//   la señal ocupa ese lugar y no hay capítulo arriba.
// - Destacado (sección Podcast): la «Entrevista de la semana». Es el ★, salvo
//   que haya vencido (/admin le pone 7 días al marcarlo) o sea el mismo de
//   arriba; si no, la última destacada (casilla `peso` en /admin), y si no
//   hay ninguna, el siguiente de la lista. Si el ★ es parte de una serie, se
//   muestra la serie completa; si no y hay dos o más destacadas, se muestran
//   todas en una fila, como una serie, con la de la semana en grande.
// - La lista: todo lo demás, con cada otra serie reducida a una sola fila.
function repartirCapitulos(episodes, settings, loading, hoy) {
  const buscar = (url) => {
    const id = getYouTubeId(url);
    return id ? episodes.find((e) => e.id === id) || null : null;
  };
  const live = Boolean(settings.liveVideo?.enabled);
  const fijadoId = getYouTubeId(settings.offlineVideo);
  // Mientras llega /api/content la lista es la del bundle, que puede estar
  // vieja: sin ▶ fijado todavía no se elige nada.
  const arriba = live ? null : fijadoId ? buscar(settings.offlineVideo) : loading ? null : episodes[0] || null;
  const arribaId = live ? null : fijadoId || arriba?.id || null;

  const vencido = Boolean(settings.featuredUntil) && Boolean(hoy) && hoy > settings.featuredUntil;
  const marcado = vencido ? null : buscar(settings.featuredEpisode);
  const elegido = marcado && marcado.id !== arribaId ? marcado : null;
  // Las destacadas de la serie del club se lucen en su propia sección
  // (ClubCancha), no en la fila del podcast.
  const pesos = episodes.filter((e) => e.peso && e.serie !== SERIE_CLUB);
  const depeso = elegido ? null : pesos.find((e) => e.id !== arribaId) || null;
  const featured = elegido || depeso || episodes.find((e) => e.id !== arribaId) || null;
  // Sólo se llama «Entrevista de la semana» lo que eligió alguien: el ★ o una
  // destacada. El capítulo que cae por descarte sigue como «Capítulo destacado».
  const semana = Boolean(elegido || depeso);

  // La fila de destacadas: todas las marcadas, de la más nueva a la más
  // antigua, con el ★ al principio si no estaba marcado. Incluye la que está
  // arriba en el header (es parte de la colección), pero nunca parte en ella.
  // Con una sola no hay fila: va la tarjeta grande sola.
  let destacadas = elegido?.serie ? [] : elegido && !elegido.peso ? [elegido, ...pesos] : pesos;
  if (destacadas.filter((e) => e.id !== arribaId).length < 2) destacadas = [];

  const serie = destacadas.length ? "" : featured?.serie || "";
  // La lista va del más nuevo al más antiguo; la serie se numera al revés.
  const capitulos = serie ? episodes.filter((e) => e.serie === serie).reverse() : [];
  const enGrande = serie ? capitulos : destacadas.length ? destacadas : [featured];
  const fuera = new Set([arribaId, ...enGrande.map((c) => c?.id)].filter(Boolean));

  const items = [];
  const grupos = new Map();
  for (const e of episodes) {
    if (fuera.has(e.id) || conSeccion(e.serie, settings)) continue;
    if (!e.serie) { items.push({ tipo: "capitulo", key: e.id, ep: e }); continue; }
    let g = grupos.get(e.serie);
    if (!g) {
      g = { tipo: "serie", key: `serie:${e.serie}`, serie: e.serie, capitulos: [] };
      grupos.set(e.serie, g);
      items.push(g);
    }
    g.capitulos.push(e);
  }

  let arribaLabel = "Señal 95.9 FM";
  if (live) arribaLabel = "En vivo ahora";
  else if (arriba?.added && arriba.added === hoy) arribaLabel = "Estreno de hoy";
  else if (arriba && !fijadoId) arribaLabel = "Último capítulo";
  else if (arribaId || getYouTubeId(settings.liveStreamUrl)) arribaLabel = "Video destacado";

  const proximo = serie && typeof settings.featuredSeriesNext === "string" ? settings.featuredSeriesNext.trim() : "";
  const estrella = Boolean(elegido);
  return { live, arriba, arribaId, arribaLabel, featured, semana, estrella, destacadas, serie, capitulos, proximo, items };
}

function useYouTube() {
  const content = useSiteContent();
  const videos = content.videos;
  const fondo = fondoActivo(content.settings);
  // `loaded` lo pone App cuando llega /api/content: mientras tanto se ven los
  // esqueletos y no los videos del bundle, que pueden estar desactualizados.
  const loading = !content.loaded;
  return useMemo(() => {
    const list = Array.isArray(videos) ? videos : [];
    const reels = list.filter((v) => v?.kind === "short").map((v) => toVideoItem(v, true)).filter(Boolean);
    // La fila de reels muestra sólo los marcados «Destacado» en /admin (el
    // mismo campo `peso` de los capítulos). Si no hay ninguno marcado, van
    // los 12 más nuevos: la sección no desaparece y la fila no se hace eterna
    // (el resto está a un toque, en la tarjeta de Instagram que la cierra).
    // Con la sección del Fondo de Medios encendida, sus reels viven ahí (bajo
    // cada entrevista) y no se repiten en la fila general.
    const delFondo = (r) => fondo && r.serie === SERIE_FONDO;
    const resto = reels.filter((r) => !delFondo(r));
    const destacados = resto.filter((r) => r.peso);
    const episodes = list.filter((v) => v?.kind !== "short").map((v) => toVideoItem(v, false)).filter(Boolean);
    // En el orden en que se ven en la sección (el resumen y después cada
    // entrevista con sus momentos), para que «siguiente» en el reproductor
    // siga ese mismo recorrido.
    const lugar = (r) => (r.de ? episodes.findIndex((e) => e.id === r.de) : -1);
    return {
      loading,
      episodes,
      shorts: destacados.length ? destacados : resto.slice(0, 12),
      fondoReels: reels.filter(delFondo).sort((a, b) => lugar(a) - lugar(b)),
    };
  }, [videos, loading, fondo]);
}

/* ─── Video modal (reproductor embebido) ──────────────────────────────────── */
function VideoModal({ video, vertical = false, onClose, playlist = [], onNavigate }) {
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const idx = playlist.findIndex((v) => v.id === video.id);
  const prev = idx > 0 ? playlist[idx - 1] : null;          // más reciente
  const next = idx >= 0 && idx < playlist.length - 1 ? playlist[idx + 1] : null; // anterior en el tiempo
  // Las flechas leen prev/next desde un ref para que el efecto de foco y
  // teclado se monte una sola vez y no vuelva a enfocar "Cerrar" al navegar.
  const navRef = useRef({ prev: null, next: null, onNavigate: null });
  useEffect(() => { navRef.current = { prev, next, onNavigate }; }, [prev, next, onNavigate]);

  useEffect(() => {
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { onClose(); return; }
      const nav = navRef.current;
      if (e.key === "ArrowLeft" && nav.prev && nav.onNavigate) { nav.onNavigate(nav.prev); return; }
      if (e.key === "ArrowRight" && nav.next && nav.onNavigate) { nav.onNavigate(nav.next); return; }
      if (e.key !== "Tab" || !boxRef.current) return;
      const f = boxRef.current.querySelectorAll('button, a[href], iframe, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); prevFocus?.focus?.(); };
  }, [onClose]);

  const title = cleanTitle(video.title);
  const label = vertical ? "reel" : "capítulo";
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(8,10,9,.88)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 16px" }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: vertical ? 420 : 1040, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <p style={K({ fontWeight: 700, fontSize: 15, color: "var(--cream)", lineHeight: 1.3, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" })}>{title}</p>
          <button ref={closeRef} onClick={onClose} className="icon-btn" aria-label="Cerrar video" style={{ flexShrink: 0, background: "rgba(246,243,238,.08)" }}><X size={20} /></button>
        </div>
        <div style={{ position: "relative", width: "100%", aspectRatio: vertical ? "9/16" : "16/9", maxHeight: "78vh", borderRadius: 16, overflow: "hidden", background: "#000", border: "1px solid var(--line-strong)", boxShadow: "0 40px 90px rgba(0,0,0,.6)" }}>
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {playlist.length > 1 && onNavigate && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => prev && onNavigate(prev)} disabled={!prev} aria-label={prev ? `${vertical ? "Reel" : "Capítulo"} más reciente: ${cleanTitle(prev.title)}` : `No hay ${label} más reciente`} style={{ opacity: prev ? 1 : .4, maxWidth: "48%" }}>
              <ChevronLeft size={16} aria-hidden="true" /> <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>Más reciente</span>
            </button>
            <span className="meta" style={{ whiteSpace: "nowrap" }}>{idx + 1} / {playlist.length}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => next && onNavigate(next)} disabled={!next} aria-label={next ? `${vertical ? "Reel" : "Capítulo"} anterior: ${cleanTitle(next.title)}` : `No hay ${label} anterior`} style={{ opacity: next ? 1 : .4, maxWidth: "48%" }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{vertical ? "Siguiente reel" : "Capítulo anterior"}</span> <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <a href={video.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><SvgYoutube size={16} /> Ver en YouTube <ArrowUpRight size={14} /></a>
          <a href={`${YT_CHANNEL}?sub_confirmation=1`} target="_blank" rel="noreferrer" className="btn btn-red btn-sm">Suscribirse al canal</a>
        </div>
      </div>
    </div>
  );
}

/* ─── Live player (hero) ──────────────────────────────────────────────────── */
// Videos de fondo cuando no hay transmisión: se elige uno al azar por visita
// para que el header no muestre siempre el mismo loop.
const BG_VIDEOS = ["/bg-placeholder.mp4", "/bg-estudio.mp4", "/bg-araucania.mp4"];
const BG_VIDEO = BG_VIDEOS[Math.floor(Math.random() * BG_VIDEOS.length)];

// El video es decorativo (va bajo un overlay oscuro): en pantallas chicas,
// con prefers-reduced-motion o con ahorro de datos activo no se descarga.
const useBgVideoEnabled = () => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 768px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!mobile.matches && !reduced.matches && navigator.connection?.saveData !== true);
    update();
    mobile.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => { mobile.removeEventListener("change", update); reduced.removeEventListener("change", update); };
  }, []);
  return enabled;
};

// Extrae el src de un <iframe> pegado en el admin. Renderizamos un <iframe>
// controlado en vez de inyectar HTML crudo (evita XSS y respeta el CSP).
function extractIframeSrc(code) {
  if (!code || typeof code !== "string") return null;
  const m = code.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

// Reproductor HLS (.m3u8) para la señal en vivo de XtreamCast.
// Safari/iOS reproducen HLS de forma nativa; el resto usa hls.js cargado
// bajo demanda (import dinámico) para no inflar el bundle de la portada.
function HlsPlayer({ src }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    let hls;
    let cancelled = false;
    let netRetries = 0;
    const onNativeErr = () => setError(true);
    import("hls.js")
      .then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          hls = new Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(src);
          hls.attachMedia(video);
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (!data.fatal) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR && netRetries < 2) { netRetries += 1; hls.startLoad(); }
            else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) { hls.recoverMediaError(); }
            else { setError(true); hls.destroy(); }
          });
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = src;
          video.addEventListener("error", onNativeErr);
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true));
    return () => { cancelled = true; video.removeEventListener("error", onNativeErr); if (hls) hls.destroy(); };
  }, [src]);

  if (error) return <LiveOffline message="No se pudo cargar la señal en vivo. Intenta recargar en unos minutos." />;
  return (
    <video ref={videoRef} aria-label="Transmisión en vivo" controls autoPlay muted playsInline
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", background: "#000", border: 0 }} />
  );
}

function LiveIframe({ code }) {
  const src = extractIframeSrc(code);
  if (!src) return <LiveOffline />;
  return (
    <iframe title="Transmisión en vivo" src={src}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  );
}

// Estado "sin transmisión": placeholder con video de fondo, el logo, la
// frecuencia y un enlace al podcast.
function LiveOffline({ message = "Sin transmisión de video en este momento" }) {
  const showVideo = useBgVideoEnabled();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0d1a12" }}>
      {showVideo && (
        <video autoPlay loop muted playsInline preload="none" aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}>
          <source src={BG_VIDEO} type="video/mp4" />
        </video>
      )}
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,20,14,0.62)" }} />
      <div style={{ position: "relative", zIndex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 16px" }}>
        <div style={{ position: "relative", width: 80, height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {[0, 0.5, 1.0].map((delay, i) => (
            <div key={i} aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid rgba(82,184,112,0.6)", animation: `signalRing 2.4s ease-out ${delay}s infinite` }} />
          ))}
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(41,98,58,0.85)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, backdropFilter: "blur(4px)" }}>
            <Play size={20} color="#fff" fill="#fff" aria-hidden="true" />
          </div>
        </div>
        <LogoSVG height={38} color="#ffffff" />
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
          <p style={K({ fontWeight: 700, fontSize: 18, color: "var(--green)", letterSpacing: "0.1em" })}>95.9 FM</p>
          <p style={K({ fontWeight: 400, fontSize: 13, color: "rgba(255,255,255,0.78)" })}>{message}</p>
          <a href="#podcast" style={K({ fontWeight: 700, fontSize: 13, color: "var(--lime)", marginTop: 4, textDecoration: "none", display: "inline-flex", minHeight: 44, alignItems: "center", justifyContent: "center" })}>Ver el podcast ↓</a>
        </div>
      </div>
    </div>
  );
}

// `videoId` es el capítulo que le toca arriba según repartirCapitulos: el ▶
// fijado en /admin o, si no hay, el más nuevo de la lista.
// La miniatura del capítulo con el play de la marca. El reproductor de YouTube
// (y sus ~20 solicitudes) sólo se carga cuando alguien lo pide.
function YouTubeFacade({ id, title, label }) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <iframe title={title || label || "Video destacado"} src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&autoplay=1`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
    );
  }
  return (
    <button type="button" className="yt-facade" onClick={() => setOn(true)} aria-label={title ? `Reproducir: ${title}` : `Reproducir ${label || "el video destacado"}`}>
      <img src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`} alt="" fetchPriority="high"
        onError={(e) => { const f = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; if (e.currentTarget.src !== f) e.currentTarget.src = f; }} />
      <span className="play-ring" aria-hidden="true"><Play size={28} fill="currentColor" style={{ marginLeft: 4 }} /></span>
    </button>
  );
}

const LivePlaceholder = ({ videoId, label, title }) => {
  const { settings } = useSiteContent();
  const lv = settings.liveVideo || {};
  if (lv.enabled) {
    if (lv.type === "iframe" && lv.iframeCode) return <LiveIframe code={lv.iframeCode} />;
    if ((lv.type === "hls" || !lv.type) && lv.hlsUrl) return <HlsPlayer key={lv.hlsUrl} src={lv.hlsUrl} />;
  }
  if (!lv.enabled) {
    const ytId = videoId || getYouTubeId(settings.liveStreamUrl);
    if (ytId) return <YouTubeFacade key={ytId} id={ytId} title={title} label={label} />;
  }
  return <LiveOffline />;
};

/* ─── Header ──────────────────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "En vivo",       href: "#inicio" },
  { label: "Podcast",       href: "#podcast" },
  { label: "Deportes Temuco", href: "#albiverde" },
  { label: "Reels",         href: "#reels" },
  { label: "Programación",  href: "#programacion" },
  { label: "Noticias",      href: "#noticias" },
  { label: "Contacto",      href: "/contacto" },
  { label: "La Frontera",   href: "/frontera" },
];

function Header({ playing, toggle }) {
  const [open, setOpen] = useState(false);
  const { settings, news, videos } = useSiteContent();
  const showNews = newsVisible(settings, news);
  const hayCuadritos = useCuadritos().length > 0;
  // La sección del club existe sólo con capítulos de su serie (ClubSection).
  const hayClub = Array.isArray(videos) && videos.some((v) => v?.kind !== "short" && toVideoItem(v, false)?.serie === SERIE_CLUB);
  // «Noticias» lleva a los carruseles «En cuadritos»; si no hay, a la sección
  // vieja de noticias cuando está encendida, y si tampoco, no aparece.
  const links = NAV_LINKS
    .filter((l) => l.href !== "#albiverde" || hayClub)
    .map((l) => (l.href !== "#noticias" ? l : hayCuadritos ? { ...l, href: "#cuadritos" } : showNews ? l : null))
    .filter(Boolean);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container" style={{ height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <a href="#inicio" aria-label="Radio Araucana 95.9 FM, ir al inicio" style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>
          <LogoSVG height={40} color="#F6F3EE" />
        </a>

        <nav aria-label="Secciones" className="hidden lg:flex" style={{ gap: 2, alignItems: "center" }}>
          {links.map((l) => (
            <a key={l.label} href={l.href} className="nav-link">{l.label}</a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <a href={`${YT_CHANNEL}?sub_confirmation=1`} target="_blank" rel="noreferrer" className="icon-btn" aria-label="Suscribirse al canal de YouTube de Radio Araucana"><SvgYoutube size={18} /></a>
          <button className="live-pill hide-sm-down" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pausar Radio Araucana 95.9 FM" : "Escuchar Radio Araucana 95.9 FM en vivo"}>
            <span className="live-dot" aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} fill="#fff" aria-hidden="true" />}
            <span>{playing ? "Al aire" : "En vivo"}</span>
          </button>
          <button onClick={() => setOpen(!open)} className="icon-btn hide-lg-up" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="menu-movil">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-movil" aria-label="Secciones" className="mobile-menu lg:hidden container" style={{ paddingTop: 6, paddingBottom: 18, borderTop: "1px solid var(--line)", background: "rgba(25,25,25,.96)" }}>
          {links.map((l) => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)}>{l.label} <ChevronRight size={18} aria-hidden="true" style={{ color: "var(--cream-55)" }} /></a>
          ))}
          <div style={{ display: "flex", gap: 10, paddingTop: 16 }}>
            {SOC_LINKS.map(({ key, label, href, Icon }) => (
              <a key={key} href={href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={`Radio Araucana en ${label}`}><Icon /></a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

/* ─── Hero ────────────────────────────────────────────────────────────────── */
function Hero({ playing, toggle, latest, portada }) {
  const { programs: PROGRAMS } = useSiteContent();
  useMinuteTick(); // re-render cada minuto para actualizar el programa al aire
  const hidratado = useHidratado();
  const progIdx = hidratado ? getCurrentProgram(PROGRAMS) : -1;
  const currentProg = progIdx >= 0 ? PROGRAMS[progIdx] : null;
  const sigue = hidratado ? getNextProgram(PROGRAMS) : null;

  return (
    <section id="inicio" aria-labelledby="hero-title" style={{ position: "relative", overflow: "hidden", background: "var(--ink)", padding: "clamp(44px, 7vw, 96px) 0 clamp(40px, 6vw, 72px)" }}>
      <Mosaic seed={11} opacity={0.34} mask="linear-gradient(115deg, rgba(0,0,0,.05) 0%, rgba(0,0,0,.55) 45%, rgba(0,0,0,.95) 100%)" />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 70% at 15% 30%, rgba(25,25,25,.96) 0%, rgba(25,25,25,.7) 45%, rgba(25,25,25,0) 100%)", pointerEvents: "none" }} />
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160, background: "linear-gradient(to bottom, rgba(25,25,25,0), var(--ink))", pointerEvents: "none" }} />

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

          <div className="lg:col-span-6" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div className="fiu-0" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(215,38,30,.14)", border: "1px solid rgba(215,38,30,.4)", borderRadius: 999, padding: "6px 12px 6px 10px" }}>
                <span className="live-dot" aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff5a52" }} />
                <span style={K({ fontWeight: 800, fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#fff" })}>En vivo · 95.9 FM</span>
              </span>
              <span className="meta" style={{ color: "var(--cream-70)" }}>Temuco · La Araucanía · desde 1960</span>
            </div>

            <h1 id="hero-title" className="fiu-1" style={K({ fontWeight: 800, fontSize: "clamp(40px, 6.2vw, 84px)", lineHeight: 0.98, letterSpacing: "-0.035em", color: "var(--cream)" })}>
              La primera FM de Temuco,<br />
              <span style={{ color: "var(--green)" }}>en vivo</span> y <span style={{ color: "var(--lime)" }}>en video.</span>
            </h1>

            <p className="fiu-1 lede">
              Radio Araucana 95.9 FM es la radio de Temuco que cuenta lo que pasa en La Araucanía. Con Araucana Digital también la puedes ver: entrevistas, podcast y reels en YouTube, Instagram y Facebook.
            </p>

            <div className="fiu-3" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <button className="btn btn-red" onClick={toggle} aria-pressed={playing} style={{ minHeight: 54, paddingLeft: 24, paddingRight: 26, fontSize: 15 }}>
                {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} fill="#fff" aria-hidden="true" />}
                {playing ? "Al aire · pausar" : "Escuchar en vivo"}
              </button>
              <a href={latest ? "#podcast" : YT_CHANNEL} className="btn btn-ghost" style={{ minHeight: 54 }}>
                <SvgYoutube size={18} /> {latest ? "Ver el último capítulo" : "Ver el canal"}
              </a>
            </div>

            <div className="fiu-3 aire">
              {/* Al aire, la cara es de quien conduce; con música, de quien
                  sigue, y por eso el texto nombra a esa persona. */}
              {fotoDe(currentProg || sigue?.prog)
                ? <img className="aire-foto" src={fotoDe(currentProg || sigue?.prog)} alt={conductorDe(currentProg || sigue?.prog)} width="720" height="720" decoding="async" />
                : <Waveform color={currentProg ? "#52B870" : "#5d665e"} />}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="meta" style={{ color: "var(--green)", marginBottom: 2, display: "flex", alignItems: "center", gap: 8 }}>{currentProg ? "Ahora al aire" : "Ahora suena"}{currentProg && <Waveform height={14} />}</div>
                <p style={K({ fontWeight: 700, fontSize: currentProg ? 20 : 16, color: "var(--cream)", lineHeight: 1.25 })}>{currentProg ? currentProg.name : "Selección musical de Radio Araucana"}</p>
                {currentProg && (
                  <p style={K({ fontWeight: 400, fontSize: 14, color: "var(--cream-70)", marginTop: 2, fontVariantNumeric: "tabular-nums" })}>{conductorDe(currentProg)} · {currentProg.start} – {currentProg.end}</p>
                )}
                {sigue && (
                  <p className="aire-sigue" style={K({ fontWeight: 400, fontSize: 14, lineHeight: 1.4, color: "var(--cream-70)", fontVariantNumeric: "tabular-nums" })}>
                    <span style={{ fontWeight: 700, color: "var(--cream)" }}>Sigue:</span> {sigue.prog.name}{!currentProg && conductorDe(sigue.prog) ? ` con ${conductorDe(sigue.prog)}` : ""}, {sigue.cuando ? `${sigue.cuando} a las` : "a las"} {sigue.prog.start}
                  </p>
                )}
              </div>
            </div>

            <ul className="fiu-3" aria-label="Redes sociales de Radio Araucana" style={{ listStyle: "none", display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SOC_LINKS.map(({ key, label, handle, href, Icon }) => (
                <li key={key}>
                  <a href={href} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" aria-label={`${label}: ${handle}`} style={{ background: "transparent" }}>
                    <Icon size={16} /> <span>{handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* El video va montado en un marco oscuro, como la pantalla del
              estudio sobre el muro de cuadritos: la etiqueta arriba y el
              título abajo lo anclan, en vez de dejarlo flotando con sombra. */}
          <div className="lg:col-span-6 fiu-4">
            <div className="pantalla">
              <div className="pantalla-barra">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <span aria-hidden="true" className={portada.live ? "live-dot" : undefined} style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: portada.live ? "#ff5a52" : portada.arribaLabel === "Estreno de hoy" ? "var(--lime)" : "var(--green)" }} />
                  <span style={K({ fontWeight: 800, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--cream)" })}>{portada.arribaLabel}</span>
                </span>
                <span className="meta">Araucana Digital</span>
              </div>
              <div style={{ position: "relative", aspectRatio: "16/9", borderRadius: 10, overflow: "hidden", background: "#0d1a12" }}>
                <LivePlaceholder videoId={portada.arribaId} label={portada.arribaLabel} title={cleanTitle(portada.arriba?.title)} />
              </div>
              {portada.arriba?.title && (
                <div className="pantalla-pie">
                  <p style={K({ fontWeight: 700, fontSize: "clamp(15px, 1.25vw, 17px)", lineHeight: 1.3, color: "var(--cream)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" })}>{cleanTitle(portada.arriba.title)}</p>
                  <a href="#podcast" className="pantalla-link">Más capítulos <ChevronRight size={16} aria-hidden="true" /></a>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ─── Weather Ticker ──────────────────────────────────────────────────────── */
const WEATHER_CITIES = [
  { name: "Temuco",     lat: -38.7396, lon: -72.5984 },
  { name: "Pucón",      lat: -39.2727, lon: -71.9587 },
  { name: "Villarrica", lat: -39.2827, lon: -72.2293 },
  { name: "Angol",      lat: -37.7983, lon: -72.7136 },
  { name: "Victoria",   lat: -38.2326, lon: -72.3312 },
  { name: "Lautaro",    lat: -38.5271, lon: -72.4382 },
];
const WMO = {
  0: "Despejado", 1: "Mayormente despejado", 2: "Parcialmente nublado", 3: "Nublado", 45: "Neblina", 48: "Neblina",
  51: "Llovizna", 53: "Llovizna", 55: "Llovizna", 61: "Lluvia leve", 63: "Lluvia", 65: "Lluvia intensa",
  71: "Nieve", 73: "Nieve", 75: "Nieve intensa", 80: "Chubascos", 81: "Chubascos", 82: "Chubascos fuertes", 95: "Tormenta",
};
const WX_KIND = {
  0: "sun", 1: "sun", 2: "partly", 3: "cloud", 45: "fog", 48: "fog",
  51: "drizzle", 53: "drizzle", 55: "drizzle", 61: "drizzle", 63: "rain", 65: "rain",
  71: "snow", 73: "snow", 75: "snow", 80: "rain", 81: "rain", 82: "rain", 95: "storm",
};
const WX_CLOUD = "M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 11.1 3.5 3.5 0 0 0 7 18z";
const WX_CLOUD_UP = "M7 15h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 8.1 3.5 3.5 0 0 0 7 15z";
const WX_PATHS = {
  sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"],
  partly: ["M8 3v1.5M3.6 5.6l1 1M2 10h1.5M12.4 5.6l-1 1", "M5.5 11.5a3.5 3.5 0 0 1 6-3.2", "M9 20h8.5a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8.3 14.2 3 3 0 0 0 9 20z"],
  cloud: [WX_CLOUD],
  fog: [WX_CLOUD_UP, "M5 18.5h14M8 22h8"],
  drizzle: [WX_CLOUD_UP, "M9.5 18l-.8 2.5M15 18l-.8 2.5"],
  rain: [WX_CLOUD_UP, "M8 18l-1 3M12 18l-1 3M16 18l-1 3"],
  snow: [WX_CLOUD_UP, "M8 19h.01M12 21.5h.01M16 19h.01"],
  storm: [WX_CLOUD_UP, "M13 16.5l-3 3.5h4l-2 3"],
};

function WxIcon({ kind }) {
  return (
    <svg className="wx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(WX_PATHS[kind] ?? WX_PATHS.cloud).map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

function WeatherTicker() {
  const [weather, setWeather] = useState(null);
  useEffect(() => {
    Promise.all(WEATHER_CITIES.map((c) =>
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weathercode,is_day&timezone=America/Santiago`)
        .then((r) => r.json())
        .then((d) => {
          const code = d.current.weathercode;
          const night = d.current.is_day === 0;
          const kind = WX_KIND[code] ?? "cloud";
          return {
            name: c.name,
            temp: Math.round(d.current.temperature_2m),
            label: WMO[code] ?? "Variable",
            kind: night && kind === "sun" ? "moon" : night && kind === "partly" ? "cloud" : kind,
          };
        })
        .catch(() => null)
    )).then((results) => setWeather(results.filter(Boolean)));
  }, []);

  const base = weather === null
    ? [{ name: "Cargando el tiempo en La Araucanía" }]
    : weather.length > 0
      ? weather
      : WEATHER_CITIES.map((c) => ({ name: c.name }));
  // Cada mitad se repite hasta cubrir pantallas anchas: el bucle (-50%) no deja huecos.
  const half = Array.from({ length: Math.ceil(12 / base.length) }, () => base).flat();

  const renderHalf = (hidden) => (
    <span style={{ display: "inline-flex" }} aria-hidden={hidden || undefined}>
      {half.map((c, i) => (
        <span className="wx-item" key={i}>
          {c.kind && <WxIcon kind={c.kind} />}
          <span className="wx-city">{c.name}</span>
          {c.temp != null && <span className="wx-temp">{c.temp}°</span>}
          {c.label && <span className="wx-label">{c.label}</span>}
        </span>
      ))}
    </span>
  );

  return (
    <div className="marquee wx">
      <div className="wx-tag">
        <span className="wx-tag-title">El tiempo</span>
        <span className="wx-tag-sub"><ConMarca espacio="tiempo" porDefecto="La Araucanía, ahora" /></span>
      </div>
      <div className="wx-view" aria-live="off">
        <div className="marquee-track wx-track">
          {renderHalf(false)}{renderHalf(true)}
        </div>
      </div>
    </div>
  );
}

/* ─── Podcast (Araucana Digital) ──────────────────────────────────────────── */
function SectionHead({ id, kicker, title, lede, aside, sponsor }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginBottom: "clamp(28px, 4vw, 44px)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
        {kicker && <div style={{ display: "flex", alignItems: "center", gap: "10px 16px", flexWrap: "wrap" }}><span className="kicker">{kicker}</span>{sponsor}</div>}
        <h2 id={id} className="h2">{title}</h2>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {aside && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{aside}</div>}
    </div>
  );
}

function PodcastSection({ data, portada, onPlay }) {
  const ref = useReveal();
  const { loading } = data;
  // Qué va en el destacado y qué en la lista lo decide repartirCapitulos, para
  // que nada repita el capítulo que ya está arriba en el header.
  const { featured, semana, estrella, destacadas, serie, capitulos, proximo, items, arribaId } = portada;
  const [expanded, setExpanded] = useState(false);
  const [abiertas, setAbiertas] = useState(() => new Set()); // series de la lista desplegadas
  const alternarSerie = (nombre) => setAbiertas((antes) => {
    const s = new Set(antes);
    if (s.has(nombre)) s.delete(nombre); else s.add(nombre);
    return s;
  });
  // Filtro por tema sobre la lista. «Todos» es la lista de siempre, sin lo que
  // ya está arriba ni en el destacado. Un tema muestra todos sus capítulos,
  // aunque alguno esté destacado: quien filtra por Política espera verlos
  // todos. «Especiales» son las series, una fila por serie.
  const [tema, setTema] = useState("");
  const { episodes } = data;
  const { settings } = useSiteContent();
  const temas = useMemo(() => {
    const cuenta = new Map();
    for (const e of episodes) if (e.tema) cuenta.set(e.tema, (cuenta.get(e.tema) || 0) + 1);
    const conocidos = TEMAS_ORDEN.filter((t) => cuenta.has(t));
    const otros = [...cuenta.keys()].filter((t) => !TEMAS_ORDEN.includes(t));
    return [...conocidos, ...otros].map((t) => ({ tema: t, n: cuenta.get(t) }));
  }, [episodes]);
  const especiales = useMemo(() => {
    const grupos = new Map();
    for (const e of episodes) {
      if (!e.serie || conSeccion(e.serie, settings)) continue;
      if (!grupos.has(e.serie)) grupos.set(e.serie, { tipo: "serie", key: `serie:${e.serie}`, serie: e.serie, capitulos: [] });
      grupos.get(e.serie).capitulos.push(e);
    }
    return [...grupos.values()];
  }, [episodes, settings]);
  const filtrados = useMemo(() => {
    if (!tema) return items;
    if (tema === ESPECIALES) return especiales;
    return episodes.filter((e) => e.tema === tema).map((e) => ({ tipo: "capitulo", key: e.id, ep: e }));
  }, [tema, items, especiales, episodes]);
  const elegirTema = (t) => { setTema(t); setExpanded(false); };

  const PREVIEW = 5;
  const list = expanded ? filtrados : filtrados.slice(0, PREVIEW);
  // Lo plegado se cuenta en capítulos y no en filas: una serie son varios.
  const hidden = filtrados.slice(list.length).reduce((n, it) => n + (it.tipo === "serie" ? it.capitulos.length : 1), 0);
  // Al plegar, la lista pierde 19 tarjetas de golpe y todo lo que hay debajo
  // sube: sin corregir nada, el botón que acabas de tocar se va fuera de la
  // pantalla. Se ancla midiendo su posición antes y después del cambio y
  // compensando la diferencia, así queda exactamente bajo el cursor.
  const toggleRef = useRef(null);
  const anchorRef = useRef(null);
  const toggleList = () => {
    // Sólo al plegar: al expandir, el botón baja pero el contenido nuevo es el
    // que se quiere ver, y moverlo sería quitárselo de encima.
    anchorRef.current = expanded ? (toggleRef.current?.getBoundingClientRect().top ?? null) : null;
    setExpanded(!expanded);
  };
  // useLayoutEffect y no requestAnimationFrame: corre con el DOM ya
  // actualizado y antes de pintar, así el ajuste no se ve como un salto.
  useLayoutEffect(() => {
    const antes = anchorRef.current;
    anchorRef.current = null;
    if (antes == null || !toggleRef.current) return;
    const delta = toggleRef.current.getBoundingClientRect().top - antes;
    // "instant" ignora el scroll-behavior: smooth global; acá se quiere que el
    // botón no se mueva, no una animación.
    if (delta) window.scrollBy({ top: delta, behavior: "instant" });
    // Cerca del tope de la página no queda cuánto desplazar y el navegador
    // recorta el ajuste: si con eso el botón se salió de la pantalla, se lo
    // trae de vuelta (scrollMarginTop lo deja bajo el header, no debajo).
    const caja = toggleRef.current.getBoundingClientRect();
    if (caja.top < 0 || caja.bottom > window.innerHeight) {
      toggleRef.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [expanded]);

  return (
    <section id="podcast" aria-labelledby="podcast-title" style={{ position: "relative", overflow: "hidden", background: "var(--ink-2)", padding: "clamp(64px, 9vw, 120px) 0" }}>
      <Mosaic seed={23} opacity={0.16} drift={false} mask="radial-gradient(70% 60% at 85% 20%, rgba(0,0,0,.9), transparent 70%)" />
      <div className="container reveal" ref={ref} style={{ position: "relative", zIndex: 1 }}>
        <SectionHead
          id="podcast-title"
          kicker="Araucana Digital · Podcast"
          sponsor={<Presenta espacio="podcast" />}
          title="Las conversaciones de La Araucanía, en video."
          lede="Entrevistas completas con autoridades, deportistas, artistas y emprendedores de la región. Capítulos nuevos cada semana."
          aside={<>
            <a href={YT_CHANNEL} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">Ver todos los capítulos <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a href={`${YT_CHANNEL}?sub_confirmation=1`} target="_blank" rel="noreferrer" className="btn btn-red btn-sm"><SvgYoutube size={16} /> Suscribirse</a>
          </>}
        />

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 skeleton" style={{ aspectRatio: "16/9", borderRadius: 18 }} />
            <div className="lg:col-span-5" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 96 }} />)}
            </div>
          </div>
        ) : !featured ? (
          <p className="lede">Muy pronto: los capítulos se publican en <a href={YT_CHANNEL} style={{ color: "var(--green)" }}>nuestro canal de YouTube</a>.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              {serie
                ? <SerieDestacada key={serie} serie={serie} capitulos={capitulos} inicialId={featured.id} evitarId={arribaId} proximo={proximo} onPlay={onPlay} />
                : destacadas.length
                  ? <EntrevistasDestacadas lista={destacadas} inicialId={featured.id} semanaId={semana ? featured.id : null} fija={estrella} evitarId={arribaId} onPlay={onPlay} />
                  : <CapituloDestacado ep={featured} semana={semana} onPlay={onPlay} />}
            </div>

            <div className="lg:col-span-5" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <p className="meta" style={{ padding: "0 14px 10px", color: "var(--cream-55)" }}>{tema ? "Capítulos por tema" : "Más capítulos"}</p>
              {temas.length > 1 && (
                <div className="tema-chips" role="group" aria-label="Filtrar capítulos por tema">
                  <button type="button" className="tema-chip" aria-pressed={!tema} onClick={() => elegirTema("")}>Todos</button>
                  {temas.map(({ tema: t, n }) => (
                    <button key={t} type="button" className="tema-chip" aria-pressed={tema === t} onClick={() => elegirTema(t)}>
                      {t} <span>{n}</span>
                    </button>
                  ))}
                  {especiales.length > 0 && (
                    <button type="button" className="tema-chip" aria-pressed={tema === ESPECIALES} onClick={() => elegirTema(ESPECIALES)}>
                      {ESPECIALES} <span>{especiales.length}</span>
                    </button>
                  )}
                </div>
              )}
              {list.map((it) => (it.tipo === "serie"
                ? <FilaSerie key={it.key} grupo={it} abierta={abiertas.has(it.serie)} onToggle={() => alternarSerie(it.serie)} onPlay={onPlay} />
                : <FilaCapitulo key={it.key} ep={it.ep} onPlay={onPlay} />))}
              {(hidden > 0 || expanded) && (
                <button ref={toggleRef} type="button" className="btn btn-ghost btn-sm" onClick={toggleList} aria-expanded={expanded} style={{ alignSelf: "flex-start", margin: "12px 14px 0", scrollMarginTop: 96, scrollMarginBottom: 24 }}>
                  {expanded
                    ? <>Ver menos <ChevronUp size={16} aria-hidden="true" /></>
                    : <>Ver {hidden} {hidden === 1 ? "capítulo más" : "capítulos más"} <ChevronDown size={16} aria-hidden="true" /></>}
                </button>
              )}
              <a href={YT_CHANNEL} target="_blank" rel="noreferrer" className="footer-link" style={{ padding: "14px 14px 0", fontWeight: 700, fontSize: 14, color: "var(--green)" }}>Archivo completo en YouTube <ArrowUpRight size={15} aria-hidden="true" style={{ marginLeft: 6 }} /></a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// La miniatura grande de un capítulo, con su etiqueta arriba a la izquierda.
function TarjetaGrande({ ep, etiqueta, etiquetaClase = "tag-lima", onPlay }) {
  return (
    <button className="feature-card" onClick={() => onPlay(ep, false)} aria-label={`Reproducir: ${cleanTitle(ep.title)}`}>
      <img src={ep.thumbHd || ep.thumb} alt="" width="1280" height="720" loading="eager" decoding="async"
        onError={(e) => { if (ep.thumb && e.currentTarget.src !== ep.thumb) e.currentTarget.src = ep.thumb; }} />
      <div className="scrim" aria-hidden="true" style={{ background: "linear-gradient(to top, rgba(10,14,11,.55) 0%, rgba(10,14,11,0) 40%)" }} />
      {etiqueta && (
        <div style={{ position: "absolute", top: 18, left: 18 }}>
          <span className={etiquetaClase}>{etiqueta}</span>
        </div>
      )}
      <div style={{ position: "absolute", right: 20, bottom: 20 }}>
        <span className="play-ring" aria-hidden="true"><Play size={26} fill="currentColor" style={{ marginLeft: 3 }} /></span>
      </div>
    </button>
  );
}

// El texto bajo la tarjeta grande. Con `ficha` (entrevista de la semana o
// destacada) y frase, la frase va en grande y el invitado con su cargo
// debajo, más el botón para verla; sin frase, se ve el título como siempre.
function TextoEntrevista({ ep, ficha, onPlay }) {
  const titulo = cleanTitle(ep.title);
  const frase = ficha ? ep.frase.replace(/^["“«]+|["”»]+$/g, "").trim() : "";
  // Sin frase, el título ya trae el nombre: el invitado sólo se repite debajo
  // si agrega el cargo.
  const invitado = ficha && (frase || ep.cargo) ? ep.invitado : "";
  return (
    <div style={{ padding: "18px 6px 0", display: "flex", flexDirection: "column", gap: frase ? 14 : 8 }}>
      {frase
        ? <p className="cita-semana">{frase}</p>
        : <p style={K({ fontWeight: 800, fontSize: "clamp(20px, 2.2vw, 28px)", lineHeight: 1.12, letterSpacing: "-0.02em", color: "var(--cream)" })}>{titulo}</p>}
      {invitado
        ? (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
            <span style={K({ fontWeight: 800, fontSize: 18, color: "var(--cream)" })}>{invitado}</span>
            {ep.cargo && <span className="cargo-pill">{ep.cargo}</span>}
          </div>
        )
        : <p className="meta">{ep.tema ? `Araucana Digital · ${ep.tema}` : "Araucana Digital"}</p>}
      {ficha && (
        <button type="button" className="btn btn-red btn-sm" onClick={() => onPlay(ep, false)} style={{ alignSelf: "flex-start", marginTop: 4 }}>
          <Play size={16} fill="#fff" aria-hidden="true" /> Ver la entrevista completa
        </button>
      )}
    </div>
  );
}

// El capítulo grande cuando el destacado va solo (sin serie ni fila de
// destacadas).
function CapituloDestacado({ ep, semana, onPlay }) {
  return (
    <>
      <TarjetaGrande ep={ep} etiqueta={semana ? "Entrevista de la semana" : "Capítulo destacado"} onPlay={onPlay} />
      <TextoEntrevista ep={ep} ficha={semana} onPlay={onPlay} />
    </>
  );
}

// Las entrevistas marcadas como destacadas en /admin: la elegida en grande y
// las demás en una fila debajo, de la más nueva a la más antigua. A
// diferencia de la serie, la de arriba no se repite en la fila. Parte en la
// entrevista de la semana; tocar otra la sube y la que estaba arriba vuelve a
// su lugar en la fila.
// Sin ★ vigente (`fija`), la de arriba se sortea en cada visita entre las
// destacadas, salvo la que ya suena en el header, para que quien vuelve vea
// otra cara. El sorteo se guarda como número y no como id: así sobrevive a
// que la lista del bundle se reemplace por la de /api/content.
function EntrevistasDestacadas({ lista, inicialId, semanaId, fija, evitarId, onPlay }) {
  const [elegidoId, setElegidoId] = useState(null);
  const [azar] = useState(() => Math.random());
  const sorteables = lista.filter((c) => c.id !== evitarId);
  const sorteada = !fija && sorteables.length ? sorteables[Math.floor(azar * sorteables.length)] : null;
  const elegido = lista.find((c) => c.id === elegidoId) || sorteada || lista.find((c) => c.id === inicialId) || lista[0];
  const resto = lista.filter((c) => c.id !== elegido.id);
  const grandeRef = useRef(null);
  const elegir = (id) => {
    setElegidoId(id);
    // En el celular la tarjeta grande queda fuera de la pantalla, arriba de la
    // fila: se sube hasta ella para que se vea el cambio.
    const caja = grandeRef.current?.getBoundingClientRect();
    if (caja && caja.top < 0) grandeRef.current.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const filaRef = useRef(null);
  const [puedeAtras, setPuedeAtras] = useState(false);
  const [puedeAdelante, setPuedeAdelante] = useState(false);

  const medir = useCallback(() => {
    const el = filaRef.current; if (!el) return;
    setPuedeAtras(el.scrollLeft > 8);
    setPuedeAdelante(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);
  useEffect(() => {
    const el = filaRef.current; if (!el) return;
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => { el.removeEventListener("scroll", medir); window.removeEventListener("resize", medir); };
  }, [medir, lista.length]);
  // Al cambiar la de arriba, la fila cambia de contenido: se vuelven a medir
  // las flechas.
  useEffect(() => { medir(); }, [medir, elegido.id]);
  const deslizar = (dir) => { const el = filaRef.current; if (el) el.scrollBy({ left: dir * Math.max(200, el.clientWidth * 0.8), behavior: "smooth" }); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span className="tag-lima">Entrevistas destacadas</span>
        <span style={K({ fontSize: 14, color: "var(--cream-55)" })}>{lista.length} entrevistas</span>
      </div>

      <div ref={grandeRef} style={{ scrollMarginTop: 96 }}>
        <TarjetaGrande ep={elegido} etiqueta={elegido.id === semanaId ? "Entrevista de la semana" : ""} etiquetaClase="tag-oscura" onPlay={onPlay} />
        <TextoEntrevista ep={elegido} ficha onPlay={onPlay} />
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 8 }}>
        <p className="meta" style={{ color: "var(--cream-55)" }}>Más destacadas</p>
        {(puedeAtras || puedeAdelante) && (
          <div style={{ display: "flex", gap: 8 }}>
            <button className="icon-btn" onClick={() => deslizar(-1)} disabled={!puedeAtras} aria-label="Destacadas anteriores"><ChevronLeft size={18} /></button>
            <button className="icon-btn" onClick={() => deslizar(1)} disabled={!puedeAdelante} aria-label="Más destacadas"><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
      <div ref={filaRef} className="serie-fila" role="list" aria-label="Entrevistas destacadas">
        {resto.map((c) => (
          <div key={c.id} role="listitem" style={{ display: "contents" }}>
            <button className="serie-cap" onClick={() => elegir(c.id)}
              aria-label={`Ver en grande: ${cleanTitle(c.title)}`}>
              <span className="serie-cap-thumb"><img src={c.thumb} alt="" width="480" height="270" loading="lazy" decoding="async" /></span>
              {c.invitado
                ? (
                  <span className="serie-cap-texto">
                    <strong style={{ display: "block", color: "var(--cream)" }}>{c.invitado}</strong>
                    {c.cargo && <span className="destacada-cargo">{c.cargo}</span>}
                  </span>
                )
                : <span className="serie-cap-texto">{cleanTitle(c.title)}</span>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Una serie destacada ocupa un solo lugar: el capítulo elegido en grande y
// todos sus capítulos en una fila que se desliza, del primero al último. Se
// abre en el capítulo con ★ en /admin; si no hay, en el más nuevo que no esté
// ya arriba en el header. Si /admin anuncia el próximo, la fila termina en él.
function SerieDestacada({ serie, capitulos, inicialId, evitarId, proximo, onPlay }) {
  const porDefecto = capitulos.find((c) => c.id === inicialId)
    || capitulos.slice().reverse().find((c) => c.id !== evitarId) || capitulos[capitulos.length - 1];
  const [elegidoId, setElegidoId] = useState(null);
  const elegido = capitulos.find((c) => c.id === elegidoId) || porDefecto;
  const numero = capitulos.indexOf(elegido) + 1;
  const filaRef = useRef(null);
  const [puedeAtras, setPuedeAtras] = useState(false);
  const [puedeAdelante, setPuedeAdelante] = useState(false);

  const medir = useCallback(() => {
    const el = filaRef.current; if (!el) return;
    setPuedeAtras(el.scrollLeft > 8);
    setPuedeAdelante(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);
  useEffect(() => {
    const el = filaRef.current; if (!el) return;
    // Parte mostrando el capítulo elegido, que es de los más nuevos. Con
    // scrollLeft y no con scrollIntoView, que además movería la página en vertical.
    const activo = el.querySelector('[aria-pressed="true"]');
    el.scrollLeft = activo ? Math.max(0, activo.offsetLeft - 2) : el.scrollWidth;
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => { el.removeEventListener("scroll", medir); window.removeEventListener("resize", medir); };
  }, [medir, capitulos.length]);
  const deslizar = (dir) => { const el = filaRef.current; if (el) el.scrollBy({ left: dir * Math.max(200, el.clientWidth * 0.8), behavior: "smooth" }); };
  const dos = (n) => String(n).padStart(2, "0");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span className="tag-lima">Serie</span>
        <span style={K({ fontWeight: 800, fontSize: 18, color: "var(--cream)" })}>{serie}</span>
        <span style={K({ fontSize: 14, color: "var(--cream-55)" })}>
          {capitulos.length} {capitulos.length === 1 ? "capítulo publicado" : "capítulos publicados"}
        </span>
      </div>

      <button className="feature-card" onClick={() => onPlay(elegido, false)} aria-label={`Reproducir: ${cleanTitle(elegido.title)}`}>
        <img src={elegido.thumbHd || elegido.thumb} alt="" width="1280" height="720" loading="eager" decoding="async"
          onError={(e) => { if (elegido.thumb && e.currentTarget.src !== elegido.thumb) e.currentTarget.src = elegido.thumb; }} />
        <div className="scrim" aria-hidden="true" style={{ background: "linear-gradient(to top, rgba(10,14,11,.55) 0%, rgba(10,14,11,0) 40%)" }} />
        <div style={{ position: "absolute", top: 18, left: 18 }}>
          <span className="tag-oscura">Capítulo {numero}</span>
        </div>
        <div style={{ position: "absolute", right: 20, bottom: 20 }}>
          <span className="play-ring" aria-hidden="true"><Play size={26} fill="currentColor" style={{ marginLeft: 3 }} /></span>
        </div>
      </button>
      <div style={{ padding: "4px 6px 0", display: "flex", flexDirection: "column", gap: 8 }}>
        <p style={K({ fontWeight: 800, fontSize: "clamp(20px, 2.2vw, 28px)", lineHeight: 1.12, letterSpacing: "-0.02em", color: "var(--cream)" })}>{cleanTitle(elegido.title)}</p>
        <p className="meta">Araucana Digital · {serie}</p>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 8 }}>
        <p className="meta" style={{ color: "var(--cream-55)" }}>Capítulos de la serie</p>
        {(puedeAtras || puedeAdelante) && (
          <div style={{ display: "flex", gap: 8 }}>
            <button className="icon-btn" onClick={() => deslizar(-1)} disabled={!puedeAtras} aria-label="Capítulos anteriores de la serie"><ChevronLeft size={18} /></button>
            <button className="icon-btn" onClick={() => deslizar(1)} disabled={!puedeAdelante} aria-label="Capítulos siguientes de la serie"><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
      <div ref={filaRef} className="serie-fila" role="list" aria-label={`Capítulos de ${serie}`}>
        {capitulos.map((c, i) => (
          <div key={c.id} role="listitem" style={{ display: "contents" }}>
            <button className="serie-cap" aria-pressed={c.id === elegido.id} onClick={() => setElegidoId(c.id)}
              aria-label={`Capítulo ${i + 1}: ${cleanTitle(c.title)}`}>
              <span className="serie-cap-thumb"><img src={c.thumb} alt="" width="480" height="270" loading="lazy" decoding="async" /></span>
              <span className="serie-cap-texto"><span className="serie-cap-num">{dos(i + 1)}</span> {cleanTitle(c.title)}</span>
            </button>
          </div>
        ))}
        {proximo && (
          <div role="listitem" className="serie-cap serie-cap-proximo">
            <span className="serie-cap-thumb">{proximo}</span>
            <span className="serie-cap-texto"><span className="serie-cap-num">{dos(capitulos.length + 1)}</span> Próximo capítulo</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FilaCapitulo({ ep, onPlay }) {
  return (
    <button className="ep-card" onClick={() => onPlay(ep, false)} aria-label={`Reproducir: ${cleanTitle(ep.title)}`}>
      <div className="thumb">
        <img src={ep.thumb} alt="" width="480" height="270" loading="lazy" decoding="async" />
      </div>
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <p style={K({ fontWeight: 700, fontSize: 15, lineHeight: 1.3, color: "var(--cream)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" })}>{cleanTitle(ep.title)}</p>
        {ep.tema && <span className="ep-tema">{ep.tema}</span>}
      </div>
    </button>
  );
}

// Una serie que no es la destacada ocupa una sola fila de la lista, con sus
// capítulos adentro: así una serie de seis no empuja todo lo demás.
function FilaSerie({ grupo, abierta, onToggle, onPlay }) {
  const n = grupo.capitulos.length;
  const panelId = `serie-${grupo.serie.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div>
      <button className="ep-card" onClick={onToggle} aria-expanded={abierta} aria-controls={panelId}>
        <div className="thumb thumb-pila">
          <img src={grupo.capitulos[0].thumb} alt="" width="480" height="270" loading="lazy" decoding="async" />
        </div>
        <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="ep-tema">Serie</span>
          <p style={K({ fontWeight: 700, fontSize: 15, lineHeight: 1.3, color: "var(--cream)" })}>{grupo.serie}</p>
          <span style={K({ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--cream-55)" })}>
            {n} {n === 1 ? "capítulo" : "capítulos"}
            <ChevronDown size={15} aria-hidden="true" style={{ transition: "transform 200ms var(--ease)", transform: abierta ? "rotate(180deg)" : "none" }} />
          </span>
        </div>
      </button>
      {abierta && (
        <div id={panelId} style={{ marginLeft: 22, paddingLeft: 8, borderLeft: "1px solid var(--line)" }}>
          {grupo.capitulos.map((ep) => <FilaCapitulo key={ep.id} ep={ep} onPlay={onPlay} />)}
        </div>
      )}
    </div>
  );
}

/* ─── Temuco, Mi Ciudad (sección temporal del Fondo de Medios) ────────────── */
// Los capítulos con la serie «#FFMCS2026», con la gráfica propia del proyecto:
// azul noche, volcán y sol ámbar, sin el verde de la casa. Abajo van los tres
// logos obligatorios y la frase de financiamiento tal como la pide el
// Ministerio. Se prende y se apaga en /admin → «Podcast y reels»
// (settings.fondoMedios.enabled); cuando el proyecto cierre basta apagarla.
// Dos componentes por lo mismo que ClubSection (useReveal observa al montar).
function FondoSection({ data, onPlay }) {
  const { settings } = useSiteContent();
  const capitulos = useMemo(() => data.episodes.filter((e) => e.serie === SERIE_FONDO), [data.episodes]);
  if (data.loading || !fondoActivo(settings) || !capitulos.length) return null;
  return <FondoCiudad capitulos={capitulos} reels={data.fondoReels || []} onPlay={onPlay} />;
}

// Un reel de la serie, chico: la sección puede mostrar una docena sin volverse
// una pared, porque van de a tres bajo la entrevista de la que salieron.
function FondoMomento({ reel, onPlay, etiqueta, portada }) {
  const titulo = cleanTitle(reel.title).replace(/\s*#FFMCS2026\s*$/i, "");
  return (
    <button type="button" className="fondo-momento" onClick={() => onPlay(reel, true)} title={titulo} aria-label={`${etiqueta}: ${titulo}`}>
      <img src={portada || reel.thumb} alt="" width="405" height="720" loading="lazy" decoding="async"
        onError={(e) => { if (reel.thumbFallback && e.currentTarget.src !== reel.thumbFallback) e.currentTarget.src = reel.thumbFallback; }} />
      <span className="play-ring" aria-hidden="true"><Play size={13} fill="currentColor" /></span>
    </button>
  );
}

function FondoCiudad({ capitulos, reels, onPlay }) {
  const ref = useReveal();
  const total = capitulos.length;
  // Cada reel dice en /admin de qué entrevista salió. El que no dice ninguna
  // es el resumen de la serie y va arriba, antes de las entrevistas.
  const momentosDe = (c) => reels.filter((r) => r.de === c.id);
  const resumen = reels.find((r) => !r.de) || null;
  // «Frase: Nombre, quién es | Temuco, Mi Ciudad». La frase ya va escrita en la
  // miniatura, así que al lado se presenta a la persona: el nombre en grande y
  // quién es debajo. Un título sin dos puntos va entero.
  const partes = (c) => {
    const t = cleanTitle(c.title).replace(/\s*\|\s*Temuco,? Mi Ciudad\s*$/i, "");
    const i = t.indexOf(": ");
    if (i <= 0) return { frase: t, nombre: t, quien: "" };
    const [nombre, ...resto] = t.slice(i + 2).split(", ");
    const quien = resto.join(", ");
    return { frase: t.slice(0, i), nombre, quien: quien.charAt(0).toUpperCase() + quien.slice(1) };
  };
  return (
    <section id="temuco-mi-ciudad" aria-labelledby="fondo-title" className="fondo">
      <span className="fondo-sol" aria-hidden="true" />
      <svg className="fondo-paisaje" viewBox="0 0 1440 320" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <polygon fill="#2F4A8A" points="620,320 860,190 1045,42 1070,50 1096,44 1114,43 1300,196 1440,262 1440,320" />
        <polygon fill="#D6DEF0" points="1045,42 1070,50 1096,44 1114,43 1166,90 1136,80 1118,106 1090,78 1062,110 1034,82 994,92" />
        <path fill="#223870" d="M0,320 L0,220 C180,170 300,240 470,200 C640,160 760,240 930,205 C1100,170 1250,240 1440,190 L1440,320 Z" />
        <path fill="#182A5A" d="M0,320 L0,266 C200,230 340,290 540,256 C740,222 900,296 1090,260 C1250,230 1350,274 1440,252 L1440,320 Z" />
      </svg>
      <div className="container reveal" ref={ref} style={{ position: "relative", zIndex: 1 }}>
        <SectionHead
          id="fondo-title"
          kicker="#FFMCS2026"
          title={<>Temuco, Mi Ciudad. <span style={{ color: "rgba(246,243,238,.62)" }}>Historias de quienes eligieron quedarse.</span></>}
          lede="Llegaron por amor, por trabajo o volvieron cuando nadie lo esperaba. Vecinas y vecinos de Temuco cuentan, con calma, por qué esta es su ciudad."
        />

        {resumen && (
          <div className="fondo-resumen">
            <FondoMomento reel={resumen} onPlay={onPlay} etiqueta="Reproducir el resumen de la serie" portada="/fondo-medios/resumen-portada-4b.jpg" />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, minWidth: 0 }}>
              <span className="tag-ambar">Resumen</span>
              <p className="fondo-frase">La serie en un minuto</p>
              <p className="fondo-invitado">Las frases que quedan de cada historia, en un solo reel.</p>
              <button type="button" className="btn btn-ambar btn-sm" onClick={() => onPlay(resumen, true)} style={{ marginTop: 4 }}>
                <Play size={16} fill="currentColor" aria-hidden="true" /> Ver el resumen
              </button>
            </div>
          </div>
        )}

        <div className={`fondo-grid${total === 1 ? " uno" : total === 4 ? " cuatro" : ""}`}>
          {capitulos.map((c, i) => {
            const { frase, nombre, quien } = partes(c);
            const momentos = momentosDe(c);
            return (
              <article key={c.id} className="fondo-cap">
                <button className="feature-card" onClick={() => onPlay(c, false)} aria-label={`Reproducir: ${frase}${nombre !== frase ? `, ${nombre}` : ""}`}>
                  <img src={c.thumbHd || c.thumb} alt="" width="1280" height="720" loading="lazy" decoding="async"
                    onError={(e) => { if (c.thumb && e.currentTarget.src !== c.thumb) e.currentTarget.src = c.thumb; }} />
                </button>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10, padding: "0 4px" }}>
                  <span className="tag-ambar">Entrevista {String(total - i).padStart(2, "0")}</span>
                  <p className="fondo-frase">{nombre}</p>
                  {quien && <p className="fondo-invitado">{quien}</p>}
                  <button type="button" className="btn btn-ambar btn-sm" onClick={() => onPlay(c, false)} style={{ marginTop: 4 }}>
                    <Play size={16} fill="currentColor" aria-hidden="true" /> Ver la entrevista
                  </button>
                  {momentos.length > 0 && (
                    <div className="fondo-momentos" role="group" aria-label={`Momentos de la entrevista a ${nombre}`}>
                      <p>{momentos.length === 1 ? "Un momento" : `${momentos.length} momentos`}</p>
                      <div>{momentos.map((r) => <FondoMomento key={r.id} reel={r} onPlay={onPlay} etiqueta="Reproducir el momento" />)}</div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="fondo-financia">
          <div className="fondo-logos">
            <img src="/fondo-medios/gobierno-de-chile.png" alt="Ministerio Secretaría General de Gobierno, Gobierno de Chile" width="194" height="176" loading="lazy" decoding="async" />
            <img src="/fondo-medios/fondo-de-medios.png" alt="Fondo de Fomento de Medios de Comunicación Social" width="399" height="150" loading="lazy" decoding="async" />
            <img src="/fondo-medios/consejo-regional.png" alt="Consejo Regional de La Araucanía" width="475" height="150" loading="lazy" decoding="async" />
          </div>
          <p>Proyecto financiado a través del Fondo de Fomento de Medios de Comunicación Social del Gobierno de Chile y del Consejo Regional.</p>
        </div>
      </div>
    </section>
  );
}

/* ─── La serie del club (capítulos con serie «Deportes Temuco») ───────────── */
// Sección propia para las conversaciones con el plantel, los técnicos y la
// cantera. El diseño viste la sección de cancha: pasto en franjas, cal del
// círculo central, verde y blanco, y los capítulos numerados como dorsales.
// Abajo, La Voz Albiverde, el programa oficial del club, con su escudo (se
// busca por nombre en la parrilla, así el horario sale de /admin). Sin
// capítulos marcados, la sección no existe.
//
// Va en dos componentes porque useReveal observa el nodo una sola vez, al
// montar: si la sección devolviera null mientras carga /api/content, el
// contenido quedaría invisible para siempre (lo mismo que CuadritosSection).
function ClubSection({ data, ...resto }) {
  // La lista va del más nuevo al más antiguo; el dorsal es el número de
  // capítulo, así que el más nuevo lleva el más alto.
  const capitulos = useMemo(() => data.episodes.filter((e) => e.serie === SERIE_CLUB), [data.episodes]);
  if (data.loading || !capitulos.length) return null;
  return <ClubCancha capitulos={capitulos} {...resto} />;
}

function ClubCancha({ capitulos, portada, onPlay, playing, toggle }) {
  const ref = useReveal();
  const { programs } = useSiteContent();
  const total = capitulos.length;
  const dos = (n) => String(n).padStart(2, "0");
  // En grande, el destacado en /admin (casilla `peso`; si hay varios, el más
  // nuevo). Sin destacado, el más nuevo. Nunca el que ya está arriba en el header.
  const libres = capitulos.filter((c) => c.id !== portada.arribaId);
  const grande = libres.find((c) => c.peso) || libres[0] || capitulos[0];
  const numGrande = total - capitulos.indexOf(grande);
  // La destacada no se repite en la lista; el dorsal sigue siendo el suyo.
  const lista = capitulos.filter((c) => c !== grande);
  const alLado = lista.slice(0, 5);
  const resto = lista.slice(5);
  const [abierto, setAbierto] = useState(false);
  const fila = (c) => {
    const num = total - capitulos.indexOf(c);
    return (
      <li key={c.id}>
        <button className="club-fila" onClick={() => onPlay(c, false)} title={cleanTitle(c.title)} aria-label={`Capítulo ${num}: ${cleanTitle(c.title)}`}>
          <span className="club-dorsal" aria-hidden="true">{dos(num)}</span>
          <span className="thumb"><img src={c.thumb} alt="" width="480" height="270" loading="lazy" decoding="async" /></span>
          <span className="club-fila-titulo">{cleanTitle(c.title)}</span>
        </button>
      </li>
    );
  };
  const programa = (Array.isArray(programs) ? programs : []).find((p) => /albiverde/i.test(p?.name || ""));
  // En la parrilla el conductor viene como «Mariela González · Lun, Mié, Vie».
  const conduce = conductorDe(programa);
  const dias = programa ? diasDe(programa).map((d) => DIAS_NOMBRE[d]) : [];
  const cuando = dias.length > 1 ? `${dias.slice(0, -1).join(", ")} y ${dias[dias.length - 1]}` : dias[0] || "";

  return (
    <section id="albiverde" aria-labelledby="club-title" className="club">
      <svg className="club-cal" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <line x1="300" y1="-400" x2="300" y2="1000" />
        <circle cx="300" cy="300" r="210" />
        <circle cx="300" cy="300" r="5" fill="currentColor" />
      </svg>
      <div className="container reveal" ref={ref} style={{ position: "relative", zIndex: 1 }}>
        <SectionHead
          id="club-title"
          kicker="Albiverde"
          sponsor={<Presenta espacio="albiverde" verbo="Auspicia" />}
          title={<>Acá el Pije juega de local. <span style={{ color: "rgba(246,243,238,.62)" }}>En las radios históricas de La Araucanía.</span></>}
          lede="Del camarín al estudio: jugadores, técnicos y canteranos de Deportes Temuco cuentan su historia con calma y en confianza, como se conversa en casa."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <button className="feature-card" onClick={() => onPlay(grande, false)} aria-label={`Reproducir: ${cleanTitle(grande.title)}`} style={{ borderColor: "rgba(246,243,238,.22)" }}>
              <img src={grande.thumbHd || grande.thumb} alt="" width="1280" height="720" loading="lazy" decoding="async"
                onError={(e) => { if (grande.thumb && e.currentTarget.src !== grande.thumb) e.currentTarget.src = grande.thumb; }} />
              <div className="scrim" aria-hidden="true" style={{ background: "linear-gradient(to top, rgba(8,24,13,.55) 0%, rgba(8,24,13,0) 40%)" }} />
              <div style={{ position: "absolute", top: 18, left: 18 }}>
                <span className="tag-crema">Dorsal {dos(numGrande)}</span>
              </div>
              <div style={{ position: "absolute", right: 20, bottom: 20 }}>
                <span className="play-ring" aria-hidden="true"><Play size={26} fill="currentColor" style={{ marginLeft: 3 }} /></span>
              </div>
            </button>
            <div style={{ padding: "18px 6px 0", display: "flex", flexDirection: "column", gap: 10 }}>
              <p style={K({ fontWeight: 800, fontSize: "clamp(20px, 2.2vw, 28px)", lineHeight: 1.12, letterSpacing: "-0.02em", color: "var(--cream)" })}>{cleanTitle(grande.title)}</p>
              <button type="button" className="btn btn-cream btn-sm" onClick={() => onPlay(grande, false)} style={{ alignSelf: "flex-start", marginTop: 4 }}>
                <Play size={16} fill="currentColor" aria-hidden="true" /> Ver la conversación
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="meta" style={{ padding: "0 10px 12px", color: "rgba(246,243,238,.7)" }}>La formación · {total} {total === 1 ? "conversación" : "conversaciones"}</p>
            <ol style={{ listStyle: "none" }} aria-label="Conversaciones con Deportes Temuco">
              {alLado.map(fila)}
            </ol>
          </div>
        </div>

        {resto.length > 0 && (
          <>
            <ol id="club-resto" className={`club-resto${abierto ? "" : " plegado"}`} aria-label="Más conversaciones con Deportes Temuco">
              {resto.map(fila)}
            </ol>
            <div className={`club-mas${resto.length <= 9 ? " cabe" : ""}${resto.length <= 6 ? " cabe-tablet" : ""}`}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} aria-controls="club-resto">
                {abierto ? "Ver menos" : `Ver las ${total} conversaciones`}
              </button>
            </div>
          </>
        )}

        {programa && (
          <div className="club-aire">
            <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flex: "1 1 320px" }}>
              <img src="/escudo-deportes-temuco.png" alt="Escudo de Deportes Temuco" width="139" height="146" loading="lazy" decoding="async" style={{ width: 58, height: "auto", flex: "0 0 auto" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                <span className="meta" style={{ color: "rgba(246,243,238,.78)" }}>El programa oficial de Deportes Temuco</span>
                <p style={K({ fontWeight: 800, fontSize: "clamp(18px, 2vw, 24px)", letterSpacing: "-0.015em", lineHeight: 1.2, color: "var(--cream)" })}>
                  {programa.name} <span style={{ fontWeight: 400, color: "rgba(246,243,238,.8)" }}>· {cuando}, {programa.start} a {programa.end} · 95.9 FM</span>
                </p>
                {conduce && (
                  <p style={K({ display: "flex", alignItems: "center", gap: 10, marginTop: 4, fontSize: 15, lineHeight: 1.4, color: "rgba(246,243,238,.8)" })}>
                    {fotoDe(programa) && <img className="prog-foto" src={fotoDe(programa)} alt="" width="240" height="240" loading="lazy" decoding="async" style={{ width: 44, height: 44, borderColor: "rgba(246,243,238,.85)" }} />}
                    <span>Conduce <strong style={{ fontWeight: 700, color: "var(--cream)" }}>{conduce}</strong></span>
                  </p>
                )}
              </div>
            </div>
            <button className="btn btn-cream btn-sm" onClick={toggle} aria-pressed={playing}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
              {playing ? "Al aire · pausar" : "Escuchar la 95.9"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── La Región al Día, antes «En cuadritos» (carruseles de noticias) ───────────────────────────────── */
// content.cuadritos: [{ titulo, texto?, instagram?, laminas: [url], added? }],
// El medio de origen no se muestra en el sitio: el crédito va en el post de
// Instagram (pedido de Jerónimo, nov 2026).
// en el orden de /admin (los nuevos arriba). Sin la lista todavía guardada,
// van los de la semilla; mientras carga /api/content no se muestra nada.
const IG_PERFIL = "https://www.instagram.com/araucanaradio";

function useCuadritos() {
  const { cuadritos, loaded } = useSiteContent();
  return useMemo(() => {
    if (!loaded) return [];
    const lista = Array.isArray(cuadritos) ? cuadritos : cuadritosSemilla;
    return lista
      .filter((c) => c && Array.isArray(c.laminas) && c.laminas.some((u) => typeof u === "string" && u))
      .map((c) => ({
        titulo: typeof c.titulo === "string" ? c.titulo.trim() : "",
        texto: typeof c.texto === "string" ? c.texto.trim() : "",
        instagram: typeof c.instagram === "string" && /^https:\/\//.test(c.instagram.trim()) ? c.instagram.trim() : "",
        laminas: c.laminas.filter((u) => typeof u === "string" && u),
      }));
  }, [cuadritos, loaded]);
}

// La franja se monta recién cuando hay carruseles: useReveal engancha el
// observador una sola vez al montar, y si en ese momento la sección no estaba
// en el DOM (mientras carga /api/content no hay lista), el título quedaba
// invisible para siempre.
function CuadritosSection() {
  const lista = useCuadritos();
  if (lista.length === 0) return null;
  return <CuadritosFranja lista={lista} />;
}

function CuadritosFranja({ lista }) {
  const ref = useReveal();
  const filaRef = useRef(null);
  const [abierto, setAbierto] = useState(null); // índice del carrusel en el visor
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const update = useCallback(() => {
    const el = filaRef.current; if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);
  useEffect(() => {
    const el = filaRef.current; if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [update, lista.length]);
  const scrollBy = (dir) => { const el = filaRef.current; if (el) el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" }); };

  return (
    <section id="cuadritos" aria-labelledby="cuadritos-title" style={{ background: "var(--ink)", borderBottom: "1px solid var(--line)", padding: "clamp(64px, 9vw, 120px) 0", overflow: "hidden" }}>
      <div className="container reveal" ref={ref}>
        <SectionHead
          id="cuadritos-title"
          kicker="Araucana Digital · Noticias"
          sponsor={<Presenta espacio="noticias" />}
          title="La Región al Día."
          lede="Las noticias de la región explicadas con datos, lámina por lámina. Toca una para verla completa."
          aside={
            <div style={{ display: "flex", gap: 8 }}>
              <button className="icon-btn" onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label="Carruseles anteriores"><ChevronLeft size={20} /></button>
              <button className="icon-btn" onClick={() => scrollBy(1)} disabled={!canNext} aria-label="Más carruseles"><ChevronRight size={20} /></button>
            </div>
          }
        />
      </div>
      <div className="container">
        <div ref={filaRef} className="reel-row" role="list" aria-label="Carruseles de La Región al Día">
          {lista.map((c, i) => (
            <div key={`${i}-${c.laminas[0]}`} role="listitem" style={{ display: "contents" }}>
              <button type="button" className="cuad-card" onClick={() => setAbierto(i)} aria-label={`Ver carrusel: ${c.titulo || "La Región al Día"}, ${c.laminas.length} láminas`}>
                <span className="cuad-img">
                  <img src={c.laminas[0]} alt="" width="600" height="750" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                  <span className="cuad-n" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="3" y="5" width="13" height="15" rx="2" /><path d="M19 7v11" /></svg>
                    {c.laminas.length}
                  </span>
                </span>
                {/* Bajo la portada sólo el título: el medio va en el visor y en el post. */}
                {c.titulo && (
                  <span className="cuad-txt">
                    <strong>{c.titulo}</strong>
                  </span>
                )}
              </button>
            </div>
          ))}
          <div role="listitem" style={{ display: "contents" }}>
            <a href={IG_PERFIL} target="_blank" rel="noreferrer" className="cuad-cierre">
              <SvgInstagram size={28} />
              <strong>Todas las noticias en Instagram</strong>
              <span>@araucanaradio</span>
            </a>
          </div>
        </div>
      </div>
      {abierto !== null && lista[abierto] && <CuadritoVisor item={lista[abierto]} onClose={() => setAbierto(null)} />}
    </section>
  );
}

// El carrusel abierto: una lámina a la vez, con flechas, puntos, teclado y
// deslizar con el dedo; al lado (abajo en el celular), el texto y
// el link al post.
function CuadritoVisor({ item, onClose }) {
  const [n, setN] = useState(0);
  const total = item.laminas.length;
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const x0 = useRef(null);
  const mover = useCallback((d) => setN((i) => Math.min(total - 1, Math.max(0, i + d))), [total]);

  useEffect(() => {
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowRight") { mover(1); return; }
      if (e.key === "ArrowLeft") { mover(-1); return; }
      if (e.key !== "Tab" || !boxRef.current) return;
      const f = [...boxRef.current.querySelectorAll("button:not(:disabled), a[href]")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); prevFocus?.focus?.(); };
  }, [onClose, mover]);

  // Precarga la lámina siguiente para que pasar sea inmediato.
  useEffect(() => { if (n + 1 < total) { const img = new Image(); img.src = item.laminas[n + 1]; } }, [n, total, item.laminas]);

  const parrafos = item.texto ? item.texto.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];
  return (
    <div className="cuad-visor" onClick={onClose}>
      <div ref={boxRef} className="cuad-visor-caja" role="dialog" aria-modal="true" aria-label={item.titulo || "La Región al Día"} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} onClick={onClose} className="icon-btn cuad-cerrar" aria-label="Cerrar carrusel"><X size={20} /></button>
        <div className="cuad-lamina"
          onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (x0.current == null) return;
            const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
            if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
          }}>
          <img src={item.laminas[n]} alt={`Lámina ${n + 1} de ${total}${item.titulo ? `: ${item.titulo}` : ""}`} width="600" height="750" />
          <button type="button" className="cuad-flecha cuad-prev" onClick={() => mover(-1)} disabled={n === 0} aria-label="Lámina anterior"><ChevronLeft size={22} /></button>
          <button type="button" className="cuad-flecha cuad-next" onClick={() => mover(1)} disabled={n === total - 1} aria-label="Lámina siguiente"><ChevronRight size={22} /></button>
          <div className="cuad-puntos" aria-hidden="true">
            {item.laminas.map((_, i) => <i key={i} className={i === n ? "on" : undefined} />)}
          </div>
        </div>
        <div className="cuad-info">
          <p className="meta" style={{ color: "var(--green)" }}>La Región al Día · <span style={{ fontVariantNumeric: "tabular-nums" }} aria-live="polite">{n + 1} / {total}</span></p>
          {item.titulo && <h3 style={K({ fontWeight: 800, fontSize: "clamp(20px, 2.2vw, 26px)", lineHeight: 1.15, letterSpacing: "-0.02em", color: "var(--cream)" })}>{item.titulo}</h3>}
          {parrafos.map((p, i) => (
            <p key={i} style={K({ fontSize: 15, lineHeight: 1.6, fontWeight: i === 0 && parrafos.length > 1 ? 700 : 400, color: i === 0 && parrafos.length > 1 ? "var(--cream)" : "var(--cream-70)" })}>{p}</p>
          ))}
          <a href={item.instagram || IG_PERFIL} target="_blank" rel="noreferrer" className="btn btn-red btn-sm" style={{ alignSelf: "flex-start" }}>
            <SvgInstagram size={16} /> Ver en Instagram
          </a>
        </div>
      </div>
    </div>
  );
}

/* ─── Reels / Shorts ──────────────────────────────────────────────────────── */
function ReelsSection({ data, onPlay }) {
  const ref = useReveal();
  const rowRef = useRef(null);
  const { loading, shorts } = data;
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = rowRef.current; if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);
  useEffect(() => {
    const el = rowRef.current; if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [update, shorts.length]);
  const scrollBy = (dir) => { const el = rowRef.current; if (el) el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" }); };

  if (!loading && shorts.length === 0) return null;

  return (
    <section id="reels" aria-labelledby="reels-title" style={{ background: "var(--ink)", padding: "clamp(64px, 9vw, 120px) 0", overflow: "hidden" }}>
      <div className="container reveal" ref={ref}>
        <SectionHead
          id="reels-title"
          kicker="Reels y Shorts"
          title="Un minuto de La Araucanía."
          lede="Los momentos que quedan: frases, ideas y datos de cada entrevista, en vertical para ver desde el teléfono. El día a día va en Instagram."
          aside={<>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="icon-btn" onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label="Reels anteriores"><ChevronLeft size={20} /></button>
              <button className="icon-btn" onClick={() => scrollBy(1)} disabled={!canNext} aria-label="Más reels"><ChevronRight size={20} /></button>
            </div>
          </>}
        />
      </div>

      <div className="container">
        <div ref={rowRef} className="reel-row" role="list" aria-label="Reels recientes">
          {loading
            ? [0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ flex: "0 0 auto", width: "clamp(190px, 22vw, 250px)", aspectRatio: "9/16", borderRadius: 16 }} />)
            : shorts.map((s, i) => (
              <div key={s.id} role="listitem" style={{ display: "contents" }}>
                <button className="reel-card" onClick={() => onPlay(s, true)} aria-label={`Reproducir reel: ${cleanTitle(s.title)}`}>
                  <img src={s.thumb} alt="" width="405" height="720" loading="lazy" decoding="async"
                    onError={(e) => { if (s.thumbFallback && e.currentTarget.src !== s.thumbFallback) e.currentTarget.src = s.thumbFallback; }} />
                  <div className="scrim" aria-hidden="true" />
                  <div style={{ position: "absolute", top: 14, left: 14 }}><span className="play-ring" aria-hidden="true"><Play size={18} fill="currentColor" /></span></div>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16 }}>
                    <p style={K({ fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fff", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" })}>{cleanTitle(s.title)}</p>
                  </div>
                </button>
                {i === Math.min(1, shorts.length - 1) && <ReelPublicidad espacio="reel" />}
              </div>
            ))}
          {/* Cierra la fila: cuando se acabaron los reels es el momento de más
              intención para saltar al perfil. */}
          {!loading && shorts.length > 0 && (
            <div role="listitem" style={{ display: "contents" }}>
              <a href={IG_PROFILE} target="_blank" rel="noreferrer" className="reel-card reel-cta"
                aria-label="Ver todos los reels en Instagram, @araucanaradio">
                <span className="ig-ring" aria-hidden="true"><SvgInstagram size={21} /></span>
                <div>
                  <p style={K({ fontWeight: 800, fontSize: 19, lineHeight: 1.12, letterSpacing: "-0.01em", color: "#fff", marginBottom: 8 })}>Todos los reels en Instagram</p>
                  <p style={K({ fontWeight: 600, fontSize: 13, color: "rgba(255,255,255,.85)", display: "flex", alignItems: "center", gap: 4 })}>@araucanaradio <ArrowUpRight size={15} aria-hidden="true" /></p>
                </div>
              </a>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
          <a href={IG_PROFILE} target="_blank" rel="noreferrer" className="btn btn-cream btn-sm"><SvgInstagram size={16} /> Seguir en Instagram</a>
          <a href={`${YT_CHANNEL}/shorts`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><SvgYoutube size={16} /> Todos los shorts</a>
        </div>
      </div>
    </section>
  );
}

/* ─── Program Schedule ────────────────────────────────────────────────────── */
const toMinutes = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

const DIAS_HABILES = [1, 2, 3, 4, 5];
const DIAS_NOMBRE = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// Días en que va un programa (0 = domingo). Manda la casilla «Días al aire»
// de /admin; si el bloque no la tiene, se leen del texto del conductor
// («Mariela González · Lun, Mié, Vie») y, si tampoco, es de lunes a viernes.
const DIAS_ABREV = { dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6 };
function diasDe(p) {
  if (Array.isArray(p?.days) && p.days.length) return p.days;
  const cola = String(p?.host || "").split("·").slice(1).join(" ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const dias = [...new Set((cola.match(/\b(dom|lun|mar|mie|jue|vie|sab)/g) || []).map((d) => DIAS_ABREV[d]))];
  return dias.length ? dias : DIAS_HABILES;
}

// El conductor de un bloque, sin la cola de días («Mariela González · Lun, Mié, Vie»).
const conductorDe = (p) => String(p?.host || "").split("·")[0].trim();
const sinTildes = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
// Retratos de los conductores (cuadros reales de sus entrevistas en el
// estudio). Manda la «Foto» que se suba al bloque en /admin; si no hay, se
// busca por el nombre del conductor, así la cara nunca queda junto a otro
// nombre si el programa cambia de manos.
const FOTOS_CONDUCTORES = {
  "alejandro contreras": "/programas/alejandro-contreras-estudio.jpg",
  "miguel angel contreras": "/programas/miguel-angel-contreras-estudio.jpg",
  "mariela gonzalez": "/programas/mariela-gonzalez-estudio.jpg",
  "cristian inostroza": "/programas/cristian-inostroza-estudio.jpg",
  "luis vega": "/programas/luis-vega-estudio.jpg",
  "rolando gomez": "/programas/rolando-gomez-estudio.jpg",
};
function fotoDe(p) {
  const propia = typeof p?.photo === "string" ? p.photo.trim() : "";
  return propia || FOTOS_CONDUCTORES[sinTildes(conductorDe(p))] || "";
}
const inicialesDe = (nombre) => nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

// Minuto del día y día de la semana (0 = domingo) en hora de Chile.
function ahoraChile() {
  const parts = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour").value);
  const m = Number(parts.find((p) => p.type === "minute").value);
  const dayMap = { dom: 0, lun: 1, mar: 2, mié: 3, mie: 3, jue: 4, vie: 5, sáb: 6, sab: 6 };
  const wkRaw = (parts.find((p) => p.type === "weekday")?.value || "").toLowerCase().replace(/\.$/, "");
  return { cur: (h % 24) * 60 + m, today: dayMap[wkRaw] ?? new Date().getDay() };
}

function getCurrentProgram(programs) {
  const { cur, today } = ahoraChile();
  return (programs || []).findIndex((p) => {
    return diasDe(p).includes(today) && cur >= toMinutes(p.start) && cur < toMinutes(p.end);
  });
}

// El próximo programa de la parrilla: el que sigue hoy o, si ya no queda
// ninguno, el primero del siguiente día con programas. `cuando` va vacío si
// es hoy; si no, «mañana» o «el lunes».
function getNextProgram(programs) {
  const { cur, today } = ahoraChile();
  for (let off = 0; off <= 7; off++) {
    const d = (today + off) % 7;
    const cands = (programs || [])
      .filter((p) => diasDe(p).includes(d) && (off > 0 || toMinutes(p.start) > cur))
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    if (cands.length) return { prog: cands[0], cuando: off === 0 ? "" : off === 1 ? "mañana" : `el ${DIAS_NOMBRE[d]}` };
  }
  return null;
}

// La entrevista de un conductor: el capítulo de la serie de la radio que lo
// nombra en el título. Se busca por nombre completo, así que un programa que
// cambia de conductor deja de enlazar solo.
const SERIE_RADIO = "Semana de la Radio";
function entrevistaDe(p, episodes) {
  const nombre = sinTildes(conductorDe(p));
  if (!nombre) return null;
  return episodes.find((e) => e.serie === SERIE_RADIO && sinTildes(e.title).includes(nombre)) || null;
}

function ProgramSchedule({ playing, toggle, data, onPlay }) {
  const ref = useReveal();
  const { programs: PROGRAMS } = useSiteContent();
  useMinuteTick(); // re-render cada minuto para actualizar el programa al aire
  const hidratado = useHidratado();
  const activeIdx = hidratado ? getCurrentProgram(PROGRAMS) : -1;
  const sigue = hidratado ? getNextProgram(PROGRAMS) : null;
  // Con al menos un retrato, todas las filas reservan el círculo (las que no
  // tienen foto muestran iniciales) para que los nombres queden alineados.
  const conFotos = PROGRAMS.some((p) => fotoDe(p));
  // Sale de los «Días al aire» de /admin, así el texto no queda desactualizado.
  const delSabado = PROGRAMS.filter((p) => diasDe(p).includes(6)).map((p) => p.name);
  const destacado = activeIdx >= 0 ? PROGRAMS[activeIdx] : sigue?.prog;

  return (
    <section id="programacion" aria-labelledby="prog-title" style={{ background: "var(--ink-2)", padding: "clamp(64px, 9vw, 120px) 0" }}>
      <div className="container reveal" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
            <span className="kicker">Programación</span>
            <h2 id="prog-title" className="h2">Lo que suena hoy en el 95.9.</h2>
            <p className="lede">De lunes a viernes, hora de Chile.{delSabado.length > 0 && ` Los sábados, ${delSabado.length > 1 ? `${delSabado.slice(0, -1).join(", ")} y ${delSabado[delSabado.length - 1]}` : delSabado[0]}.`} Sintoniza en Temuco y La Araucanía o escucha en vivo desde cualquier lugar.</p>
            <button className="btn btn-red" onClick={toggle} aria-pressed={playing}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} fill="#fff" aria-hidden="true" />}
              {playing ? "Al aire · pausar" : "Escuchar en vivo"}
            </button>
            {destacado && fotoDe(destacado) && (
              <figure className="prog-destacado">
                <img src={fotoDe(destacado)} alt={conductorDe(destacado)} width="720" height="720" loading="lazy" decoding="async" />
                <figcaption>
                  <span className="meta" style={{ color: "var(--lime)" }}>{activeIdx >= 0 ? "Ahora al aire" : `Sigue ${sigue.cuando ? `${sigue.cuando} ` : ""}a las ${destacado.start}`}</span>
                  <span style={K({ display: "block", fontWeight: 800, fontSize: 24, lineHeight: 1.15, letterSpacing: "-0.02em", color: "var(--cream)", marginTop: 4 })}>{conductorDe(destacado)}</span>
                  <span style={K({ display: "block", fontSize: 15, color: "var(--cream-70)", marginTop: 2 })}>{destacado.name}</span>
                </figcaption>
              </figure>
            )}
          </div>

          <ol className="lg:col-span-8" style={{ listStyle: "none" }} aria-label="Parrilla de hoy">
            {PROGRAMS.map((p, i) => {
              const active = i === activeIdx;
              const next = !active && sigue?.prog === p;
              const entrevista = data.loading ? null : entrevistaDe(p, data.episodes);
              return (
                <li key={i} className={`prog-row${active ? " active" : ""}`} aria-current={active ? "true" : undefined}>
                  <span style={K({ fontWeight: 700, fontSize: 15, color: active ? "var(--lime)" : "var(--cream-70)", fontVariantNumeric: "tabular-nums", letterSpacing: ".02em" })}>{p.start} – {p.end}</span>
                  <span style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 14 }}>
                    {conFotos && (fotoDe(p)
                      ? <img className="prog-foto" src={fotoDe(p)} alt="" width="720" height="720" loading="lazy" decoding="async" />
                      : <span className="prog-foto prog-foto-iniciales" aria-hidden="true">{inicialesDe(conductorDe(p))}</span>)}
                    <span style={{ minWidth: 0 }}>
                      <span style={K({ display: "block", fontWeight: 800, fontSize: "clamp(18px, 2vw, 24px)", letterSpacing: "-0.015em", lineHeight: 1.15, color: "var(--cream)" })}>{p.name}</span>
                      <span style={K({ display: "block", fontWeight: 400, fontSize: 14, color: "var(--cream-70)", marginTop: 3 })}>{p.host}</span>
                      {entrevista && (
                        <button type="button" className="prog-entrevista" onClick={() => onPlay(entrevista, false)} aria-label={`Ver la entrevista a ${conductorDe(p)}`}>
                          <Play size={11} fill="currentColor" aria-hidden="true" /> Ver su entrevista
                        </button>
                      )}
                    </span>
                  </span>
                  {(active || next) && (
                    <span style={{ display: "flex", alignItems: "center", gap: 10, justifySelf: "end" }}>
                      {active && <Waveform height={18} />}
                      <span style={K({ fontWeight: 800, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: active ? "var(--lime)" : "var(--cream-70)", whiteSpace: "nowrap" })}>
                        {active ? "Al aire" : `Sigue${sigue.cuando ? ` ${sigue.cuando}` : ""}`}
                      </span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        {activeIdx === -1 && (
          <p style={K({ fontWeight: 400, fontSize: 14, color: "var(--cream-55)", marginTop: 16 })}>Fuera del horario de programas: ahora suena la selección musical de Radio Araucana.</p>
        )}
      </div>
    </section>
  );
}

/* ─── News Grid (se muestra solo con settings.newsEnabled) ────────────────── */
const CAT_COLORS = { REGIÓN: "#29623a", POLÍTICA: "#3a3a3a", CULTURA: "#4a7c59", DEPORTE: "#8B0000", ECONOMÍA: "#1a3a5c", SALUD: "#1a3a5c" };
const CAT_PHOTOS = { DEPORTE: "/news/deporte.jpg", CULTURA: "/news/cultura.jpg", REGIÓN: "/news/region.jpg", POLÍTICA: "/news/politica.jpg", ECONOMÍA: "/news/economia.jpg" };
const CAT_PHOTO_FALLBACK = "/news/region.jpg";

function newsVisible(settings, news) {
  return Boolean(settings?.newsEnabled) && Array.isArray(news) && news.length > 0;
}

function NewsGrid() {
  const ref = useReveal();
  const { news: NEWS, settings } = useSiteContent();
  const [openIdx, setOpenIdx] = useState(null);
  if (!newsVisible(settings, NEWS)) return null;
  return (
    <section id="noticias" aria-labelledby="news-title" style={{ background: "var(--ink)", padding: "clamp(56px, 8vw, 100px) 0" }}>
      <div className="container reveal" ref={ref}>
        <SectionHead id="news-title" kicker="Noticias" title="Lo más reciente." />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {NEWS.map((n, i) => {
            const photo = CAT_PHOTOS[n.cat] ?? CAT_PHOTO_FALLBACK;
            const abierta = openIdx === i;
            const tieneBajada = Boolean(n.bajada);
            return (
              <article key={i} style={{ background: "var(--ink-3)", borderRadius: 14, overflow: "hidden", border: "1px solid var(--line)" }}>
                <div style={{ height: 150, position: "relative", overflow: "hidden" }}>
                  <img src={photo} alt="" loading="lazy" decoding="async" width="400" height="150" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <span style={K({ position: "absolute", top: 12, left: 12, background: CAT_COLORS[n.cat] ?? "#29623a", color: "#fff", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", padding: "4px 8px", borderRadius: 4 })}>{n.cat}</span>
                </div>
                <div style={{ padding: "14px 16px 16px" }}>
                  <button type="button" onClick={() => setOpenIdx(abierta ? null : i)} aria-expanded={abierta} aria-controls={"noticia-detalle-" + i}
                    style={K({ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, width: "100%", background: "none", border: "none", padding: 0, textAlign: "left", cursor: tieneBajada ? "pointer" : "default", color: "inherit" })}>
                    <h3 style={K({ fontWeight: 700, fontSize: 16, color: "var(--cream)", lineHeight: 1.3 })}>{n.headline}</h3>
                    {tieneBajada && <ChevronDown size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, transition: "transform 200ms ease", transform: abierta ? "rotate(180deg)" : "none", color: "var(--cream-55)" }} />}
                  </button>
                  {tieneBajada && (
                    <div id={"noticia-detalle-" + i} style={{ display: "grid", gridTemplateRows: abierta ? "1fr" : "0fr", transition: "grid-template-rows 280ms ease" }}>
                      <div style={{ overflow: "hidden", minHeight: 0 }}>
                        <p style={K({ fontWeight: 400, fontSize: 14, color: "var(--cream-70)", lineHeight: 1.55, paddingTop: 8 })}>{n.bajada}</p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Síguenos ────────────────────────────────────────────────────────────── */
function SocialSection() {
  const ref = useReveal();
  return (
    <section id="siguenos" aria-labelledby="soc-title" style={{ position: "relative", overflow: "hidden", background: "var(--ink)", padding: "clamp(56px, 7vw, 96px) 0" }}>
      <Mosaic seed={41} opacity={0.22} mask="linear-gradient(to top, rgba(0,0,0,.9), rgba(0,0,0,.2) 50%, transparent)" />
      <div className="container reveal" ref={ref} style={{ position: "relative", zIndex: 1 }}>
        <SectionHead id="soc-title" kicker="Síguenos" title="La radio también se ve. Súmate donde estés." lede="Cada capítulo, reel y noticia llega primero a nuestras redes. Elige tu plataforma y no te pierdas nada de lo que pasa en La Araucanía." />
        <ul style={{ listStyle: "none" }}>
          {SOC_LINKS.map(({ key, label, handle, cta, href, Icon, what }) => (
            <li key={key}>
              <a href={href} target="_blank" rel="noreferrer" className="soc-row" aria-label={`${cta} en ${label} (${handle})`}>
                <span style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                  <span aria-hidden="true" style={{ color: key === "youtube" ? "#ff5a52" : "var(--cream)", flexShrink: 0 }}><Icon size={26} /></span>
                  <span style={{ minWidth: 0 }}>
                    <span style={K({ display: "block", fontWeight: 800, fontSize: "clamp(20px, 2.2vw, 26px)", letterSpacing: "-0.02em", lineHeight: 1.1, color: "var(--cream)" })}>{label}</span>
                    <span style={K({ display: "block", fontWeight: 600, fontSize: 14, color: "var(--cream-55)", marginTop: 3 })}>{handle}</span>
                  </span>
                </span>
                <span className="soc-what">{what}</span>
                <span className="soc-cta">{cta} <ArrowUpRight size={17} aria-hidden="true" /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── Regional Stories ────────────────────────────────────────────────────── */
function ArticleModal({ region, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(8,10,9,.86)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div role="dialog" aria-modal="true" aria-labelledby="region-title" onClick={(e) => e.stopPropagation()} style={{ background: "var(--ink-3)", borderRadius: 18, maxWidth: 720, width: "100%", maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.6)", border: "1px solid var(--line-strong)" }}>
        <div style={{ position: "relative", height: 280, flexShrink: 0 }}>
          <img src={region.img} alt={region.name} loading="lazy" decoding="async" width="720" height="280" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,14,11,.85) 0%, transparent 60%)" }} />
          <button ref={closeRef} onClick={onClose} className="icon-btn" aria-label="Cerrar artículo" style={{ position: "absolute", top: 14, right: 14, background: "rgba(0,0,0,.5)" }}><X size={20} /></button>
          <div style={{ position: "absolute", bottom: 20, left: 24, right: 24 }}>
            <h2 id="region-title" style={K({ fontWeight: 800, fontSize: "clamp(24px, 4vw, 38px)", letterSpacing: "-0.02em", color: "#fff", lineHeight: 1.05 })}>{region.name}</h2>
            <p style={K({ fontWeight: 400, fontSize: 14, color: "rgba(255,255,255,0.85)", margin: "6px 0 0" })}>{region.sub}</p>
          </div>
        </div>
        <div style={{ overflowY: "auto", padding: "28px 28px 32px" }}>
          {region.body.map((p, i) => (
            <p key={i} style={K({ fontWeight: 400, fontSize: 16, color: "var(--cream-70)", lineHeight: 1.75, marginBottom: 18 })}>{p}</p>
          ))}
          <p className="meta" style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>Radio Araucana 95.9 FM · Temuco y La Araucanía</p>
        </div>
      </div>
    </div>
  );
}

function RegionalStories() {
  const ref = useReveal();
  const { regions: REGIONS } = useSiteContent();
  const [active, setActive] = useState(null);
  return (
    <section id="destinos" aria-labelledby="reg-title" style={{ background: "var(--ink-2)", padding: "clamp(56px, 7vw, 96px) 0" }}>
      <div className="container reveal" ref={ref}>
        <SectionHead id="reg-title" kicker="Nuestra región" title="La Araucanía, de la cordillera al mar." lede="Cuatro territorios, una sola casa. Conoce los lugares desde donde contamos la región." />
        <div className="region-grid">
          {REGIONS.map((r, i) => (
            <button key={i} className="region-card" onClick={() => setActive(r)} aria-label={`Leer artículo: ${r.name}`}>
              <img src={r.img} alt="" loading="lazy" decoding="async" width="600" height="380" />
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,14,11,.94) 0%, rgba(10,14,11,.3) 55%, transparent 100%)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "clamp(14px, 2vw, 20px)" }}>
                <p style={K({ fontWeight: 800, fontSize: "clamp(19px, 2.2vw, 26px)", letterSpacing: "-0.02em", color: "#fff", lineHeight: 1.1, marginBottom: 6 })}>{r.name}</p>
                <p className="region-sub" style={K({ fontWeight: 400, fontSize: 14, color: "rgba(255,255,255,0.82)", lineHeight: 1.4, marginBottom: 10 })}>{r.sub}</p>
                <span style={K({ fontWeight: 700, fontSize: 14, color: "var(--lime)" })}>Leer artículo →</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      {active && <ArticleModal region={active} onClose={() => setActive(null)} />}
    </section>
  );
}

/* ─── Radio La Frontera ───────────────────────────────────────────────────── */
function FronteraSection({ playing, toggle }) {
  const ref = useReveal();
  return (
    <section id="frontera" aria-labelledby="frontera-title" style={{ background: "linear-gradient(160deg, #0d2410 0%, #173a1c 55%, #0a1f0d 100%)", padding: "clamp(64px, 9vw, 110px) 0", position: "relative", overflow: "hidden" }}>
      <Mosaic seed={5} opacity={0.14} drift={false} mask="linear-gradient(to right, transparent, rgba(0,0,0,.8))" />
      <div className="container reveal" ref={ref} style={{ position: "relative", zIndex: 1 }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
            <span className="kicker" style={{ color: "#9BD57A" }}>Emisora hermana · 1110 AM</span>
            <h2 id="frontera-title" className="sr-only">Radio La Frontera 1110 AM</h2>
            <img src="/frontera-logo-white.svg" alt="Radio La Frontera, la primera del sur de Chile" loading="lazy" decoding="async" width="480" height="120" style={{ width: "100%", maxWidth: 440, height: "auto" }} />
            <p className="lede" style={{ color: "rgba(255,255,255,.7)" }}>
              Fundada en octubre de 1939, Radio La Frontera es una de las radios más antiguas del sur de Chile. Folklore, información campesina y la región al día, en el 1110 AM.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn" onClick={toggle} aria-pressed={playing} style={{ background: playing ? "#9BD57A" : "transparent", color: playing ? "#0f1a12" : "#9BD57A", borderColor: "#9BD57A" }}>
                {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
                {playing ? "Escuchando La Frontera · pausar" : "Escuchar La Frontera 1110 AM"}
              </button>
              <a href="/frontera" className="btn btn-ghost">Conocer La Frontera <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 260, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {[0, 0.6, 1.2].map((delay, i) => (
                <div key={i} aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid rgba(155,213,122,0.5)", animation: `signalRing 2.8s ease-out ${delay}s infinite` }} />
              ))}
              <img src="/frontera-listener.jpg" alt="Oyente escuchando Radio La Frontera 1110 AM" width="200" height="200" loading="lazy" decoding="async"
                style={{ width: 200, height: 200, borderRadius: "50%", objectFit: "cover", objectPosition: "center top", border: "2px solid rgba(155,213,122,0.7)", boxShadow: "0 0 50px rgba(155,213,122,0.3)" }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Sobre la radio (SEO: "radio en Temuco") ─────────────────────────────── */
// Las mismas preguntas y respuestas del FAQPage (JSON-LD en index.html): Google
// pide que el texto del schema esté a la vista en la página. Si se cambia una,
// hay que cambiarla en los dos lados.
const FAQ_PORTADA = [
  { q: "¿Cuál es la primera radio FM de Temuco?", a: "Radio Araucana 95.9 FM. Salió al aire el 1 de enero de 1960 en Temuco como XQD 1 y fue la primera radio de Frecuencia Modulada de Temuco y de Chile, y la segunda de Latinoamérica." },
  { q: "¿Qué radio escuchar en Temuco en vivo?", a: "Radio Araucana se escucha en el 95.9 FM en Temuco, Padre Las Casas y el centro de La Araucanía, y en vivo 24/7 por internet en radioaraucana.cl, sin instalar aplicaciones. Su programación mezcla noticias locales, deporte regional —incluido el programa oficial de Deportes Temuco—, entrevistas y música." },
  { q: "¿En qué frecuencia se escucha Radio Araucana?", a: "En el 95.9 FM en Temuco y la Región de La Araucanía. También se transmite en vivo por internet en radioaraucana.cl." },
  { q: "¿Cómo escuchar Radio Araucana online desde el extranjero?", a: "Abre radioaraucana.cl desde cualquier país y presiona «Escuchar en vivo». El stream funciona sin restricciones geográficas en computadores, teléfonos y tablets." },
  { q: "¿Dónde están los estudios de Radio Araucana?", a: "En el Edificio Torre Caupolicán, Caupolicán 110, oficina 2003, en el centro de Temuco, Región de La Araucanía, Chile." },
];

function AboutSection() {
  const ref = useReveal();
  // La historia va como tres hitos reglados (el mismo texto de siempre, que
  // además trabaja la búsqueda «radio en Temuco»), no como cajas de cifras.
  const hitos = [
    { n: "1960", l: "Radio Araucana nació el 1 de enero de 1960 en Temuco como XQD 1, la primera radio de Frecuencia Modulada en Chile y la segunda de Latinoamérica." },
    { n: "1981", l: "Desde 1981 transmite desde el Cerro Ñielol, y los estudios de audiencia de Ipsos la ubican de forma consistente como la radio en Temuco con mayor sintonía." },
    { n: "Hoy", l: "La señal 95.9 FM cubre Temuco, Padre Las Casas y el centro de la región, y el stream en radioaraucana.cl llega a cualquier país. Con Araucana Digital sumamos podcast, entrevistas en video y reels para que la conversación regional también viva en YouTube, Instagram y Facebook." },
  ];
  return (
    <section id="sobre" aria-labelledby="about-title" style={{ background: "var(--ink)", padding: "clamp(64px, 9vw, 120px) 0", borderTop: "1px solid var(--line)" }}>
      <div className="container reveal" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5" style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
            <span className="kicker">Radio en Temuco desde 1960</span>
            <h2 id="about-title" className="h2">La primera FM de Chile sigue siendo la voz de La Araucanía.</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
              <a href="/sobre-nosotros" className="btn btn-ghost btn-sm">Nuestra historia</a>
              <a href="/faq" className="btn btn-ghost btn-sm">Preguntas frecuentes</a>
              <a href="/cotiza" className="btn btn-green btn-sm">Publicita en la radio</a>
            </div>
          </div>
          <dl className="lg:col-span-7">
            {hitos.map((h) => (
              <div key={h.n} className="hito">
                <dt style={K({ fontWeight: 800, fontSize: "clamp(28px, 3.2vw, 42px)", letterSpacing: "-0.03em", lineHeight: 1, color: "var(--lime)", fontVariantNumeric: "tabular-nums" })}>{h.n}</dt>
                <dd style={K({ fontWeight: 400, fontSize: "clamp(15px, 1.3vw, 17px)", lineHeight: 1.6, color: "var(--cream-70)", maxWidth: "62ch" })}>{h.l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="faq" className="grid grid-cols-1 lg:grid-cols-12 gap-10" style={{ marginTop: "clamp(48px, 6vw, 80px)" }}>
          <div className="lg:col-span-5">
            <h2 id="faq-title" style={K({ fontWeight: 800, fontSize: "clamp(22px, 2.4vw, 30px)", lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--cream)" })}>Preguntas frecuentes</h2>
          </div>
          <div className="lg:col-span-7">
            {FAQ_PORTADA.map((f) => (
              <details key={f.q} className="faq-item">
                <summary>{f.q}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ──────────────────────────────────────────────────────────────── */
const FOOTER_LINKS = [
  { title: "Contenido", links: [
    { label: "Señal en vivo",  href: "#inicio" },
    { label: "Podcast",        href: "#podcast" },
    { label: "Reels",          href: "#reels" },
    { label: "Programación",   href: "#programacion" },
    { label: "Nuestra región", href: "#destinos" },
  ]},
  { title: "La radio", links: [
    { label: "Quiénes somos",        href: "/sobre-nosotros" },
    { label: "Preguntas frecuentes", href: "/faq" },
    { label: "Radio La Frontera",    href: "/frontera" },
    { label: "Contacto",             href: "/contacto" },
  ]},
  { title: "Empresas", links: [
    { label: "Cotiza tu publicidad", href: "/cotiza" },
    { label: "Arma tu auspicio",     href: "/cotiza/auspicios" },
    { label: "Extractos legales",    href: "/frontera/extractos" },
  ]},
];

function Footer() {
  const { settings: SETTINGS } = useSiteContent();
  return (
    <footer id="contacto" style={{ background: "var(--ink-2)", padding: "clamp(48px, 7vw, 80px) 0 0", borderTop: "1px solid var(--line)" }}>
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10" style={{ paddingBottom: 40 }}>
          <div className="lg:col-span-5" style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
            <LogoSVG height={44} color="#F6F3EE" />
            <p style={K({ fontWeight: 400, fontSize: 15, color: "var(--cream-70)", lineHeight: 1.6, maxWidth: 380 })}>
              Radio en Temuco desde 1960. Grupo Radios Araucana y La Frontera: 95.9 FM y 1110 AM, en vivo y en digital.
            </p>
            <ul aria-label="Redes sociales" style={{ listStyle: "none", display: "flex", gap: 8 }}>
              {SOC_LINKS.map(({ key, label, href, Icon }) => (
                <li key={key}><a href={href} target="_blank" rel="noopener noreferrer me" className="icon-btn" aria-label={`Radio Araucana en ${label}`}><Icon /></a></li>
              ))}
            </ul>
            <address style={K({ fontStyle: "normal", fontWeight: 400, fontSize: 14, color: "var(--cream-70)", lineHeight: 1.8 })}>
              {SETTINGS.address}<br />
              <a href={`tel:${(SETTINGS.adminPhone || "").replace(/\s/g, "")}`} className="footer-link" style={{ minHeight: 0 }}>{SETTINGS.adminPhone}</a> · {SETTINGS.adminHours}<br />
              <a href="/contacto" className="footer-link" style={{ minHeight: 0, color: "var(--green)" }}>Escríbenos por el formulario de contacto →</a>
            </address>
          </div>

          <nav className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8" aria-label="Enlaces del sitio">
            {FOOTER_LINKS.map((g) => (
              <div key={g.title}>
                <h2 style={K({ fontWeight: 700, fontSize: 12, color: "var(--cream)", textTransform: "uppercase", letterSpacing: "0.16em", marginBottom: 10 })}>{g.title}</h2>
                <ul style={{ listStyle: "none" }}>
                  {g.links.map((l) => (
                    <li key={l.label}><a href={l.href} className="footer-link" style={K({ fontSize: 15 })}>{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid var(--line)", padding: "20px 0 22px", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <p style={K({ fontWeight: 400, fontSize: 14, color: "var(--cream-55)" })}>© 2026 Radios Araucana y La Frontera · Temuco, Chile</p>
          <a href="/frontera" className="footer-link" style={{ minHeight: 0, fontSize: 14 }}>Radio La Frontera 1110 AM · desde 1939</a>
        </div>
      </div>
    </footer>
  );
}

/* ─── Asistente de preguntas frecuentes ───────────────────────────────────── */
// Reemplaza al panel de WhatsApp: responde solo lo habitual (cómo escuchar,
// parrilla, podcast, extractos, contacto) y sólo la publicidad abre WhatsApp.
// Acá se arma lo que el asistente necesita saber del sitio; las preguntas y
// respuestas viven en src/portada/Asistente.jsx.
const WA_PUBLICIDAD = "Hola, me gustaría cotizar una pauta publicitaria en Radio Araucana 95.9 FM. ¿Podrían enviarme información de tarifas y formatos disponibles?";

function AsistentePortada({ open, setOpen, station, play }) {
  const { settings, programs, whatsappOptions } = useSiteContent();
  useMinuteTick();
  const hidratado = useHidratado();
  const lista = Array.isArray(programs) ? programs : [];
  const idx = hidratado ? getCurrentProgram(lista) : -1;
  // El mensaje de WhatsApp es el de la opción de publicidad de /admin.
  const msg = (whatsappOptions || []).find((o) => /publicidad/i.test(o?.label || ""))?.msg || WA_PUBLICIDAD;
  const ctx = {
    settings,
    programs: lista,
    ahora: idx >= 0 ? lista[idx] : null,
    sigue: hidratado ? getNextProgram(lista) : null,
    station,
    play,
    waUrl: `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`,
    redes: Object.fromEntries(SOC_LINKS.map((r) => [r.key, r.href])),
  };
  return <Asistente open={open} setOpen={setOpen} ctx={ctx} />;
}

/* ─── Floating audio player ───────────────────────────────────────────────── */
function FloatingPlayer({ station, play, onAsistente, asistenteAbierto }) {
  const [muted, setMuted] = useState(false);
  const { programs: PROGRAMS } = useSiteContent();
  useMinuteTick();
  const hidratado = useHidratado();
  const progIdx = hidratado ? getCurrentProgram(PROGRAMS) : -1;
  const programa = progIdx >= 0 ? PROGRAMS[progIdx].name : "";
  const playing = station !== null;
  const isFrontera = station === "frontera";
  const toggleMute = () => { const a = document.querySelector("audio"); if (a) a.muted = !muted; setMuted(!muted); };
  const toggle = () => play(isFrontera ? "frontera" : "araucana");
  const share = () => {
    const name = isFrontera ? "Radio La Frontera 1110 AM" : "Radio Araucana 95.9 FM";
    const text = `Escucha ${name} en vivo: https://radioaraucana.cl/`;
    if (navigator.share) { navigator.share({ title: name, text, url: "https://radioaraucana.cl/" }).catch(() => {}); return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noreferrer");
  };
  const accent = isFrontera ? "#9BD57A" : "var(--green)";

  return (
    <div role="region" aria-label="Reproductor de radio en vivo" style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 9999, background: "rgba(17,19,17,.9)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderTop: "1px solid var(--line-strong)", height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", gap: 10 }}>
      <AlAireCon movil />
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: playing ? "rgba(82,184,112,.15)" : "rgba(246,243,238,.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 6 }}>
          {isFrontera ? <img src="/frontera-logo-white.svg" alt="" width="32" height="32" style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <LogoSVG height={26} color="#F6F3EE" />}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={K({ fontWeight: 700, fontSize: 13, color: "var(--cream)", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>
            {isFrontera ? "Radio La Frontera 1110 AM" : programa || "Radio Araucana 95.9 FM"}
          </p>
          <p style={K({ fontWeight: 700, fontSize: 12, color: playing ? accent : "var(--cream-55)", letterSpacing: "0.1em", textTransform: "uppercase" })} aria-live="polite">
            {playing ? "Al aire" : "En pausa"}{!isFrontera && programa ? " · 95.9 FM" : ""}
          </p>
        </div>
        <AlAireCon />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span className="hidden sm:block"><Waveform color={playing ? accent : "#3a3f3a"} height={20} /></span>
        <button className="btn btn-red" onClick={toggle} aria-pressed={playing}
          aria-label={playing ? `Pausar ${isFrontera ? "Radio La Frontera" : "Radio Araucana"}` : `Reproducir ${isFrontera ? "Radio La Frontera 1110 AM" : "Radio Araucana 95.9 FM"}`}
          style={{ width: 52, height: 52, minHeight: 52, padding: 0, borderRadius: "50%", boxShadow: "0 8px 24px rgba(215,38,30,.35)" }}>
          {playing ? <Pause size={22} aria-hidden="true" /> : <Play size={22} fill="#fff" aria-hidden="true" style={{ marginLeft: 3 }} />}
        </button>
        <span className="hidden sm:block"><Waveform color={playing ? accent : "#3a3f3a"} height={20} /></span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <button onClick={onAsistente} className="icon-btn hide-sm-up" aria-label={asistenteAbierto ? "Cerrar el asistente" : "Abrir el asistente de preguntas"} aria-expanded={asistenteAbierto} aria-controls="asistente" style={{ border: "none", color: asistenteAbierto ? "var(--lime)" : "var(--cream)" }}><MessageCircle size={22} /></button>
        <button onClick={toggleMute} className="icon-btn hide-sm-down" aria-label={muted ? "Activar sonido" : "Silenciar"} aria-pressed={muted} style={{ border: "none", color: muted ? "var(--cream-55)" : "var(--cream)" }}>
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <button onClick={share} className="icon-btn" aria-label="Compartir la radio" style={{ border: "none" }}><Share2 size={20} /></button>
      </div>
    </div>
  );
}

/* ─── App ─────────────────────────────────────────────────────────────────── */
function AppInner() {
  const { settings } = useSiteContent();
  const STREAM_URL = settings.streamAraucana;
  const STREAM_FRONTERA = settings.streamFrontera;
  const [station, setStation] = useState(null); // null | "araucana" | "frontera"
  const [modal, setModal] = useState(null); // { video, vertical }
  const [asistente, setAsistente] = useState(false);
  const audioRef = useRef(null);
  const yt = useYouTube();
  const hidratado = useHidratado();
  const hoy = hidratado ? hoyChile() : "";
  const portada = useMemo(() => repartirCapitulos(yt.episodes, settings, yt.loading, hoy), [yt.episodes, settings, yt.loading, hoy]);

  // Links con ancla (radioaraucana.cl/#albiverde): el navegador salta antes de
  // que React pinte las secciones, así que se salta acá cuando ya llegó el
  // contenido. Mientras la página termina de acomodar su altura se vuelve a
  // alinear; al primer gesto de la persona, o a los 3 s, se suelta. Los 3 s
  // corren recién con la pestaña a la vista: de fondo no hay ResizeObserver.
  useEffect(() => {
    if (yt.loading) return;
    const destino = document.getElementById(window.location.hash.slice(1));
    if (!destino) return;
    const alinear = new ResizeObserver(() => destino.scrollIntoView({ block: "start", behavior: "instant" }));
    const gestos = ["wheel", "touchstart", "pointerdown", "keydown"];
    let plazo;
    const contar = () => { if (!document.hidden && !plazo) plazo = setTimeout(soltar, 3000); };
    const soltar = () => {
      alinear.disconnect();
      document.removeEventListener("visibilitychange", contar);
      clearTimeout(plazo);
      gestos.forEach((g) => window.removeEventListener(g, soltar));
    };
    document.addEventListener("visibilitychange", contar);
    contar();
    gestos.forEach((g) => window.addEventListener(g, soltar, { passive: true }));
    alinear.observe(document.body);
    return soltar;
  }, [yt.loading]);

  const play = (which) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (station === which) { audio.pause(); setStation(null); return; }
    audio.pause();
    audio.src = which === "araucana" ? STREAM_URL : STREAM_FRONTERA;
    audio.load();
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    setStation(which);
  };
  const openVideo = useCallback((video, vertical) => setModal({ video, vertical }), []);
  const closeVideo = useCallback(() => setModal(null), []);
  const navigateVideo = useCallback((v) => setModal((m) => ({ video: v, vertical: Boolean(m?.vertical) })), []);

  const araucanaPlaying = station === "araucana";
  const toggleAraucana = () => play("araucana");

  return (
    <>
      <a href="#inicio" className="skip-link">Saltar al contenido</a>
      <audio ref={audioRef} preload="none" />
      <GlobalStyles />
      <Header playing={araucanaPlaying} toggle={toggleAraucana} />
      <main id="contenido" style={{ paddingBottom: 72 }}>
        <Hero playing={araucanaPlaying} toggle={toggleAraucana} latest={yt.episodes[0]} portada={portada} />
        <WeatherTicker />
        <FondoSection data={yt} onPlay={openVideo} />
        <PodcastSection data={yt} portada={portada} onPlay={openVideo} />
        <FranjaPublicidad espacio="franjaPodcast" />
        <ClubSection data={yt} portada={portada} onPlay={openVideo} playing={araucanaPlaying} toggle={toggleAraucana} />
        <CuadritosSection />
        <ProgramSchedule playing={araucanaPlaying} toggle={toggleAraucana} data={yt} onPlay={openVideo} />
        <ReelsSection data={yt} onPlay={openVideo} />
        <FranjaPublicidad espacio="franjaReels" />
        <NewsGrid />
        <SocialSection />
        <RegionalStories />
        <FronteraSection playing={station === "frontera"} toggle={() => play("frontera")} />
        <AboutSection />
        <Footer />
      </main>
      <FloatingPlayer station={station} play={play} onAsistente={() => setAsistente((o) => !o)} asistenteAbierto={asistente} />
      <AsistentePortada open={asistente} setOpen={setAsistente} station={station} play={play} />
      {modal && (
        <VideoModal
          video={modal.video}
          vertical={modal.vertical}
          onClose={closeVideo}
          playlist={!modal.vertical ? yt.episodes : yt.fondoReels.some((r) => r.id === modal.video.id) ? yt.fondoReels : yt.shorts}
          onNavigate={navigateVideo}
        />
      )}
    </>
  );
}

export default function App() {
  const [content, setContent] = useState(defaultContent);
  useEffect(() => {
    let alive = true;
    // `loaded` distingue el contenido real del bundle inicial; sólo vive en
    // memoria (el admin guarda lo que devuelve /api/content, no esta copia).
    fetch("/api/content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive) return;
        const ok = data && typeof data === "object" && data.settings;
        setContent(ok ? { ...data, loaded: true } : (c) => ({ ...c, loaded: true }));
      })
      .catch(() => { if (alive) setContent((c) => ({ ...c, loaded: true })); });
    return () => { alive = false; };
  }, []);
  return (
    <SiteContentContext.Provider value={content}>
      <AppInner />
    </SiteContentContext.Provider>
  );
}
