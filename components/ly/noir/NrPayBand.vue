<!--
  Noir's band in the order page's Payment box (the owner's "Model A", mockups/payment-resume.html): the open payment
  of this order with its gateway, the time left, Resume payment and a thin meter; the variants for a payment that ran
  out, a card the bank did not approve (?redirect_status=failed) and one being processed (no countdown, no Resume).
  Data: Selldone's pending list (this order's row), the order's own pending transactions and payment (status,
  livemode). Nothing shows for a paid order or when nothing is open.
-->
<template>
  <div v-if="x || mode === 'proc'" :class="['ly', 'nr-pband', mode]" :dir="dir" role="status">
    <span aria-hidden="true" class="nr-band-ic">
      <svg v-if="mode === 'dead'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>
      <svg v-else-if="mode === 'fail'" viewBox="0 0 24 24"><rect height="13" rx="2" width="18" x="3" y="6" /><path d="M3 10h18M14 14l4 4M18 14l-4 4" /></svg>
      <svg v-else-if="mode === 'proc'" class="spin" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9" /></svg>
      <img v-else-if="icon" :src="icon" alt="" @error="broke(x)" />
      <svg v-else viewBox="0 0 24 24"><path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18M12 3l9 5H3z" /></svg>
    </span>
    <span class="nr-band-tx">
      <b>
        <template v-if="mode === 'fail'">{{ t("nr.pay.failB", "Your bank didn't approve the payment") }}</template>
        <template v-else-if="mode === 'proc'">{{ t("nr.pay.procT", "Payment processing") }}</template>
        <template v-else-if="mode === 'dead'">{{ t("nr.pay.deadT", "This payment has expired") }}</template>
        <template v-else>{{ t("nr.pay.stillOpen", "Your {gateway} is still open", { gateway: (x && x.name) || "" }) }}</template>
        <em v-if="test" class="nr-test">{{ t("nr.pay.test", "TEST") }}</em>
      </b>
      <span v-if="mode === 'fail' && x">{{ t("nr.pay.failP", "You can retry for") }} <span :class="['tm', { words: !isClock(x.left) }]">{{ mmss(x.left) }}</span>.</span>
      <span v-else-if="mode === 'proc'">{{ t("nr.pay.procB", "Your bank is moving it. The order updates by itself when it lands.") }}</span>
      <span v-else-if="mode === 'dead'">{{ t("nr.pay.deadB", "The time to finish it ran out. Choose another way to pay for this order.") }}</span>
      <span v-else-if="x">{{ t("nr.pay.finish", "Finish it within") }} <span :class="['tm', { words: !isClock(x.left) }]">{{ mmss(x.left) }}</span>{{ t("nr.pay.finishTail", ", or the order stays unpaid.") }}</span>
    </span>
    <span v-if="x && mode !== 'proc'" class="nr-band-btns">
      <template v-if="mode === 'fail'">
        <button class="nr-pp-btn" type="button" @click="resume">{{ t("nr.pay.tryAgain", "Try again") }}</button>
        <button class="nr-pp-btn ghost" type="button" @click="reset">{{ t("nr.pay.anotherWay", "Use another way") }}</button>
      </template>
      <button v-else-if="mode === 'dead'" class="nr-pp-btn ghost" type="button" @click="reset">{{ t("nr.pay.another", "Choose another way") }}</button>
      <button v-else class="nr-pp-btn" type="button" @click="resume">{{ t("nr.pay.resume", "Resume payment") }}</button>
    </span>
    <span v-if="x && mode !== 'proc'" aria-hidden="true" class="nr-meter"><i :style="{ width: (mode === 'dead' ? 0 : x.p * 100) + '%' }"></i></span>
  </div>
</template>

<script>
import { brokenIcons, clock, isClock, spoken, gatewayIcon, mmss, openPayments, redirectStatus, watchClock } from "./pay-resume";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "NrPayBand",
  props: { basket: { type: Object, required: true } },
  data: () => ({ clock }),
  computed: {
    dir() {
      return document.documentElement.dir === "rtl" ? "rtl" : "ltr";
    },
    paid() {
      return this.basket?.status === "Payed" || this.basket?.status === "COD";
    },
    x() {
      if (this.paid) return null;
      const id = Number(this.basket?.id);
      return openPayments(this.$store.getters.getPendingTransactions, this.$store.getters.getShop, this.clock.now).find((p) => Number(p.orderId) === id) || null;
    },
    pending() {
      return Array.isArray(this.basket?.transactions_pending) ? this.basket.transactions_pending : [];
    },
    mode() {
      if (this.paid) return "none";
      const r = redirectStatus(this.$route);
      if (r === "processing" || this.pending.some((p) => p.status === "Processing")) return "proc";
      if (!this.x) return "none";
      if (this.x.state === "dead") return "dead";
      if (r === "failed") return "fail";
      return this.x.state;
    },
    test() {
      return (this.basket?.payment && this.basket.payment.livemode === false) || !!this.x?.test;
    },
    icon() {
      return this.x ? gatewayIcon(this.x.icon) : null;
    },
  },
  watch: {
    "x.left"(v) {
      if (v > 0 && v < 3600) this.clock.fast = true;
    },
  },
  created() {
    this.unwatch = watchClock();
  },
  mounted() {
    /* arriving straight from the checkout, Selldone's list may not hold this order's open payment yet (a fresh load
       does): when the order is unpaid and nothing matches, read the list once more from the shop */
    this.reread = setTimeout(() => {
      if (this.x || this.paid || this.reread === null) return;
      const open = this.pending.length || this.basket?.status === "Reserved" || this.basket?.status === "Open";
      if (!open && !this.basket?.payment) return;
      window.$storefront?.shop
        ?.fetchShop?.()
        .then((r) => {
          if (Array.isArray(r?.pending_transactions)) this.$store.commit("setPendingTransactions", r.pending_transactions);
        })
        .catch(() => {});
    }, 1500);
  },
  beforeUnmount() {
    clearTimeout(this.reread);
    this.reread = null;
    this.unwatch?.();
  },
  methods: {
    t,
    mmss,
    isClock,
    spoken,
    broke(x) {
      if (x && x.icon) brokenIcons.add(x.icon);
    },
    resume() {
      this.TryToPayOrder(this.x.code, this.x.id, this.x.orderId);
    },
    reset() {
      this.TryToPayOrder(this.x.code, this.x.id, this.x.orderId, true);
    },
  },
};
</script>
