/**
 * QUOTATION BUILDER — internal tool for Anvaya Films
 * ---------------------------------------------------
 * Lets you build a branded quotation (client info, one or more events with
 * their services, deliverables, payment details) and see a live preview
 * styled to match Anvaya Films' quotation format. Use the Print button to
 * export as PDF via the browser's print dialog ("Save as PDF").
 *
 * CUSTOMIZE:
 * - `DEFAULT_SERVICES` below sets the master service list + prices used to
 *   compute the total. Add, remove, or reprice services directly in the UI
 *   ("Edit service prices" panel) — changes only persist for the current
 *   session (no backend yet; see CLAUDE.md "Suggested next steps").
 * - Payment details (UPI / account / IFSC) are set in `DEFAULT_PAYMENT`.
 */

import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Printer,
  Settings2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { COLORS, fontStyles } from "./theme.js";

const DEFAULT_SERVICES = [
  { id: "candid_photo", name: "Candid Photography", price: 15000 },
  { id: "semi_candid_photo", name: "Semi-Candid Photography", price: 10000 },
  { id: "traditional_photo", name: "Traditional Photography", price: 8000 },
  { id: "cinematic_video", name: "Cinematic Videography", price: 20000 },
  { id: "traditional_video", name: "Traditional Videography", price: 12000 },
  { id: "drone", name: "Drone Coverage", price: 8000 },
  { id: "reel", name: "Same-Day Reel / Teaser", price: 6000 },
  { id: "album", name: "Premium Album", price: 12000 },
];

const DEFAULT_PAYMENT = {
  upi: "Naveen.kj@ybl",
  account: "2013787558",
  ifsc: "KKBK0008066",
};

const DEFAULT_TERMS = `Timeline: All deliverables will be handed over within 45 days of the event.
Payment: 50% of the total package is due on the date of booking, the remaining 50% on the day of the event.
Cancellation: The advance amount is non-refundable if the client cancels the event or services.
Copyright: Anvaya Films retains copyright to all photos and videos captured; selected work may be used for portfolio and promotional purposes.`;

// Event → sub-event hierarchy. `id`s here are what event.eventType /
// event.subEventType store, and what DELIVERABLES_MAP keys off of.
const EVENT_TYPES = [
  {
    id: "engagement",
    label: "Engagement",
    subEvents: [
      { id: "ring_ceremony", label: "Ring Ceremony" },
      { id: "roka", label: "Roka" },
    ],
  },
  {
    id: "pre_wedding",
    label: "Pre-Wedding Shoot",
    subEvents: [
      { id: "outdoor", label: "Outdoor Shoot" },
      { id: "studio", label: "Studio Shoot" },
    ],
  },
  {
    id: "wedding_functions",
    label: "Wedding Functions",
    subEvents: [
      { id: "haldi", label: "Haldi" },
      { id: "mehendi", label: "Mehendi" },
      { id: "sangeet", label: "Sangeet" },
      { id: "wedding_ceremony", label: "Wedding Ceremony" },
    ],
  },
  {
    id: "reception",
    label: "Reception",
    subEvents: [{ id: "reception_evening", label: "Reception" }],
  },
];

// Default deliverable text per service, used as the base for every
// sub-event below. Pass overrides to `withDeliverables` to change or drop
// (set to undefined) a service's deliverable for a specific sub-event.
const BASE_SERVICE_DELIVERABLES = {
  candid_photo: ["Edited candid photos", "Online gallery"],
  semi_candid_photo: ["Edited semi-candid photos", "Online gallery"],
  traditional_photo: ["Traditional photo prints"],
  cinematic_video: ["Cinematic highlight video"],
  traditional_video: ["Full traditional video"],
  drone: ["Aerial photos & video"],
  reel: ["Same-day teaser reel"],
  album: ["Premium photo album"],
};

function withDeliverables(overrides = {}) {
  return { ...BASE_SERVICE_DELIVERABLES, ...overrides };
}

