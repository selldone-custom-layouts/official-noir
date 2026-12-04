<!--
  Noir's open-payment pill (the owner's "Model A", mockups/payment-resume.html), in place of Selldone's orange circle.
  One pill per open payment at the bottom (left on a desktop, full width on a phone): a ring of the time left with the
  gateway's icon, "Payment open · mm:ss left", the gateway's name (nothing invented: Selldone's list has no amount),
  Resume payment, and × to fold it to the ring and the time (kept per payment for this tab). The last two minutes warn;
  at 0 it says the payment expired and offers another way. Two or more: one pill that opens a list, each row with its
  own Resume. Back from a card's bank (?redirect_status=…): not approved, processing (no countdown), received (6 s).
  Not on the order page: the Payment box carries the band there (NrPayBand.vue).
-->
<template>
  <div v-if="shown" :class="['ly', 'nr-pay', { many: many }]" :dir="dir">
    <!-- the list of several -->
    <div v-if="many && listOpen" :id="listId" class="nr-pp-list" role="list">
      <div v-for="x in items" :key="x.id" :class="['nr-pp-it', x.state]" role="listitem">
        <span :style="{ '--p': x.p }" aria-hidden="true" class="nr-ring sm"><img v-if="icon(x)" :src="icon(x)" alt="" @error="broke(x)" /><svg v-else viewBox="0 0 24 24"><path :d="BANK" /></svg></span>
        <span class="nr-pp-tx">
          <b data-shop-text>{{ x.name }}</b>
          <small v-if="x.state === 'dead'" class="bad">{{ t("nr.pay.expiredShort", "Expired") }}</small>
          <small v-else>{{ t("nr.pay.leftShort", "{time} left", { time: mmss(x.left) }) }}</small>
        </span>
        <button v-if="x.state === 'dead'" class="nr-pp-btn ghost" type="button" @click="reset(x)">{{ t("nr.pay.another", "Choose another way") }}</button>
        <button v-else class="nr-pp-btn" type="button" @click="resume(x)">{{ t("nr.pay.resumeShort", "Resume") }}</button>
      </div>
    </div>

    <!-- several: one summary pill -->
    <div v-if="many" class="nr-pp" role="status" :aria-live="live">
      <span :style="{ '--p': 1 }" aria-hidden="true" class="nr-ring"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" /></svg></span>
      <span class="nr-pp-tx">
        <span class="l1">{{ t("nr.pay.many", "{n} payments open", { n: items.length }) }}</span>
        <span v-if="next" class="l2">{{ t("nr.pay.nextEnds", "Next ends in") }} <span :class="['tm', { words: !isClock(next.left) }]">{{ mmss(next.left) }}</span></span>
      </span>
      <button :aria-controls="listId" :aria-expanded="listOpen ? 'true' : 'false'" :aria-label="listOpen ? t('nr.pay.closeList', 'Close the list') : t('nr.pay.openList', 'Show the open payments')" class="nr-pp-x" type="button" @click="listOpen = !listOpen">
        <svg :class="{ up: !listOpen }" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
      </button>
    </div>

    <!-- one -->
    <template v-else-if="one">
      <!-- folded: the ring and the time -->
      <button v-if="folded" :aria-label="t('nr.pay.expand', 'Payment open, {time} left: show', { time: spoken(one.left) })" :class="['nr-pp', 'mini', one.state]" type="button" @click="setMin(one.id, false)">
        <span :style="{ '--p': one.p }" aria-hidden="true" class="nr-ring"><img v-if="icon(one)" :src="icon(one)" alt="" @error="broke(one)" /><svg v-else viewBox="0 0 24 24"><path :d="BANK" /></svg></span>
        <span :class="['tm', { words: !isClock(one.left) }]">{{ mmss(one.left) }}</span>
      </button>

      <div v-else :aria-live="live" :class="['nr-pp', mode]" role="status">
        <span :class="['nr-ring', { spin: mode === 'proc' }]" :style="{ '--p': mode === 'ok' ? 1 : mode === 'dead' ? 0 : one.p }" aria-hidden="true">
          <svg v-if="mode === 'ok'" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          <svg v-else-if="mode === 'dead'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>
          <img v-else-if="icon(one)" :src="icon(one)" alt="" @error="broke(one)" />
          <svg v-else viewBox="0 0 24 24"><path :d="BANK" /></svg>
        </span>
        <span class="nr-pp-tx">
          <span class="l1">
            <template v-if="mode === 'fail'">{{ t("nr.pay.failT", "Your bank didn't approve it") }}</template>
            <template v-else-if="mode === 'proc'">{{ t("nr.pay.procT", "Payment processing") }}</template>
            <template v-else-if="mode === 'ok'">{{ t("nr.pay.okT", "Payment received") }}</template>
            <template v-else-if="mode === 'dead'">{{ t("nr.pay.deadT", "This payment has expired") }}</template>
            <template v-else-if="mode === 'warn'">{{ t("nr.pay.warnT", "Almost out of time") }} · <span :class="['tm', { words: !isClock(one.left) }]">{{ mmss(one.left) }}</span></template>
            <template v-else>{{ t("nr.pay.openT", "Payment open") }}<span class="wide"> · <span :class="['tm', { words: !isClock(one.left) }]">{{ mmss(one.left) }}</span> {{ t("nr.pay.left", "left") }}</span></template>
            <em v-if="one.test" class="nr-test">{{ t("nr.pay.test", "TEST") }}</em>
          </span>
          <span class="l2">
            <!-- on a phone the time comes first on this line, so a long gateway name is what gets cut -->
            <span v-if="mode === 'live'" class="narrow"><span :class="['tm', { words: !isClock(one.left) }]">{{ mmss(one.left) }}</span> {{ t("nr.pay.left", "left") }} · </span>
            <bdi data-shop-text>{{ one.name }}</bdi>
            <template v-if="mode === 'fail'"> · <span :class="['tm', { words: !isClock(one.left) }]">{{ mmss(one.left) }}</span> {{ t("nr.pay.leftRetry", "left to retry") }}</template>
            <template v-else-if="mode === 'proc'"> · {{ t("nr.pay.procP", "your bank is moving it") }}</template>
          </span>
        </span>
        <template v-if="mode === 'fail'">
          <button class="nr-pp-btn" type="button" @click="resume(one)">{{ t("nr.pay.tryAgain", "Try again") }}</button>
          <button class="nr-pp-btn ghost" type="button" @click="reset(one)">{{ t("nr.pay.anotherCard", "Another card") }}</button>
        </template>
        <template v-else-if="mode === 'dead'">
          <button class="nr-pp-btn ghost" type="button" @click="reset(one)">{{ t("nr.pay.another", "Choose another way") }}</button>
          <button :aria-label="t('nr.pay.dismiss', 'Dismiss')" class="nr-pp-x" type="button" @click="dismiss(one.id)">×</button>
        </template>
        <template v-else-if="mode === 'proc' || mode === 'ok'">
          <button :aria-label="t('nr.pay.hide', 'Hide')" class="nr-pp-x" type="button" @click="hideReturn = true">×</button>
        </template>
        <template v-else>
          <button class="nr-pp-btn" type="button" @click="resume(one)">
            <span class="lg">{{ t("nr.pay.resume", "Resume payment") }}</span><span class="sm">{{ t("nr.pay.resumeShort", "Resume") }}</span>
          </button>
          <button :aria-label="t('nr.pay.minimise', 'Minimise')" class="nr-pp-x" type="button" @click="setMin(one.id, true)">×</button>
        </template>
      </div>
    </template>
  </div>
</template>

<script>
import { brokenIcons, clock, isClock, spoken, dismiss, gatewayIcon, mmss, openPayments, payMem, redirectStatus, setMin, watchClock } from "./pay-resume";
import { t } from "../../kalio/i18n/kalio-i18n";

const BANK = "M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18M12 3l9 5H3z";
let uid = 0;

export default {
  name: "NrPayPill",
  data: () => ({ clock, payMem, listOpen: false, announced: false, hideReturn: false, okUntil: 0, BANK, listId: "nr-pp-list-" + ++uid }),
  computed: {
    dir() {
      return document.documentElement.dir === "rtl" ? "rtl" : "ltr";
    },
    onOrderPage() {
      return /\/orders?\//.test(this.$route?.path || "") || /ORDER/i.test(String(this.$route?.name || ""));
    },
    all() {
      return openPayments(this.$store.getters.getPendingTransactions, this.$store.getters.getShop, this.clock.now).filter((x) => !this.payMem.gone.includes(x.id));
    },
    ret() {
      return this.hideReturn ? null : redirectStatus(this.$route);
    },
    items() {
      return this.all;
    },
    many() {
      return this.items.length > 1 && !this.ret;
    },
    one() {
      if (this.ret === "succeeded") return this.clock.now < this.okUntil ? this.items[this.items.length - 1] || { id: 0, name: "", left: 0, p: 1, test: false, icon: null } : null;
      return this.items[0] || null;
    },
    next() {
      return this.items.find((x) => x.state !== "dead") || null;
    },
    mode() {
      if (this.ret === "succeeded") return "ok";
      if (this.ret === "processing") return "proc";
      if (this.ret === "failed" && this.one?.state !== "dead") return "fail";
      return this.one?.state || "live";
    },
    folded() {
      return !!this.one && this.mode !== "fail" && this.mode !== "proc" && this.mode !== "ok" && this.payMem.min.includes(this.one.id);
    },
    shown() {
      return !this.onOrderPage && (this.many || !!this.one);
    },
    live() {
      return this.announced ? "off" : "polite";
    },
    urgent() {
      return this.items.some((x) => x.left > 0 && x.left < 3600) || !!this.okUntil;
    },
  },
  watch: {
    /* tick every second only while a payment has under an hour left */
    urgent: {
      immediate: true,
      handler(on) {
        this.clock.fast = !!on;
      },
    },
    shown: {
      immediate: true,
      handler(on) {
        document.documentElement.classList.toggle("nr-has-pay", !!on);
        if (on && !this.announced) setTimeout(() => (this.announced = true), 2000);
      },
    },
    ret: {
      immediate: true,
      handler(v) {
        if (v === "succeeded") this.okUntil = Date.now() + 6000;
      },
    },
  },
  created() {
    this.unwatch = watchClock();
  },
  beforeUnmount() {
    this.unwatch?.();
    document.documentElement.classList.remove("nr-has-pay");
  },
  methods: {
    t,
    mmss,
    isClock,
    spoken,
    broke(x) {
      if (x && x.icon) brokenIcons.add(x.icon);
    },
    setMin,
    dismiss,
    icon(x) {
      return gatewayIcon(x.icon);
    },
    resume(x) {
      this.listOpen = false;
      this.TryToPayOrder(x.code, x.id, x.orderId);
    },
    reset(x) {
      this.listOpen = false;
      dismiss(x.id);
      this.TryToPayOrder(x.code, x.id, x.orderId, true);
    },
  },
};
</script>
