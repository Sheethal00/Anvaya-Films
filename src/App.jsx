/**
 * ANVAYA FILMS — Wedding Photography Studio Site
 * ---------------------------------------------------
 * HOW TO CUSTOMIZE THIS FILE
 * 1. Studio name / tagline  -> search "STUDIO NAME" and "TAGLINE" below
 * 2. Portfolio images       -> replace the gradient <div> placeholders inside
 *                              the `portfolioItems` frames with real <img src="..." />
 *                              tags. Each frame is clearly marked "PLACEHOLDER".
 * 3. About text / portrait  -> search "ABOUT TEXT" and "ABOUT PORTRAIT"
 * 4. Pricing                -> edit the `packages` array (prices, inclusions)
 * 5. Contact details        -> search "CONTACT INFO"
 * All copy in this file is placeholder — swap freely.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  Heart,
  Mail,
  Phone,
  Instagram,
  MapPin,
  Check,
  Menu,
  X,
  FileText,
} from "lucide-react";
import { COLORS, fontStyles, injectThemeFonts } from "./theme.js";
import QuotationBuilder from "./QuotationBuilder.jsx";

const NAV_LINKS = [
  { id: "portfolio", label: "Portfolio" },
  { id: "about", label: "About" },
  { id: "pricing", label: "Packages" },
  { id: "contact", label: "Contact" },
];

const CATEGORIES = ["All", "Ceremony", "Portraits", "Details", "Reception"];

// Placeholder portfolio frames — swap gradients for <img> tags when real photos are ready
const portfolioItems = [
  { id: 1, category: "Ceremony", grad: [COLORS.blush, COLORS.champagne], num: "001" },
  { id: 2, category: "Portraits", grad: [COLORS.sage, COLORS.ivory], num: "002" },
  { id: 3, category: "Details", grad: [COLORS.champagne, COLORS.rose], num: "003" },
  { id: 4, category: "Reception", grad: [COLORS.rose, COLORS.blush], num: "004" },
  { id: 5, category: "Portraits", grad: [COLORS.blush, COLORS.sage], num: "005" },
  { id: 6, category: "Ceremony", grad: [COLORS.champagne, COLORS.ivory], num: "006" },
  { id: 7, category: "Details", grad: [COLORS.sage, COLORS.rose], num: "007" },
  { id: 8, category: "Reception", grad: [COLORS.ivory, COLORS.champagne], num: "008" },
  { id: 9, category: "Portraits", grad: [COLORS.rose, COLORS.sage], num: "009" },
  { id: 10, category: "Ceremony", grad: [COLORS.blush, COLORS.rose], num: "010" },
  { id: 11, category: "Details", grad: [COLORS.champagne, COLORS.blush], num: "011" },
  { id: 12, category: "Reception", grad: [COLORS.sage, COLORS.champagne], num: "012" },
];

const packages = [
  {
    name: "Elopement",
    price: "$1,200",
    tag: null,
    hours: "2 hours coverage",
    features: [
      "1 photographer",
      "2 hours of coverage",
      "50+ edited images",
      "Private online gallery",
      "Print release included",
    ],
  },
  {
    name: "Classic",
    price: "$2,800",
    tag: "Most Loved",
    hours: "6 hours coverage",
    features: [
      "1 photographer",
      "6 hours of coverage",
      "Engagement session",
      "300+ edited images",
      "Private online gallery",
      "Print release included",
    ],
  },
  {
    name: "Premier",
    price: "$4,500",
    tag: null,
    hours: "10 hours coverage",
    features: [
      "2 photographers",
      "10 hours of coverage",
      "Engagement session",
      "500+ edited images",
      "Heirloom album included",
      "Private online gallery",
    ],
  },
];

function SprocketRow() {
  return (
    <div className="flex items-center justify-center gap-3 py-2" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-[#3A3532]/15 shrink-0"
        />
      ))}
    </div>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const listener = (e) => setReduced(e.matches);
    mq.addEventListener?.("change", listener);
    return () => mq.removeEventListener?.("change", listener);
  }, []);
  return reduced;
}

function MarketingSite({ onOpenQuotation }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [form, setForm] = useState({ name: "", email: "", date: "", message: "" });
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const reducedMotion = useReducedMotion();

  // Inject Google Fonts once
  useEffect(() => {
    injectThemeFonts();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  const filteredItems =
    activeFilter === "All"
      ? portfolioItems
      : portfolioItems.filter((p) => p.category === activeFilter);

  const handleSubmit = () => {
    if (!form.name.trim() || !form.email.trim()) {
      setFormError("Please share your name and email so we can write back.");
      return;
    }
    setFormError("");
    setSubmitted(true);
    setForm({ name: "", email: "", date: "", message: "" });
  };

  const { serif, script, sans } = fontStyles;

  return (
    <div style={{ ...sans, backgroundColor: COLORS.ivory, color: COLORS.ink }} className="min-h-screen w-full">
      {/* ---------- NAV ---------- */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "backdrop-blur-md shadow-sm" : ""
        }`}
        style={{ backgroundColor: scrolled ? `${COLORS.ivory}E6` : "transparent" }}
      >
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <button
            onClick={() => scrollTo("hero")}
            className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876] rounded"
          >
            <Camera size={18} style={{ color: COLORS.champagne }} />
            <span style={{ ...script, color: COLORS.ink }} className="text-2xl leading-none">
              Anvaya Films
            </span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-sm tracking-wide uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876] rounded px-1"
                style={{ color: COLORS.ink, letterSpacing: "0.08em" }}
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo("contact")}
              className="px-5 py-2 rounded-full text-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876]"
              style={{ backgroundColor: COLORS.ink, color: COLORS.ivory }}
            >
              Book a Date
            </button>
            <button
              onClick={onOpenQuotation}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm border transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876]"
              style={{ borderColor: COLORS.ink, color: COLORS.ink }}
            >
              <FileText size={14} />
              Get a Quote
            </button>
          </div>

          <button
            className="md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876] rounded p-1"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="md:hidden px-6 pb-6 flex flex-col gap-4" style={{ backgroundColor: COLORS.ivory }}>
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-left text-sm uppercase tracking-wide py-1"
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo("contact")}
              className="px-5 py-2 rounded-full text-sm w-fit"
              style={{ backgroundColor: COLORS.ink, color: COLORS.ivory }}
            >
              Book a Date
            </button>
            <button
              onClick={onOpenQuotation}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm border w-fit"
              style={{ borderColor: COLORS.ink, color: COLORS.ink }}
            >
              <FileText size={14} />
              Get a Quote
            </button>
          </div>
        )}
      </header>

      {/* ---------- HERO ---------- */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden px-6"
        style={{
          background: `linear-gradient(135deg, ${COLORS.blush} 0%, ${COLORS.ivory} 45%, ${COLORS.champagne}55 100%)`,
        }}
      >
        {/* ambient floating petals — respects reduced motion */}
        {!reducedMotion &&
          Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="absolute rounded-full opacity-40 animate-pulse"
              style={{
                width: `${6 + (i % 4) * 4}px`,
                height: `${6 + (i % 4) * 4}px`,
                backgroundColor: i % 2 ? COLORS.rose : COLORS.champagne,
                top: `${(i * 37) % 90}%`,
                left: `${(i * 53) % 95}%`,
                animationDuration: `${4 + (i % 5)}s`,
              }}
              aria-hidden="true"
            />
          ))}

        <div className="relative z-10 text-center max-w-3xl">
          <p style={{ ...script, color: COLORS.rose }} className="text-3xl mb-2">
            {/* TAGLINE */}
            capturing your once-in-a-forever day
          </p>
          <h1
            style={{ ...serif, color: COLORS.ink }}
            className="text-5xl sm:text-6xl md:text-7xl italic font-medium leading-[1.05] mb-6"
          >
            {/* STUDIO NAME / HEADLINE */}
            Love, Held in Light
          </h1>
          <p className="text-base sm:text-lg max-w-xl mx-auto mb-10 opacity-80">
            Editorial, film-inspired wedding photography for couples who want their
            day remembered exactly as it felt — unposed, warm, and true.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => scrollTo("portfolio")}
              className="px-7 py-3 rounded-full text-sm tracking-wide uppercase transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876]"
              style={{ backgroundColor: COLORS.ink, color: COLORS.ivory, letterSpacing: "0.08em" }}
            >
              View Our Work
            </button>
            <button
              onClick={() => scrollTo("contact")}
              className="px-7 py-3 rounded-full text-sm tracking-wide uppercase border transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876]"
              style={{ borderColor: COLORS.ink, color: COLORS.ink, letterSpacing: "0.08em" }}
            >
              Book a Date
            </button>
          </div>
        </div>
      </section>

      {/* ---------- PORTFOLIO (signature: contact-sheet / film-strip) ---------- */}
      <section id="portfolio" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-4">
          <p style={{ ...script, color: COLORS.rose }} className="text-2xl mb-1">
            selected frames
          </p>
          <h2 style={{ ...serif, color: COLORS.ink }} className="text-4xl md:text-5xl italic font-medium">
            The Contact Sheet
          </h2>
          <p className="mt-3 max-w-lg mx-auto opacity-70 text-sm">
            Every wedding is a roll of film we get to develop together. Here are a
            few frames we'd pull for the highlight reel.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 my-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className="px-4 py-1.5 rounded-full text-xs uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876]"
              style={{
                letterSpacing: "0.06em",
                backgroundColor: activeFilter === cat ? COLORS.ink : "transparent",
                color: activeFilter === cat ? COLORS.ivory : COLORS.ink,
                border: `1px solid ${activeFilter === cat ? COLORS.ink : COLORS.ink + "40"}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <SprocketRow />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-y border-[#3A3532]/10 py-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-[4/5] overflow-hidden rounded-sm cursor-default"
            >
              {/* PLACEHOLDER — replace this div's background with <img src="your-photo.jpg" className="w-full h-full object-cover" /> */}
              <div
                className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"
                style={{ background: `linear-gradient(160deg, ${item.grad[0]}, ${item.grad[1]})` }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300" />
              <span
                className="absolute top-2 left-2 text-[10px] tracking-widest px-1.5 py-0.5 rounded"
                style={{ fontFamily: "monospace", backgroundColor: `${COLORS.ivory}CC`, color: COLORS.ink }}
              >
                NO.{item.num}
              </span>
              <span
                className="absolute bottom-2 right-2 text-[10px] uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded-full"
                style={{ backgroundColor: `${COLORS.ivory}E6`, color: COLORS.ink }}
              >
                {item.category}
              </span>
            </div>
          ))}
        </div>
        <SprocketRow />
      </section>

      {/* ---------- ABOUT ---------- */}
      <section id="about" className="py-24 px-6" style={{ backgroundColor: `${COLORS.blush}30` }}>
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[3/4] rounded-sm overflow-hidden">
            {/* ABOUT PORTRAIT — replace with <img src="photographer.jpg" className="w-full h-full object-cover" /> */}
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(150deg, ${COLORS.sage}, ${COLORS.champagne})` }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera size={48} style={{ color: COLORS.ivory }} className="opacity-70" />
            </div>
          </div>

          <div>
            <p style={{ ...script, color: COLORS.rose }} className="text-2xl mb-1">
              hello, we're so glad you're here
            </p>
            <h2 style={{ ...serif, color: COLORS.ink }} className="text-4xl italic font-medium mb-6">
              Behind the Lens
            </h2>
            {/* ABOUT TEXT */}
            <p className="opacity-80 leading-relaxed mb-4 text-sm">
              Anvaya Films began with a simple belief: the best wedding photos
              happen when no one's posing for them. We spend your day close but
              unobtrusive, chasing light and quiet, unscripted moments — the
              squeeze of a hand, a joke shared mid-vow, the last dance no one
              wanted to end.
            </p>
            <p className="opacity-80 leading-relaxed mb-8 text-sm">
              A decade in, weddings still make us cry a little. We'd love to be
              there for yours.
            </p>
            <div className="flex gap-10">
              <div>
                <p style={{ ...serif, color: COLORS.ink }} className="text-3xl italic">150+</p>
                <p className="text-xs uppercase tracking-wide opacity-60 mt-1">Weddings shot</p>
              </div>
              <div>
                <p style={{ ...serif, color: COLORS.ink }} className="text-3xl italic">10</p>
                <p className="text-xs uppercase tracking-wide opacity-60 mt-1">Years shooting</p>
              </div>
              <div>
                <p style={{ ...serif, color: COLORS.ink }} className="text-3xl italic">2</p>
                <p className="text-xs uppercase tracking-wide opacity-60 mt-1">Photographers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- PRICING ---------- */}
      <section id="pricing" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p style={{ ...script, color: COLORS.rose }} className="text-2xl mb-1">
            the details
          </p>
          <h2 style={{ ...serif, color: COLORS.ink }} className="text-4xl md:text-5xl italic font-medium">
            Packages
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {packages.map((pkg, i) => (
            <div
              key={pkg.name}
              className="relative flex flex-col rounded-sm p-8 transition-transform hover:-translate-y-1"
              style={{
                backgroundColor: COLORS.ivory,
                border: `1px solid ${pkg.tag ? COLORS.champagne : COLORS.ink + "20"}`,
                borderWidth: pkg.tag ? "2px" : "1px",
                boxShadow: pkg.tag ? `0 12px 30px -12px ${COLORS.champagne}66` : "none",
              }}
            >
              {pkg.tag && (
                <span
                  className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest px-3 py-1 rounded-full"
                  style={{ backgroundColor: COLORS.champagne, color: COLORS.ivory }}
                >
                  {pkg.tag}
                </span>
              )}
              <span className="text-[10px] tracking-widest opacity-40 mb-2" style={{ fontFamily: "monospace" }}>
                PACKAGE {String(i + 1).padStart(2, "0")}
              </span>
              <h3 style={{ ...serif, color: COLORS.ink }} className="text-2xl italic font-medium mb-1">
                {pkg.name}
              </h3>
              <p className="text-xs opacity-60 mb-4">{pkg.hours}</p>
              <p style={{ ...serif, color: COLORS.ink }} className="text-4xl italic mb-6">
                {pkg.price}
              </p>
              <ul className="flex flex-col gap-3 mb-8 flex-1">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm opacity-80">
                    <Check size={16} style={{ color: COLORS.sage, marginTop: "2px", flexShrink: 0 }} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => scrollTo("contact")}
                className="w-full py-3 rounded-full text-sm uppercase tracking-wide transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876]"
                style={{
                  backgroundColor: pkg.tag ? COLORS.ink : "transparent",
                  color: pkg.tag ? COLORS.ivory : COLORS.ink,
                  border: `1px solid ${COLORS.ink}`,
                  letterSpacing: "0.06em",
                }}
              >
                Inquire
              </button>
            </div>
          ))}
        </div>
        <p className="text-center text-xs opacity-50 mt-8">
          * Pricing shown is placeholder — update with your own rates.
        </p>
      </section>

      {/* ---------- CONTACT ---------- */}
      <section id="contact" className="py-24 px-6" style={{ backgroundColor: COLORS.ink, color: COLORS.ivory }}>
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14">
          <div>
            <p style={{ ...script, color: COLORS.rose }} className="text-2xl mb-1">
              we'd love to hear from you
            </p>
            <h2 style={{ ...serif }} className="text-4xl italic font-medium mb-6">
              Let's Tell Your Story
            </h2>
            <p className="opacity-70 text-sm mb-10 leading-relaxed">
              Tell us a little about your day — the date, the place, the people —
              and we'll write back within 48 hours with availability and next
              steps.
            </p>

            {/* CONTACT INFO */}
            <div className="flex flex-col gap-4 text-sm">
              <div className="flex items-center gap-3 opacity-80">
                <Mail size={16} style={{ color: COLORS.champagne }} />
                Anvayafilms@gmail.com
              </div>
              <div className="flex items-center gap-3 opacity-80">
                <Phone size={16} style={{ color: COLORS.champagne }} />
                +91 7406585997
              </div>
              <div className="flex items-center gap-3 opacity-80">
                <MapPin size={16} style={{ color: COLORS.champagne }} />
                VijayNagar, Bangalore, Karnataka - 560072
              </div>
              <div className="flex items-center gap-3 opacity-80">
                <Instagram size={16} style={{ color: COLORS.champagne }} />
                @anvayafilms
              </div>
            </div>
          </div>

          <div>
            {submitted ? (
              <div
                className="rounded-sm p-8 text-center"
                style={{ backgroundColor: `${COLORS.ivory}10`, border: `1px solid ${COLORS.champagne}66` }}
              >
                <Heart size={28} style={{ color: COLORS.rose }} className="mx-auto mb-4" />
                <p style={{ ...serif }} className="text-2xl italic mb-2">
                  Thank you!
                </p>
                <p className="opacity-70 text-sm">
                  We've received your note and will write back within 48 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 text-xs uppercase tracking-wide underline opacity-70 hover:opacity-100"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="name" className="text-xs uppercase tracking-wide opacity-60 block mb-1.5">
                    Your name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876]"
                    style={{ backgroundColor: `${COLORS.ivory}10`, border: `1px solid ${COLORS.ivory}30`, color: COLORS.ivory }}
                    placeholder="Jamie Rivera"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-xs uppercase tracking-wide opacity-60 block mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876]"
                    style={{ backgroundColor: `${COLORS.ivory}10`, border: `1px solid ${COLORS.ivory}30`, color: COLORS.ivory }}
                    placeholder="jamie@email.com"
                  />
                </div>
                <div>
                  <label htmlFor="date" className="text-xs uppercase tracking-wide opacity-60 block mb-1.5">
                    Wedding date (if known)
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876]"
                    style={{ backgroundColor: `${COLORS.ivory}10`, border: `1px solid ${COLORS.ivory}30`, color: COLORS.ivory }}
                  />
                </div>
                <div>
                  <label htmlFor="message" className="text-xs uppercase tracking-wide opacity-60 block mb-1.5">
                    Tell us about your day
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-sm text-sm resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A876]"
                    style={{ backgroundColor: `${COLORS.ivory}10`, border: `1px solid ${COLORS.ivory}30`, color: COLORS.ivory }}
                    placeholder="Venue, guest count, vibe — anything you'd like us to know."
                  />
                </div>
                {formError && (
                  <p className="text-sm" style={{ color: COLORS.rose }} role="alert">
                    {formError}
                  </p>
                )}
                <button
                  onClick={handleSubmit}
                  className="mt-2 px-7 py-3 rounded-full text-sm uppercase tracking-wide transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C9A876] w-fit"
                  style={{ backgroundColor: COLORS.champagne, color: COLORS.ink, letterSpacing: "0.06em" }}
                >
                  Send Inquiry
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="py-10 px-6 text-center" style={{ backgroundColor: COLORS.ivory }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <Camera size={16} style={{ color: COLORS.champagne }} />
          <span style={{ ...script, color: COLORS.ink }} className="text-xl">
            Anvaya Films
          </span>
        </div>
        <p className="text-xs opacity-50">
          © {new Date().getFullYear()} Anvaya Films. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

// ---------- Top-level app: routes between the marketing site and the ----------
// ---------- internal quotation builder tool. No router library needed --------
// ---------- for a two-view app — plain state is enough.                ------
export default function App() {
  const [view, setView] = useState("site"); // "site" | "quote"

  useEffect(() => {
    injectThemeFonts();
  }, []);

  if (view === "quote") {
    return <QuotationBuilder onBack={() => setView("site")} />;
  }
  return <MarketingSite onOpenQuotation={() => setView("quote")} />;
}