// event.eventType -> event.subEventType -> service.id -> deliverables[]
const DELIVERABLES_MAP = {
  engagement: {
    ring_ceremony: withDeliverables({
      album: ["Mini engagement album (20 pages)"],
    }),
    roka: withDeliverables({ album: undefined, drone: undefined }),
  },
  pre_wedding: {
    outdoor: withDeliverables({
      cinematic_video: ["Pre-wedding cinematic film (2–3 min)"],
      album: undefined,
    }),
    studio: withDeliverables({ drone: undefined, album: undefined }),
  },
  wedding_functions: {
    haldi: withDeliverables({ album: undefined, drone: undefined }),
    mehendi: withDeliverables({ album: undefined, drone: undefined }),
    sangeet: withDeliverables({ album: undefined }),
    wedding_ceremony: withDeliverables({
      album: ["Premium wedding album (12x36, 30 pages)"],
      cinematic_video: ["Wedding cinematic film (5–8 min)"],
    }),
  },
  reception: {
    reception_evening: withDeliverables({
      album: ["Reception album (12x36, 20 pages)"],
      cinematic_video: ["Reception highlight film (3–5 min)"],
    }),
  },
};

function eventTypeInfo(eventType) {
  return EVENT_TYPES.find((et) => et.id === eventType);
}

function subEventInfo(eventType, subEventType) {
  return eventTypeInfo(eventType)?.subEvents.find((se) => se.id === subEventType);
}

function eventLabel(evt) {
  const et = eventTypeInfo(evt.eventType);
  if (!et) return "—";
  const se = subEventInfo(evt.eventType, evt.subEventType);
  return se ? `${et.label} – ${se.label}` : et.label;
}

// Deliverables for one event: union (deduped, in service order) of the
// mapped deliverables for every service selected on that event.
function getEventDeliverables(evt) {
  const subMap = DELIVERABLES_MAP[evt.eventType]?.[evt.subEventType];
  if (!subMap) return [];
  const seen = new Set();
  const items = [];
  evt.serviceIds.forEach((sid) => {
    (subMap[sid] || []).forEach((d) => {
      if (!seen.has(d)) {
        seen.add(d);
        items.push(d);
      }
    });
  });
  return items;
}

let idCounter = 1;
const nextId = (prefix) => `${prefix}_${idCounter++}_${Date.now()}`;

function formatCurrency(n) {
  if (Number.isNaN(n)) return "0";
  return n.toLocaleString("en-IN");
}

// Terms are stored as one "Label: sentence" per line so they can be edited
// as plain text, but rendered as a labeled list instead of a single dense
// paragraph.
function parseTerms(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return { label: "", body: line };
      return { label: line.slice(0, idx).trim(), body: line.slice(idx + 1).trim() };
    });
}

function SectionLabel({ children }) {
  return (
    <p className="flex items-center gap-2 text-xs uppercase tracking-widest opacity-50 mb-2">
      <span className="inline-block w-3 h-[2px] shrink-0" style={{ backgroundColor: COLORS.champagne }} />
      {children}
    </p>
  );
}

