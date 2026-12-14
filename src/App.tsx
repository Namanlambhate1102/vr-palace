import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Check,
  ChevronDown,
  Flower2,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react';

const images = {
  hero: 'https://images.pexels.com/photos/33485961/pexels-photo-33485961.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  mandap: 'https://images.pexels.com/photos/34079355/pexels-photo-34079355.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  garden: 'https://images.pexels.com/photos/10994594/pexels-photo-10994594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  room: 'https://images.pexels.com/photos/14547139/pexels-photo-14547139.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  tables: 'https://images.pexels.com/photos/16120244/pexels-photo-16120244.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  florals: 'https://images.pexels.com/photos/3038119/pexels-photo-3038119.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Venues', href: '#venues' },
  { label: 'Hotel & Stays', href: '#stays' },
  { label: 'Events', href: '#events' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

// Set these to receive enquiries. WhatsApp number in international format, digits only (e.g. 919876543210).
const CONTACT = { whatsapp: '', email: '' };

const lightboxItems = [
  { src: images.mandap, label: 'Ceremonies' },
  { src: images.hero, label: 'Gatherings' },
  { src: images.room, label: 'Stays' },
  { src: images.florals, label: 'Details' },
];
const heroSlides = [images.hero, images.mandap, images.garden];
const marqueeItems = ['Weddings', 'Receptions', 'Sangeet', 'Haldi', 'Mehndi', 'Engagements', 'Birthdays', 'Family functions', 'Stays'];

import { initMotion, lockScroll } from './motion';

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <a className={`brand-mark ${light ? 'brand-mark--light' : ''}`} href="#home" aria-label="Vitthal Rukmani Garden home">
      <span className="brand-emblem" aria-hidden="true">
        <span className="brand-arch" />
        <Flower2 size={25} strokeWidth={1.35} />
      </span>
      <span className="brand-copy">
        <span className="brand-name">Vitthal Rukmani</span>
        <span className="brand-subname"><i /> Garden <i /></span>
      </span>
    </a>
  );
}

function SectionEyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>
      <span /> {children}
    </p>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [slide, setSlide] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 40);
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setSlide((i) => (i + 1) % heroSlides.length), 5500);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll('.about-visuals, .about-copy, .section-heading, .venue-card, .stays-image, .stays-copy, .events-copy, .events-detail, .gallery-item, .gallery-art-card, .contact-intro, .enquiry-card, .service-rail a');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el, i) => { el.classList.add('reveal'); (el as HTMLElement).style.setProperty('--d', `${(i % 4) * 90}ms`); io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || lightbox !== null ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); setLightbox(null); }
      if (lightbox !== null && e.key === 'ArrowRight') setLightbox((lightbox + 1) % lightboxItems.length);
      if (lightbox !== null && e.key === 'ArrowLeft') setLightbox((lightbox - 1 + lightboxItems.length) % lightboxItems.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, lightbox]);

  useEffect(() => initMotion(), []);
  useEffect(() => { lockScroll(menuOpen || lightbox !== null); }, [menuOpen, lightbox]);

  const stepLightbox = (d: number) => setLightbox((i) => (i === null ? null : (i + d + lightboxItems.length) % lightboxItems.length));

  useEffect(() => {
    const observedSections = navigation
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => Boolean(section));
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
        if (visibleSection) setActiveSection(visibleSection.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] },
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
    return () => sectionObserver.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const v = (k: string) => String(data.get(k) || '').trim();
    if (!v('eventType')) { setFormError('Please choose an event type.'); return; }
    setFormError('');
    const text = `Hello Vitthal Rukmani Garden,\nName: ${v('name')}\nPhone: ${v('phone')}\nEmail: ${v('email')}\nEvent: ${v('eventType')}\nDate: ${v('date') || 'Not decided'}\nGuests: ${v('guests') || 'Not decided'}\nDetails: ${v('message')}`;
    if (CONTACT.whatsapp) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else if (CONTACT.email) window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Enquiry: ' + v('eventType'))}&body=${encodeURIComponent(text)}`;
    setSubmitted(true);
  };

  return (
    <div className="site-shell">
      <div className="scroll-progress" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />
      <header className={`site-header ${scrolled ? 'site-header--solid' : ''}`}>
        <div className="header-inner">
          <BrandMark />
          <nav id="main-nav" className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`} aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu} className={item.href === `#${activeSection}` ? 'is-active' : ''}>
                {item.label}
              </a>
            ))}
            <a className="nav-cta" href="#contact" onClick={closeMenu}>Enquire now <ArrowUpRight size={15} /></a>
          </nav>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-nav" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-content page-width">
            <div className="hero-copy">
              <div className="hero-art-label"><span>01</span><i /> The art of the gathering</div>
              <SectionEyebrow>Indore, Madhya Pradesh</SectionEyebrow>
              <h1>A grand destination for <em>life's special</em> celebrations.</h1>
              <p className="hero-description">Elegant venues, comfortable stays and memorable events — all at one destination.</p>
              <div className="hero-actions">
                <a className="button button--burgundy" href="#contact">Plan your event <ArrowUpRight size={16} /></a>
                <a className="text-link" href="#venues">Explore our venue <ArrowRight size={16} /></a>
              </div>
              <div className="hero-note"><span className="note-line" /> Celebrate. Stay. Cherish.</div>
              <div className="hero-art-signature"><span>VRG</span><i /> A place to gather, beautifully.</div>
            </div>
            <div className="hero-image-wrap">
              <div className="hero-image-frame" aria-hidden="true" />
              {heroSlides.map((src, i) => <img key={src} src={src} alt={i === 0 ? 'Elegant outdoor wedding venue at sunset' : ''} className={`hero-image ${i === slide ? 'is-on' : ''}`} loading={i === 0 ? 'eager' : 'lazy'} />)}
              <div className="hero-dots">{heroSlides.map((_, i) => <button key={i} type="button" aria-label={`Show image ${i + 1}`} className={i === slide ? 'is-on' : ''} onClick={() => setSlide(i)} />)}</div>
              <div className="hero-image-shade" />
              <div className="hero-float-card">
                <span className="float-label">One destination</span>
                <strong>For every beautiful beginning.</strong>
                <span className="float-mark"><Sparkles size={14} /> Since the first welcome</span>
              </div>
              <div className="hero-vertical-label">Weddings · Banquets · Events · Stays</div>
            </div>
          </div>
          <div className="hero-bottom page-width">
            <span>Scroll to discover</span>
            <span className="scroll-arrow"><ChevronDown size={17} /></span>
            <span className="hero-bottom-line" />
            <span className="hero-location"><MapPin size={14} /> Indore, India</span>
          </div>
        </section>

        <section className="service-rail" aria-label="Our offerings">
          <div className="service-rail-inner page-width">
            <a href="#stays"><BedDouble size={21} strokeWidth={1.4} /><span>Hotel & Stays</span><ArrowUpRight size={14} /></a>
            <a href="#venues"><span className="rail-icon rail-icon--arch" aria-hidden="true">⌂</span><span>Banquet Halls</span><ArrowUpRight size={14} /></a>
            <a href="#events"><Flower2 size={21} strokeWidth={1.4} /><span>Weddings & Functions</span><ArrowUpRight size={14} /></a>
            <a href="#events"><Sparkles size={21} strokeWidth={1.4} /><span>Events & Celebrations</span><ArrowUpRight size={14} /></a>
          </div>
        </section>

        <div className="marquee" aria-hidden="true"><div className="marquee-track">{[...marqueeItems, ...marqueeItems].map((m, i) => <span key={i}>{m}<Flower2 size={16} strokeWidth={1.2} /></span>)}</div></div>

        <section id="about" className="about-section section-padding page-width">
          <div className="about-visuals">
            <div className="about-image about-image--large"><img src={images.mandap} alt="Floral wedding mandap with chandeliers" /></div>
            <div className="about-image about-image--small"><img src={images.tables} alt="Elegant wedding reception table setting" /></div>
            <div className="about-seal"><span>Warmly<br />welcoming</span><Flower2 size={25} strokeWidth={1.15} /></div>
          </div>
          <div className="about-copy">
            <div className="section-number">02 <span>/</span> Our story</div>
            <SectionEyebrow>Our story</SectionEyebrow>
            <h2>Where meaningful moments find their <em>place.</em></h2>
            <p className="lead-copy">Vitthal Rukmani Garden is a premium destination for weddings, events and comfortable stays — a welcoming setting where families can host meaningful celebrations and guests can enjoy a comfortable stay.</p>
            <div className="rule" />
            <div className="about-values">
              <div><strong>01</strong><span>Elegant<br />hospitality</span></div>
              <div><strong>02</strong><span>Memorable<br />celebrations</span></div>
              <div><strong>03</strong><span>Warm, dependable<br />service</span></div>
            </div>
            <a className="text-link text-link--burgundy" href="#contact">Discover our approach <ArrowRight size={16} /></a>
          </div>
        </section>

        <div className="slat-band" aria-hidden="true"><canvas /><span>Gather beautifully</span></div>

        <section id="venues" className="venues-section section-padding">
          <div className="page-width">
            <div className="section-heading section-heading--light">
              <div><div className="section-number section-number--light">03 <span>/</span> Designed for gathering</div><SectionEyebrow light>Designed for gathering</SectionEyebrow><h2>Spaces with a sense of <em>occasion.</em></h2></div>
              <p>From the first guest to the final farewell, every gathering deserves a beautiful setting and thoughtful attention.</p>
            </div>
            <div className="venue-grid">
              <article className="venue-card venue-card--wide">
                <div className="venue-card-image"><img src={images.garden} alt="Outdoor celebration space with hanging lights" /><span className="venue-number">01</span></div>
                <div className="venue-card-copy"><h3>Weddings & functions</h3><p>For ceremonies, receptions and family functions that become part of your story.</p><a href="#contact" aria-label="Enquire about weddings and functions"><ArrowUpRight size={18} /></a></div>
              </article>
              <article className="venue-card">
                <div className="venue-card-image"><img src={images.florals} alt="Outdoor dining setting with warm bistro lights" /><span className="venue-number">02</span></div>
                <div className="venue-card-copy"><h3>Banquet halls</h3><p>Versatile venue options for gatherings and celebrations.</p><a href="#contact" aria-label="Enquire about banquet halls"><ArrowUpRight size={18} /></a></div>
              </article>
              <article className="venue-card venue-card--offset">
                <div className="venue-card-image"><img src={images.tables} alt="Floral centerpiece and candlelit reception table" /><span className="venue-number">03</span></div>
                <div className="venue-card-copy"><h3>Events & celebrations</h3><p>Make birthdays, social functions and special occasions feel entirely your own.</p><a href="#contact" aria-label="Enquire about events and celebrations"><ArrowUpRight size={18} /></a></div>
              </article>
            </div>
          </div>
        </section>

        <section id="stays" className="stays-section section-padding page-width">
          <div className="stays-image"><img src={images.room} alt="Warm, elegant hotel room interior" /><span className="image-caption">A considered stay<br /><em>for every guest.</em></span></div>
          <div className="stays-copy">
            <div className="section-number">04 <span>/</span> A little more time</div>
            <SectionEyebrow>A little more time</SectionEyebrow>
            <h2>Stay close to the moments that <em>matter.</em></h2>
            <p>Comfortable accommodation for guests who want to celebrate without hurry. Settle in, feel at home and be part of the occasion from beginning to end.</p>
            <div className="stay-list"><div><Check size={16} /><span>Hotel & premium stays</span></div><div><Check size={16} /><span>A calm base for celebrations</span></div><div><Check size={16} /><span>Warm, dependable hospitality</span></div></div>
            <a className="button button--outline" href="#contact">Ask about a stay <ArrowUpRight size={16} /></a>
          </div>
        </section>

        <section id="events" className="events-section">
          <div className="events-inner page-width">
            <div className="events-copy"><SectionEyebrow light>For every kind of joy</SectionEyebrow><h2>Bring your next chapter <em>to life.</em></h2><p>Whether you are planning a wedding, a reception, a birthday or a family function, our destination is ready to become part of the memory.</p><a className="button button--ivory" href="#contact">Start a conversation <ArrowUpRight size={16} /></a></div>
            <div className="events-detail"><div className="events-quote">“The best celebrations are the ones that feel <em>like home.</em>”</div><div className="events-detail-line" /><span>Vitthal Rukmani Garden<br />Indore, Madhya Pradesh</span></div>
          </div>
        </section>

        <section id="gallery" className="gallery-section section-padding page-width">
          <div className="section-heading"><div><div className="section-number">05 <span>/</span> Moments in the making</div><SectionEyebrow>Moments in the making</SectionEyebrow><h2>A glimpse of the <em>atmosphere.</em></h2></div><a className="text-link text-link--burgundy" href="#contact">Plan your visit <ArrowRight size={16} /></a></div>
          <div className="gallery-grid">
            <div className="gallery-art-card"><span>Gather<br />beautifully</span><Flower2 size={35} strokeWidth={1} /><i>VRG</i></div>
            <div className="gallery-item gallery-item--tall" role="button" tabIndex={0} aria-label="Open image" onClick={() => setLightbox(0)} onKeyDown={(e) => e.key === 'Enter' && setLightbox(0)}><img src={images.mandap} alt="Decorated wedding mandap" /><span>01 / Ceremonies</span></div>
            <div className="gallery-item gallery-item--wide" role="button" tabIndex={0} aria-label="Open image" onClick={() => setLightbox(1)} onKeyDown={(e) => e.key === 'Enter' && setLightbox(1)}><img src={images.hero} alt="Outdoor wedding venue at sunset" /><span>02 / Gatherings</span></div>
            <div className="gallery-item" role="button" tabIndex={0} aria-label="Open image" onClick={() => setLightbox(2)} onKeyDown={(e) => e.key === 'Enter' && setLightbox(2)}><img src={images.room} alt="Comfortable guest room" /><span>03 / Stays</span></div>
            <div className="gallery-item" role="button" tabIndex={0} aria-label="Open image" onClick={() => setLightbox(3)} onKeyDown={(e) => e.key === 'Enter' && setLightbox(3)}><img src={images.florals} alt="Celebration tables under warm lights" /><span>04 / Details</span></div>
          </div>
          <p className="gallery-note">Tap any image to view it larger.</p>
        </section>

        <section id="contact" className="contact-section section-padding">
          <div className="contact-inner page-width">
            <div className="contact-intro"><SectionEyebrow>Begin here</SectionEyebrow><h2>Let's make room for something <em>beautiful.</em></h2><p>Tell us a little about what you are planning and our team will get back to you with the next steps.</p><div className="contact-details"><div><MapPin size={18} /><span>Indore, Madhya Pradesh<br /><small>India</small></span></div><div><Instagram size={18} /><span>@vitthal_rukmani_garden<br /><small>Follow along</small></span></div></div></div>
            <div className="enquiry-card">
              {submitted ? <div className="success-message"><span className="success-icon"><Check size={20} /></span><h3>Thank you for reaching out.</h3><p>Your enquiry is noted. The team will be in touch to help shape your celebration.</p><button type="button" className="text-link text-link--burgundy" onClick={() => setSubmitted(false)}>Send another enquiry <ArrowRight size={16} /></button></div> : <form onSubmit={handleSubmit}><div className="form-heading"><span>01</span><h3>Enquire now</h3></div><div className="form-row"><label>Name<input type="text" name="name" placeholder="Your full name" autoComplete="name" required /></label><label>Phone<input type="tel" name="phone" placeholder="+91 98765 43210" autoComplete="tel" inputMode="tel" required /></label></div><div className="form-row"><label>Email<input type="email" name="email" placeholder="you@example.com" required /></label><label>Event type<select name="eventType" defaultValue=""><option value="" disabled>Select an option</option><option>Wedding or reception</option><option>Family function</option><option>Birthday or social event</option><option>Hotel & stay</option><option>Other enquiry</option></select></label></div><div className="form-row"><label>Event date<input type="date" name="date" min={new Date().toISOString().split('T')[0]} /></label><label>Guests (approx.)<input type="number" name="guests" min="1" inputMode="numeric" placeholder="e.g. 250" /></label></div>
<label>Tell us about your plans<textarea name="message" placeholder="Share a date, occasion or anything you already know..." rows={4} required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<button className="button button--burgundy button--full" type="submit">Send enquiry <ArrowUpRight size={16} /></button><p className="form-footnote">We only use your details to respond to this enquiry.</p></form>}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="slat-mark" aria-hidden="true"><canvas /></div>
        <div className="footer-inner page-width"><BrandMark light /><p>Celebrate. Stay. Cherish.</p><div className="footer-right"><span>Weddings · Banquets · Events · Stays</span><a href="#home" aria-label="Back to top"><ArrowUpRight size={16} /></a></div></div>
        <div className="footer-bottom page-width"><span>© {new Date().getFullYear()} Vitthal Rukmani Garden</span><span>Indore, Madhya Pradesh</span></div>
      </footer>
      {lightbox !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={() => setLightbox(null)}
          onTouchStart={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX); }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - Number((e.currentTarget as HTMLElement).dataset.x || 0); if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1); }}>
          <button className="lightbox-close" type="button" aria-label="Close" onClick={() => setLightbox(null)}><X size={24} /></button>
          <button className="lightbox-nav lightbox-nav--prev" type="button" aria-label="Previous" onClick={(e) => { e.stopPropagation(); stepLightbox(-1); }}><ChevronLeft size={26} /></button>
          <figure onClick={(e) => e.stopPropagation()}><img src={lightboxItems[lightbox].src} alt={lightboxItems[lightbox].label} /><figcaption>{String(lightbox + 1).padStart(2, '0')} / {lightboxItems[lightbox].label}</figcaption></figure>
          <button className="lightbox-nav lightbox-nav--next" type="button" aria-label="Next" onClick={(e) => { e.stopPropagation(); stepLightbox(1); }}><ChevronRight size={26} /></button>
        </div>
      )}
      <a className="mobile-cta" href="#contact"><MessageCircle size={17} /> Enquire now</a>
    </div>
  );
}

export default App;
