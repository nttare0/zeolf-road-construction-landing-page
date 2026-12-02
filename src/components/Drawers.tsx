import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { brand, divisions, products, type Product } from "../config/zeolfConfig";

/**
 * Emil drawer pattern: interruptible CSS transitions with the iOS-like
 * drawer curve, enter from scale(0.95) + opacity (never scale(0)),
 * Escape + backdrop to close, body scroll locked while open.
 */

function useLockBody(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

function useEscape(onClose: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, onClose]);
}

export function SpecDrawer({
  product,
  onClose,
  onAddToQuote,
}: {
  product: Product | null;
  onClose: () => void;
  onAddToQuote: (product: Product) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  useLockBody(product !== null);
  useEscape(onClose, product !== null);

  useEffect(() => {
    if (product) {
      // Remember where focus came from, then move it into the panel. The quote
      // drawer already did this for its first field; the spec drawer left the
      // keyboard behind the overlay, so Escape was the only way back out.
      restoreRef.current = document.activeElement as HTMLElement | null;
      const id = requestAnimationFrame(() => {
        setMounted(true);
        closeRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    setMounted(false);
    restoreRef.current?.focus();
    restoreRef.current = null;
  }, [product]);

  if (!product) return null;
  const open = mounted;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${product.name} specifications`}>
      <button
        type="button"
        aria-label="Close specifications"
        onClick={onClose}
        className="drawer-backdrop absolute inset-0 bg-black/40 backdrop-blur-sm"
        style={{ opacity: open ? 1 : 0 }}
      />
      <aside
        className="drawer-panel absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
        style={{ transform: open ? "translateX(0)" : "translateX(100%)" }}
        data-lenis-prevent
      >
        <div className="flex items-center justify-between border-b border-black/8 px-6 py-4">
          <h2 className="display-tight-sm text-[18px] font-semibold text-[#1d1d1f]">Technical Specifications</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6" data-lenis-prevent>
          <span className="tnum rounded-full bg-[#0071e3]/10 px-3 py-1 text-[12px] font-semibold text-[#0066cc]">
            {product.badge}
          </span>
          <h3 className="display-tight-sm mt-3 text-[24px] font-semibold leading-tight text-[#1d1d1f]">{product.name}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-[#707070]">{product.summary}</p>

          <dl className="mt-6 divide-y divide-black/8 rounded-2xl bg-[#f5f5f7] px-5">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="text-[13px] text-[#707070]">{spec.label}</dt>
                <dd className="tnum text-right text-[14px] font-medium text-[#1d1d1f]">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <h4 className="mt-7 text-[14px] font-semibold text-[#1d1d1f]">Packaging &amp; Bulk Delivery</h4>
          <ul className="mt-3 space-y-2">
            {product.delivery.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#1d1d1f]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-black/8 px-6 py-4">
          <button
            type="button"
            onClick={() => onAddToQuote(product)}
            className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
          >
            Add to Quote Inquiry
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}

/**
 * Built from the config, never typed. A hand-written list here is how the form
 * spent a release offering emulsions, aggregates and culverts the company had
 * stopped selling — and it was the one place on the site that named them.
 * Projects first (a road is what most people are actually asking about), then
 * every product line.
 */
const services = [
  ...divisions.map((division) => division.title),
  ...products.map((product) => product.name),
];

export function QuoteDrawer({
  open,
  preselected,
  onClose,
}: {
  open: boolean;
  preselected: Product | null;
  onClose: () => void;
}) {
  const [service, setService] = useState(services[0]);
  const [quantity, setQuantity] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [sent, setSent] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const firstField = useRef<HTMLSelectElement>(null);

  useLockBody(open);
  useEscape(onClose, open);

  useEffect(() => {
    if (open) {
      setSent(false);
      setState("idle");
      setError("");
      if (preselected) {
        setService(services.includes(preselected.name) ? preselected.name : services[0]);
      }
      const id = requestAnimationFrame(() => {
        setMounted(true);
        firstField.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    setMounted(false);
  }, [open, preselected]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, quantity, name, contact }),
      });
      // Success means the function said it sent the email. A static host that
      // answers an unknown POST with the SPA's index.html would otherwise look
      // like a 200 and the drawer would claim a delivery that never happened.
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        setState("error");
        setError(
          response.status === 422
            ? "Add your name and an email or phone number so we can reply."
            : "That did not send. Please try again, or email us directly.",
        );
        return;
      }
      setSent(true);
      setState("idle");
    } catch {
      setState("error");
      setError("No connection. Please try again, or email us directly.");
    }
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Request a quote or tender">
      <button
        type="button"
        aria-label="Close quote form"
        onClick={onClose}
        className="drawer-backdrop absolute inset-0 bg-black/40 backdrop-blur-sm"
        style={{ opacity: mounted ? 1 : 0 }}
      />
      <aside
        className="drawer-panel absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
        style={{ transform: mounted ? "translateX(0)" : "translateX(100%)" }}
        data-lenis-prevent
      >
        <div className="flex items-center justify-between border-b border-black/8 px-6 py-4">
          <h2 className="display-tight-sm text-[18px] font-semibold text-[#1d1d1f]">Request a Quote / Tender</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#0071e3]/10">
              <Check className="h-7 w-7 text-[#0066cc]" aria-hidden="true" />
            </span>
            <h3 className="display-tight-sm mt-5 text-[22px] font-semibold text-[#1d1d1f]">Inquiry received</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#707070]">
              Our estimating team will come back within one working day with tonnage pricing and delivery slots.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-press mt-7 rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col overflow-y-auto px-6 py-6" data-lenis-prevent>
            <label className="text-[13px] font-medium text-[#1d1d1f]" htmlFor="quote-service">
              Service or product
            </label>
            <select
              ref={firstField}
              id="quote-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#86868b]/50 bg-white px-4 py-3 text-[15px] text-[#1d1d1f]"
            >
              {services.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <label className="mt-5 text-[13px] font-medium text-[#1d1d1f]" htmlFor="quote-qty">
              Estimated quantity (tons / km / units)
            </label>
            <input
              id="quote-qty"
              type="text"
              inputMode="decimal"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 2,000 tons"
              className="tnum mt-2 w-full rounded-lg border border-[#86868b]/50 bg-white px-4 py-3 text-[15px] text-[#1d1d1f] placeholder:text-[#acacac]"
            />

            <label className="mt-5 text-[13px] font-medium text-[#1d1d1f]" htmlFor="quote-name">
              Name / organisation
            </label>
            <input
              id="quote-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contractor or municipality"
              className="mt-2 w-full rounded-lg border border-[#86868b]/50 bg-white px-4 py-3 text-[15px] text-[#1d1d1f] placeholder:text-[#acacac]"
            />

            <label className="mt-5 text-[13px] font-medium text-[#1d1d1f]" htmlFor="quote-contact">
              Email or phone
            </label>
            <input
              id="quote-contact"
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-lg border border-[#86868b]/50 bg-white px-4 py-3 text-[15px] text-[#1d1d1f] placeholder:text-[#acacac]"
            />

            <button
              type="submit"
              disabled={state === "sending"}
              aria-busy={state === "sending"}
              className="btn-press mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#0077ed] disabled:cursor-progress disabled:opacity-70"
            >
              {state === "sending" ? "Sending…" : "Send Inquiry"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-center text-[13px] leading-relaxed text-[#b64400]">
              {state === "error" ? error : ""}
            </p>
            <p className="mt-1 text-center text-[12px] text-[#707070]">
              <a href={`mailto:${brand.email}`} className="link-draw hover:text-[#1d1d1f]">
                {brand.email}
              </a>{" "}
              ·{" "}
              <a href={`tel:${brand.phone}`} className="tnum link-draw hover:text-[#1d1d1f]">
                {brand.phoneDisplay}
              </a>{" "}
              · Bulk tonnage pricing within one working day.
            </p>
          </form>
        )}
      </aside>
    </div>
  );
}

export { products };