export default function QuotationBuilder({ onBack }) {
  const { serif, script, sans, mono } = fontStyles;

  const [quoteNumber, setQuoteNumber] = useState(
    String(Math.floor(100 + Math.random() * 900))
  );
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [client, setClient] = useState({
    name: "",
    phone: "",
    address: "",
    location: "Bangalore",
  });

  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [showServiceEditor, setShowServiceEditor] = useState(false);

  const [events, setEvents] = useState([
    { id: nextId("evt"), eventType: "", subEventType: "", date: "", serviceIds: [] },
  ]);

  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [payment, setPayment] = useState(DEFAULT_PAYMENT);

  const [manualTotal, setManualTotal] = useState(null); // null = auto-computed

  const addEvent = () => {
    setEvents((evts) => [
      ...evts,
      { id: nextId("evt"), eventType: "", subEventType: "", date: "", serviceIds: [] },
    ]);
  };

  const removeEvent = (id) => {
    setEvents((evts) => (evts.length > 1 ? evts.filter((e) => e.id !== id) : evts));
  };

  const updateEvent = (id, patch) => {
    setEvents((evts) => evts.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const updateEventType = (id, eventType) => {
    updateEvent(id, { eventType, subEventType: "" });
  };

  const toggleEventService = (eventId, serviceId) => {
    setEvents((evts) =>
      evts.map((e) => {
        if (e.id !== eventId) return e;
        const has = e.serviceIds.includes(serviceId);
        return {
          ...e,
          serviceIds: has
            ? e.serviceIds.filter((s) => s !== serviceId)
            : [...e.serviceIds, serviceId],
        };
      })
    );
  };

  const updateServicePrice = (id, price) => {
    setServices((s) => s.map((svc) => (svc.id === id ? { ...svc, price } : svc)));
  };

  const updateServiceName = (id, name) => {
    setServices((s) => s.map((svc) => (svc.id === id ? { ...svc, name } : svc)));
  };

  const addService = () => {
    setServices((s) => [...s, { id: nextId("svc"), name: "New Service", price: 0 }]);
  };

  const removeService = (id) => {
    setServices((s) => s.filter((svc) => svc.id !== id));
    setEvents((evts) =>
      evts.map((e) => ({ ...e, serviceIds: e.serviceIds.filter((s) => s !== id) }))
    );
  };

  const serviceById = useMemo(() => {
    const map = {};
    services.forEach((s) => (map[s.id] = s));
    return map;
  }, [services]);

  // Backend-style pricing: sum the price of every unique service selected
  // across all events. The client-facing output below only shows service
  // *names* per event plus the final total — not a per-line price breakdown.
  const computedTotal = useMemo(() => {
    const uniqueIds = new Set();
    events.forEach((e) => e.serviceIds.forEach((id) => uniqueIds.add(id)));
    let sum = 0;
    uniqueIds.forEach((id) => {
      if (serviceById[id]) sum += Number(serviceById[id].price) || 0;
    });
    return sum;
  }, [events, serviceById]);

  const total = manualTotal !== null ? manualTotal : computedTotal;

  // Deliverables are derived, not typed: event -> sub-event -> service maps
  // to a fixed deliverable list (DELIVERABLES_MAP above). Each event's
  // deliverables are the union of its selected services' mapped items;
  // the quote-level list dedupes across all events.
  const eventDeliverables = useMemo(() => {
    const map = {};
    events.forEach((evt) => {
      map[evt.id] = getEventDeliverables(evt);
    });
    return map;
  }, [events]);

  const aggregatedDeliverables = useMemo(() => {
    const seen = new Set();
    const items = [];
    events.forEach((evt) => {
      (eventDeliverables[evt.id] || []).forEach((d) => {
        if (!seen.has(d)) {
          seen.add(d);
          items.push(d);
        }
      });
    });
    return items;
  }, [events, eventDeliverables]);

  const handlePrint = () => window.print();

  const inputStyle = {
    backgroundColor: "#fff",
    border: `1px solid ${COLORS.ink}30`,
    color: COLORS.ink,
  };

  return (
    <div style={{ ...sans, backgroundColor: "#EEEDE6", color: COLORS.ink }} className="min-h-screen w-full">
      {/* Print styles: only .print-area is visible when printing */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; margin: 0 !important; border-radius: 0 !important; }
          body { background: white !important; }
        }
        .print-area, .print-area * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
      `}</style>

      {/* ---------- Toolbar ---------- */}
      <div
        className="no-print sticky top-0 z-40 flex items-center justify-between px-6 py-4 border-b"
        style={{ backgroundColor: COLORS.ivory, borderColor: `${COLORS.ink}15` }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] rounded px-1"
        >
          <ArrowLeft size={16} />
          Back to site
        </button>
        <span style={{ ...script, color: COLORS.rose }} className="text-xl">
          Quotation Builder
        </span>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D8B978]"
          style={{ backgroundColor: COLORS.ink, color: COLORS.ivory }}
        >
          <Printer size={15} />
          Print / Save PDF
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-2 gap-10 items-start">
        {/* ---------- FORM (hidden when printing) ---------- */}
        <div className="no-print flex flex-col gap-8">
          {/* Quote meta */}
          <section className="bg-white rounded-sm p-6" style={{ border: `1px solid ${COLORS.ink}15` }}>
            <h2 style={{ ...serif, color: COLORS.ink }} className="text-xl italic mb-4">
              Quote details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-xs">
                Quote number
                <input
                  value={quoteNumber}
                  onChange={(e) => setQuoteNumber(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
              <label className="text-xs">
                Issue date
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
            </div>
          </section>

          {/* Client */}
          <section className="bg-white rounded-sm p-6" style={{ border: `1px solid ${COLORS.ink}15` }}>
            <h2 style={{ ...serif, color: COLORS.ink }} className="text-xl italic mb-4">
              Client
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-xs col-span-2">
                Name
                <input
                  value={client.name}
                  onChange={(e) => setClient({ ...client, name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                  placeholder="e.g. Tania & Richard"
                />
              </label>
              <label className="text-xs">
                Phone
                <input
                  value={client.phone}
                  onChange={(e) => setClient({ ...client, phone: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                  placeholder="+91 ..."
                />
              </label>
              <label className="text-xs">
                Location
                <input
                  value={client.location}
                  onChange={(e) => setClient({ ...client, location: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
              <label className="text-xs col-span-2">
                Address
                <input
                  value={client.address}
                  onChange={(e) => setClient({ ...client, address: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
            </div>
          </section>

          {/* Events */}
          <section className="bg-white rounded-sm p-6" style={{ border: `1px solid ${COLORS.ink}15` }}>
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ ...serif, color: COLORS.ink }} className="text-xl italic">
                Events &amp; services
              </h2>
              <button
                onClick={addEvent}
                className="flex items-center gap-1 text-xs uppercase tracking-wide px-3 py-1.5 rounded-full"
                style={{ border: `1px solid ${COLORS.ink}40` }}
              >
                <Plus size={13} /> Add event
              </button>
            </div>

            <div className="flex flex-col gap-6">
              {events.map((evt, i) => (
                <div key={evt.id} className="rounded-sm p-4" style={{ backgroundColor: `${COLORS.blush}40` }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wide opacity-50" style={mono}>
                      Event {i + 1}
                    </span>
                    {events.length > 1 && (
                      <button onClick={() => removeEvent(evt.id)} aria-label="Remove event">
                        <Trash2 size={14} style={{ color: COLORS.rose }} />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <select
                      value={evt.eventType}
                      onChange={(e) => updateEventType(evt.id, e.target.value)}
                      className="px-3 py-2 rounded-sm text-sm"
                      style={inputStyle}
                    >
                      <option value="">Select event…</option>
                      {EVENT_TYPES.map((et) => (
                        <option key={et.id} value={et.id}>
                          {et.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={evt.subEventType}
                      onChange={(e) => updateEvent(evt.id, { subEventType: e.target.value })}
                      disabled={!evt.eventType}
                      className="px-3 py-2 rounded-sm text-sm disabled:opacity-40"
                      style={inputStyle}
                    >
                      <option value="">
                        {evt.eventType ? "Select sub-event…" : "Select event first"}
                      </option>
                      {(eventTypeInfo(evt.eventType)?.subEvents || []).map((se) => (
                        <option key={se.id} value={se.id}>
                          {se.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={evt.date}
                      onChange={(e) => updateEvent(evt.id, { date: e.target.value })}
                      className="col-span-2 px-3 py-2 rounded-sm text-sm"
                      style={inputStyle}
                    />
                  </div>
                  <p className="text-xs opacity-50 mb-2">Services for this event</p>
                  <div className="flex flex-wrap gap-2">
                    {services.map((svc) => {
                      const active = evt.serviceIds.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          onClick={() => toggleEventService(evt.id, svc.id)}
                          className="text-xs px-3 py-1.5 rounded-full transition-colors"
                          style={{
                            backgroundColor: active ? COLORS.ink : "transparent",
                            color: active ? COLORS.ivory : COLORS.ink,
                            border: `1px solid ${active ? COLORS.ink : COLORS.ink + "40"}`,
                          }}
                        >
                          {svc.name}
                        </button>
                      );
                    })}
                  </div>
                  {evt.serviceIds.length > 0 && (
                    <div className="mt-3 pt-3 border-t" style={{ borderColor: `${COLORS.ink}15` }}>
                      <p className="text-xs opacity-50 mb-1">Deliverables (from mapping)</p>
                      {eventDeliverables[evt.id]?.length ? (
                        <ul className="text-xs opacity-80 list-disc list-inside">
                          {eventDeliverables[evt.id].map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs opacity-40 italic">
                          {evt.eventType && evt.subEventType
                            ? "No deliverables mapped for this combination yet."
                            : "Select an event and sub-event to see mapped deliverables."}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Service price editor (collapsible) */}
          <section className="bg-white rounded-sm p-6" style={{ border: `1px solid ${COLORS.ink}15` }}>
            <button
              onClick={() => setShowServiceEditor((v) => !v)}
              className="flex items-center justify-between w-full"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <Settings2 size={15} /> Edit service prices
              </span>
              {showServiceEditor ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showServiceEditor && (
              <div className="mt-4 flex flex-col gap-2">
                <p className="text-xs opacity-50 mb-1">
                  These prices are used to compute the total. They are never shown
                  to the client — only the service names and final total appear
                  in the quotation output.
                </p>
                {services.map((svc) => (
                  <div key={svc.id} className="flex items-center gap-2">
                    <input
                      value={svc.name}
                      onChange={(e) => updateServiceName(svc.id, e.target.value)}
                      className="flex-1 px-3 py-2 rounded-sm text-sm"
                      style={inputStyle}
                    />
                    <input
                      type="number"
                      value={svc.price}
                      onChange={(e) => updateServicePrice(svc.id, Number(e.target.value))}
                      className="w-28 px-3 py-2 rounded-sm text-sm"
                      style={inputStyle}
                    />
                    <button onClick={() => removeService(svc.id)} aria-label="Remove service">
                      <Trash2 size={14} style={{ color: COLORS.rose }} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addService}
                  className="flex items-center gap-1 text-xs uppercase tracking-wide px-3 py-1.5 rounded-full w-fit mt-1"
                  style={{ border: `1px solid ${COLORS.ink}40` }}
                >
                  <Plus size={13} /> Add service
                </button>
              </div>
            )}
          </section>

          {/* Deliverables, total override, terms, payment */}
          <section className="bg-white rounded-sm p-6 flex flex-col gap-4" style={{ border: `1px solid ${COLORS.ink}15` }}>
            <h2 style={{ ...serif, color: COLORS.ink }} className="text-xl italic">
              Deliverables &amp; total
            </h2>
            <div>
              <p className="text-xs opacity-50 mb-1">
                Deliverables (auto-computed from event / sub-event / service mapping)
              </p>
              {aggregatedDeliverables.length ? (
                <ul className="text-sm opacity-80 list-disc list-inside">
                  {aggregatedDeliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm opacity-40 italic">
                  No deliverables yet — select an event, sub-event, and services above.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs flex-1">
                Total amount (auto-computed from selected services)
                <input
                  type="number"
                  value={total}
                  onChange={(e) => setManualTotal(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
              {manualTotal !== null && (
                <button
                  onClick={() => setManualTotal(null)}
                  className="text-xs underline opacity-60 mt-4"
                >
                  Reset to auto
                </button>
              )}
            </div>

            <label className="text-xs">
              Terms &amp; conditions
              <textarea
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                rows={5}
                className="w-full mt-1 px-3 py-2 rounded-sm text-sm resize-none"
                style={inputStyle}
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs">
                UPI
                <input
                  value={payment.upi}
                  onChange={(e) => setPayment({ ...payment, upi: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
              <label className="text-xs">
                Account no.
                <input
                  value={payment.account}
                  onChange={(e) => setPayment({ ...payment, account: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
              <label className="text-xs">
                IFSC
                <input
                  value={payment.ifsc}
                  onChange={(e) => setPayment({ ...payment, ifsc: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-sm text-sm"
                  style={inputStyle}
                />
              </label>
            </div>
          </section>
        </div>

        {/* ---------- PREVIEW (this is what prints) ---------- */}
        <div className="lg:sticky lg:top-24">
          <div
            className="print-area rounded-sm shadow-xl overflow-hidden"
            style={{ backgroundColor: COLORS.ivory, border: `1px solid ${COLORS.champagne}66` }}
          >
            {/* Letterhead band */}
            <div
              className="px-8 py-6 flex items-start justify-between"
              style={{ backgroundColor: COLORS.ink }}
            >
              <div>
                <p style={{ ...serif, color: COLORS.champagne }} className="text-3xl italic">
                  Anvaya Films
                </p>
                <p className="text-xs mt-1" style={{ color: `${COLORS.ivory}b3` }}>
                  No. {quoteNumber || "—"}
                </p>
                <p className="text-xs" style={{ color: `${COLORS.ivory}b3` }}>
                  {issueDate ? new Date(issueDate).toLocaleDateString("en-GB") : "—"}
                </p>
              </div>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-center shrink-0"
                style={{ border: `1px solid ${COLORS.champagne}`, color: COLORS.champagne }}
              >
                <span className="text-[9px] uppercase tracking-widest leading-tight">
                  Quotation
                </span>
              </div>
            </div>

            <div className="px-8 py-8">
              <SectionLabel>Quotation for</SectionLabel>
              <p style={{ ...serif, color: COLORS.ink }} className="text-xl italic mb-1">
                {client.name || "Client name"}
              </p>
              <p className="text-xs opacity-60 mb-6">
                {[client.address, client.location].filter(Boolean).join(", ")}
                {client.phone ? ` · ${client.phone}` : ""}
              </p>

              <table className="w-full text-sm mb-6" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr className="text-left" style={{ borderBottom: `1px solid ${COLORS.champagne}` }}>
                    <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Event</th>
                    <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Date</th>
                    <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Services</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt, i) => (
                    <tr
                      key={evt.id}
                      style={{ backgroundColor: i % 2 ? `${COLORS.blush}40` : "transparent" }}
                    >
                      <td className="py-3 pl-2 pr-2 align-top">{eventLabel(evt)}</td>
                      <td className="py-3 pr-2 align-top whitespace-nowrap">
                        {evt.date ? new Date(evt.date).toLocaleDateString("en-GB") : "—"}
                      </td>
                      <td className="py-3 pr-2 align-top">
                        {evt.serviceIds.length
                          ? evt.serviceIds
                              .map((id) => serviceById[id]?.name)
                              .filter(Boolean)
                              .join(" & ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mb-6">
                <SectionLabel>Deliverables</SectionLabel>
                {aggregatedDeliverables.length ? (
                  <ul className="text-sm opacity-80 list-disc list-inside leading-relaxed">
                    {aggregatedDeliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm opacity-60">—</p>
                )}
              </div>

              <div
                className="flex items-center justify-between px-4 py-4 mb-6 rounded-sm"
                style={{ backgroundColor: `${COLORS.sage}1f`, border: `1px solid ${COLORS.sage}55` }}
              >
                <span style={{ ...serif, color: COLORS.ink }} className="text-lg italic">
                  Total amount
                </span>
                <span style={{ ...serif, color: COLORS.ink }} className="text-2xl italic">
                  ₹{formatCurrency(total)}/-
                </span>
              </div>

              <div className="mb-6">
                <SectionLabel>Send payments to</SectionLabel>
                <p className="text-xs opacity-70">UPI: {payment.upi}</p>
                <p className="text-xs opacity-70">A/C: {payment.account}</p>
                <p className="text-xs opacity-70">IFSC: {payment.ifsc}</p>
              </div>

              <div>
                <SectionLabel>Terms &amp; conditions</SectionLabel>
                <ul className="flex flex-col gap-2">
                  {parseTerms(terms).map((t, i) => (
                    <li key={i} className="text-xs leading-relaxed flex gap-2">
                      <span style={{ color: COLORS.champagne }} className="shrink-0">
                        •
                      </span>
                      <span style={{ color: COLORS.ink, opacity: 0.75 }}>
                        {t.label && (
                          <span className="font-semibold" style={{ opacity: 1 }}>
                            {t.label}:{" "}
                          </span>
                        )}
                        {t.body}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p style={{ ...script, color: COLORS.rose }} className="text-center text-xl mt-8">
                To love and be loved is to feel the sun from both sides.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
