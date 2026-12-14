import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { slat } from './slat';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.config({ nullTargetWarn: false });

let lenis: Lenis | null = null;
export const lockScroll = (lock: boolean) => { if (lock) lenis?.stop(); else lenis?.start(); };

const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

function wordmarkTexture(text: string, cols: number) {
  const c = document.createElement('canvas'); c.width = 2400; c.height = 640; const x = c.getContext('2d')!;
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 520px "Playfair Display", serif';
  const w = x.measureText(text).width; x.save(); x.translate(c.width / 2, c.height / 2 + 20); x.scale(Math.min(1, (c.width * 0.96) / w), 1); x.fillText(text, 0, 0); x.restore();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.globalCompositeOperation = 'multiply';
  for (let i = 0; i < cols; i++) { const g = Math.round(255 * (0.7 + rnd() * 0.2)); x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect((i * c.width) / cols, 0, c.width / cols + 1, c.height); }
  return c;
}

export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = window.matchMedia('(hover: hover)').matches;
  const cleanups: Array<() => void> = [];
  let alive = true;

  // Smooth scroll (Lenis) driven by GSAP's ticker
  if (!reduce) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true, touchMultiplier: 2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis!.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    cleanups.push(() => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; });
  }
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a || a.getAttribute('href') === '#') return;
    const t = document.querySelector(a.getAttribute('href')!);
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t as HTMLElement, { duration: 1.6 }); else t.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
  };
  document.addEventListener('click', onClick); cleanups.push(() => document.removeEventListener('click', onClick));

  document.fonts.ready.then(async () => {
    if (!alive) return;
    const ctx = gsap.context(() => {
      if (!reduce) {
        // Word-pop labels
        document.querySelectorAll('.eyebrow, .section-number, .hero-art-label').forEach((el) => {
          const s = SplitText.create(el, { type: 'words' });
          gsap.from(s.words, { scale: 0, opacity: 0, yPercent: () => gsap.utils.random([-150, 75, -75, 150]), duration: 1.2, stagger: { each: 0.025, from: 'random' }, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
        });
        // Quote lights up letter by letter
        const q = document.querySelector('.events-quote');
        if (q) { const s = SplitText.create(q, { type: 'chars' }); gsap.fromTo(s.chars, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: q, start: 'top 80%', end: 'bottom 55%', scrub: true } }); }
        // Venue cards fly in tilted and settle
        document.querySelectorAll<HTMLElement>('.venue-card').forEach((c, i) => {
          c.classList.remove('reveal');
          gsap.from(c, { x: 140, yPercent: 30 + (i % 2 ? -10 : 10), rotation: (i % 2 ? -1 : 1) * 7, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
        });
        // Magnetic buttons
        if (hover) document.querySelectorAll<HTMLElement>('.button, .nav-cta, .menu-toggle').forEach((b) => {
          const mv = (e: MouseEvent) => { const r = b.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); gsap.to(b, { x: dx * 0.35, y: dy * 0.35, rotation: dx * 0.04, duration: 0.6, ease: 'power3.out' }); };
          const lv = () => gsap.to(b, { x: 0, y: 0, rotation: 0, duration: 1.2, ease: 'elastic.out(1,.3)' });
          b.addEventListener('mousemove', mv); b.addEventListener('mouseleave', lv);
        });
      }
      // Slat scenes: lines grow in as they scroll into view
      const scenes: Array<[string, () => Promise<CanvasImageSource & { width?: number; height?: number }>, Parameters<typeof slat>[1] extends infer T ? Partial<T> : never, [number, number], string, string]> = [
        ['.slat-band canvas', () => loadImg('https://images.pexels.com/photos/10994594/pexels-photo-10994594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'), { cols: 150, rows: 60, fill: [0.5, 0.004, 0.12], gamma: 0.8, bp: 20, wp: 235 }, [0, 0], 'top 90%', 'top 20%'],
        ['.slat-mark canvas', async () => { await document.fonts.load('700 100px "Playfair Display"'); return wordmarkTexture('VRG', 240); }, { cols: 240, rows: 60, fill: [0.94, 0.89, 0.83], invert: true, bp: 0, wp: 255 }, [0, 0], 'top 95%', 'top 40%'],
      ];
      scenes.forEach(async ([sel, src, opts, , start, end]) => {
        const canvas = document.querySelector<HTMLCanvasElement>(sel); if (!canvas) return;
        try {
          const s = slat(canvas, { src: await src(), cols: 100, rows: 100, fill: [0, 0, 0], ...opts } as Parameters<typeof slat>[1]);
          if (!alive) { s.destroy(); return; }
          cleanups.push(s.destroy);
          if (reduce) { s.set(1); return; }
          const o = { p: 0 }; s.set(0);
          gsap.to(o, { p: 1, ease: 'power2.out', onUpdate: () => s.set(o.p), scrollTrigger: { trigger: canvas, start, end, scrub: 0.6 } });
        } catch { canvas.style.display = 'none'; }
      });
    });
    cleanups.push(() => ctx.revert());
    ScrollTrigger.refresh();
  });

  return () => { alive = false; cleanups.forEach((f) => f()); };
}
