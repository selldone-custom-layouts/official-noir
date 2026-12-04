/*
 * Noir's open payments (the owner's "Model A", mockups/payment-resume.html): the floating pill (NrPayPill.vue)
 * and the band on the order page (NrPayBand.vue) read the same live list.
 *
 * The data is Selldone's own: the store's pending transactions (GatewayQue rows: code, issued_at, expire_at in UTC,
 * transaction_id, order_id, order_type), filled by the shop fetch and by the buy answer. The gateway (name, icon) is
 * the shop's gateway with that code. Resume and "choose another way" go through Selldone's TryToPayOrder (the event
 * the old orange circle used): the master payment dialog does the rest. Nothing here invents an amount or a code.
 */
import { reactive } from "vue";
import { DateConverter } from "@selldone/core-js/helper/date/DateConverter";
import { t } from "../../kalio/i18n/kalio-i18n";

export const WARN_SECONDS = 120;

/** One clock for every pill, band and row (ticks while something is watching): every second while a payment has
    under an hour left (fast), every 30 s otherwise. */
export const clock = reactive({ now: Date.now(), fast: false });
let lastTick = 0;
let watchers = 0;
let timer: any = null;
export function watchClock(): () => void {
  watchers++;
  if (!timer) {
    clock.now = Date.now();
    timer = setInterval(() => {
      const t = Date.now();
      if (clock.fast || t - lastTick >= 30000) {
        clock.now = t;
        lastTick = t;
      }
    }, 1000);
  }
  return () => {
    watchers = Math.max(0, watchers - 1);
    if (!watchers && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** The time left as people read it: "1 d 16 h" (a day or more), "16 h 26 m" (an hour or more), else "07:05". */
export function mmss(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const p2 = (n: number) => String(n).padStart(2, "0");
  if (s >= 86400) return t("nr.pay.dh", "{d} d {h} h", { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600) });
  if (s >= 3600) return t("nr.pay.hm", "{h} h {m} m", { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) });
  return p2(Math.floor(s / 60)) + ":" + p2(s % 60);
}

/** The same, said in words for a screen reader: "1 day 16 hours", "16 hours 26 minutes", "7 minutes 5 seconds". */
export function spoken(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const n = (k: string, one: string, other: string, v: number) => t(k, { one, other }, { n: v });
  if (s >= 86400) return n("nr.pay.days", "{n} day", "{n} days", Math.floor(s / 86400)) + " " + n("nr.pay.hours", "{n} hour", "{n} hours", Math.floor((s % 86400) / 3600));
  if (s >= 3600) return n("nr.pay.hours", "{n} hour", "{n} hours", Math.floor(s / 3600)) + " " + n("nr.pay.minutes", "{n} minute", "{n} minutes", Math.floor((s % 3600) / 60));
  return n("nr.pay.minutes", "{n} minute", "{n} minutes", Math.floor(s / 60)) + " " + n("nr.pay.seconds", "{n} second", "{n} seconds", s % 60);
}

/** Whether a time is shown as a clock (mm:ss, the mono face) rather than in words. */
export function isClock(sec: number): boolean {
  return sec < 3600;
}

const toMs = (v: any): number => {
  if (!v) return NaN;
  try {
    const d = DateConverter.convertToLocalTime(v);
    return d instanceof Date ? d.getTime() : new Date(d as any).getTime();
  } catch {
    return new Date(v).getTime();
  }
};

/* Payments seen alive in this tab: one that runs out while the visitor is here shows "expired"; one that was
   already over when the page loaded is simply not shown. */
const seenAlive = new Set<number>();

export interface OpenPayment {
  id: number; // transaction id
  code: string; // gateway code
  orderId: number;
  orderType: string;
  gateway: any;
  name: string;
  icon: string | null;
  test: boolean;
  issued: number;
  expire: number;
  total: number; // seconds
  left: number; // seconds
  p: number; // 0..1 of the time left
  state: "live" | "warn" | "dead";
}

/** The open payments, from the store's list and the shop's gateways, at `now`. */
export function openPayments(list: any[], shop: any, now: number): OpenPayment[] {
  const out: OpenPayment[] = [];
  for (const q of list || []) {
    if (!q || !q.transaction_id) continue;
    const g = (shop?.gateways || []).find((x: any) => x && x.code === q.code);
    if (!g) continue;
    const issued = toMs(q.issued_at);
    const expire = toMs(q.expire_at);
    if (!isFinite(expire)) continue;
    const left = Math.max(0, Math.round((expire - now) / 1000));
    if (left > 0) seenAlive.add(q.transaction_id);
    else if (!seenAlive.has(q.transaction_id)) continue;
    const total = isFinite(issued) && expire > issued ? Math.round((expire - issued) / 1000) : Math.max(left, 1);
    out.push({
      id: q.transaction_id,
      code: q.code,
      orderId: q.order_id,
      orderType: q.order_type || "",
      gateway: g,
      name: g.name || g.code,
      icon: g.icon || null,
      test: g.livemode === false || g.test === true || g.mode === "test",
      issued,
      expire,
      total,
      left,
      p: total > 0 ? Math.min(1, left / total) : 0,
      state: left <= 0 ? "dead" : left <= WARN_SECONDS ? "warn" : "live",
    });
  }
  return out.sort((a, b) => a.expire - b.expire);
}

/* per-transaction memory in this tab: collapsed pills, dismissed ones */
const KEY = "noir-pay";
function mem(): { min: number[]; gone: number[] } {
  try {
    const m = JSON.parse(sessionStorage.getItem(KEY) || "{}");
    return { min: m.min || [], gone: m.gone || [] };
  } catch {
    return { min: [], gone: [] };
  }
}
export const payMem = reactive(mem());
export function saveMem(): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(payMem));
  } catch {}
}
export function setMin(id: number, on: boolean): void {
  payMem.min = payMem.min.filter((x) => x !== id);
  if (on) payMem.min.push(id);
  saveMem();
}
export function dismiss(id: number): void {
  if (!payMem.gone.includes(id)) payMem.gone.push(id);
  saveMem();
}

/** The return from the card's bank (Stripe's redirect_status on the address), if any. */
export function redirectStatus(route: any): "failed" | "processing" | "succeeded" | null {
  const v = String(route?.query?.redirect_status || "");
  return v === "failed" || v === "processing" || v === "succeeded" ? v : null;
}

/* gateway pictures that did not load: the line drawing shows instead */
export const brokenIcons = reactive(new Set<string>());

/** A gateway's picture (Selldone's own icon), or null. */
export function gatewayIcon(icon: string | null): string | null {
  if (!icon) return null;
  if (brokenIcons.has(icon)) return null;
  if (/^https?:/.test(icon)) return icon;
  try {
    return (window as any).CDN.GET_SHOP_IMAGE_PATH(icon) || null;
  } catch {
    return null;
  }
}
