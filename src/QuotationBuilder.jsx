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

const DEFAULT_TERMS = `Deliverable: All deliverables will be given within a period of 45 days.
Payment: 50% of the total package to be paid on the date of booking, remaining 50% on the day of the event.
Cancellation: Advance amount is non-refundable if the client cancels the event or services.
Copyright: Anvaya Films retains copyright to all photos and videos captured; selected work may be used for portfolio and promotional purposes.`;

let idCounter = 1;
const nextId = (prefix) => `${prefix}_${idCounter++}_${Date.now()}`;

function formatCurrency(n) {
  if (Number.isNaN(n)) return "0";
  return n.toLocaleString("en-IN");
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
    { id: nextId("evt"), name: "", date: "", serviceIds: [] },
  ]);

  const [deliverables, setDeliverables] = useState(
    "1 Cinematic Video, Edited Candid Photos, Online Gallery"
  );
  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [payment, setPayment] = useState(DEFAULT_PAYMENT);

  const [manualTotal, setManualTotal] = useState(null); // null = auto-computed

  const addEvent = () => {
    setEvents((evts) => [
      ...evts,
      { id: nextId("evt"), name: "", date: "", serviceIds: [] },
    ]);
  };

  const removeEvent = (id) => {
    setEvents((evts) => (evts.length > 1 ? evts.filter((e) => e.id !== id) : evts));
  };

  const updateEvent = (id, patch) => {
    setEvents((evts) => evts.map((e) => (e.id === id ? { ...e, ...patch } : e)));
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
                    <input
                      value={evt.name}
                      onChange={(e) => updateEvent(evt.id, { name: e.target.value })}
                      placeholder="Event name (e.g. Wedding Ceremony)"
                      className="col-span-2 px-3 py-2 rounded-sm text-sm"
                      style={inputStyle}
                    />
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
            <label className="text-xs">
              Deliverables
              <textarea
                value={deliverables}
                onChange={(e) => setDeliverables(e.target.value)}
                rows={2}
                className="w-full mt-1 px-3 py-2 rounded-sm text-sm resize-none"
                style={inputStyle}
              />
            </label>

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
            className="print-area bg-white rounded-sm p-8 shadow-xl"
            style={{ border: `1px solid ${COLORS.ink}15` }}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <p style={{ ...serif, color: COLORS.ink }} className="text-3xl italic">
                  Anvaya Films
                </p>
                <p className="text-xs opacity-50 mt-1">No. {quoteNumber || "—"}</p>
                <p className="text-xs opacity-50">
                  {issueDate ? new Date(issueDate).toLocaleDateString("en-GB") : "—"}
                </p>
              </div>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-center shrink-0"
                style={{ border: `1px solid ${COLORS.sage}`, color: COLORS.sage }}
              >
                <span className="text-[9px] uppercase tracking-widest leading-tight">
                  Quotation
                </span>
              </div>
            </div>

            <p className="text-xs uppercase tracking-widest opacity-50 mb-1">Quotation for</p>
            <p style={{ ...serif, color: COLORS.ink }} className="text-xl italic mb-1">
              {client.name || "Client name"}
            </p>
            <p className="text-xs opacity-60 mb-6">
              {[client.address, client.location].filter(Boolean).join(", ")}
              {client.phone ? ` · ${client.phone}` : ""}
            </p>

            <table className="w-full text-sm mb-6">
              <thead>
                <tr className="text-left border-b" style={{ borderColor: `${COLORS.ink}20` }}>
                  <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Event</th>
                  <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Date</th>
                  <th className="pb-2 font-medium opacity-60 text-xs uppercase tracking-wide">Services</th>
                </tr>
              </thead>
              <tbody>
                {events.map((evt) => (
                  <tr key={evt.id} className="border-b" style={{ borderColor: `${COLORS.ink}10` }}>
                    <td className="py-3 pr-2 align-top">{evt.name || "—"}</td>
                    <td className="py-3 pr-2 align-top whitespace-nowrap">
                      {evt.date ? new Date(evt.date).toLocaleDateString("en-GB") : "—"}
                    </td>
                    <td className="py-3 align-top">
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
              <p className="text-xs uppercase tracking-widest opacity-50 mb-1">Deliverables</p>
              <p className="text-sm opacity-80">{deliverables}</p>
            </div>

            <div
              className="flex items-center justify-between py-4 mb-6 border-y"
              style={{ borderColor: `${COLORS.ink}20` }}
            >
              <span style={{ ...serif, color: COLORS.ink }} className="text-lg italic">
                Total amount
              </span>
              <span style={{ ...serif, color: COLORS.ink }} className="text-2xl italic">
                ₹{formatCurrency(total)}/-
              </span>
            </div>

            <div className="mb-6">
              <p className="text-xs uppercase tracking-widest opacity-50 mb-1">Send payments to</p>
              <p className="text-xs opacity-70">UPI: {payment.upi}</p>
              <p className="text-xs opacity-70">A/C: {payment.account}</p>
              <p className="text-xs opacity-70">IFSC: {payment.ifsc}</p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest opacity-50 mb-1">Terms &amp; conditions</p>
              <p className="text-xs opacity-60 whitespace-pre-line leading-relaxed">{terms}</p>
            </div>

            <p style={{ ...script, color: COLORS.rose }} className="text-center text-xl mt-8">
              To love and be loved is to feel the sun from both sides.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
