<!--
  - Copyright (c) 2023-2024. Selldone® Business OS™
  -
  - Author: M.Pajuhaan
  - Web: https://selldone.com
  - ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  -
  - All rights reserved. In the weave of time, where traditions and innovations intermingle, this content was crafted.
  - From the essence of thought, through the corridors of creativity, each word, and sentiment has been molded.
  - Not just to exist, but to inspire. Like an artist's stroke or a sculptor's chisel, every nuance is deliberate.
  - Our journey is not just about reaching a destination, but about creating a masterpiece.
  - Tread carefully, for you're treading on dreams.
  -->

<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
  <div>
    <v-toolbar color="transparent" flat class="text-start">
      <v-toolbar-title class="body-title">
        <router-link
          :to="{ name: window.$storefront.routes.HISTORY_ORDERS_SERVICE }"
          class="text-uppercase"
        >
          <img :src="orderType.image" class="me-1" height="20" width="20" />
          {{ $t("global.commons.orders_list") }}
        </router-link>

        <!-- 🎗️ Created by a subscription basket -->
        <span
          v-if="basket.subscription_id"
          :title="t('order.fromSubscriptionTip', 'This order created by a subscription.')"
        >
          <span class="mx-1 text-muted">/</span>
          <img :src="ProductType.SUBSCRIPTION.image" height="20" width="20" />
          <router-link
            :to="{
              name: 'MySubscriptionOrderInfoPage',
              params: { basket_id: basket.subscription_id },
            }"
          >
            SN-{{ basket.subscription_id }}
          </router-link>
        </span>

        <span class="mx-1 text-muted">/</span>
        <b> {{ getBasketOrderCode(basket) }}</b>
      </v-toolbar-title>

      <v-spacer></v-spacer>
      <!-- Share order - Secure link generator -->
      <s-shop-share-order-button
        :basket="basket"
        class="me-5"
      ></s-shop-share-order-button>
    </v-toolbar>
    <v-container class="px-0">
      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ Status ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->
      <!-- Noir: a service's own steps (Received · Confirmed · In progress · Done) over Selldone's states, never delivery words -->
      <ol v-if="basket" :aria-label="t('nr.od.steps', 'Order progress')" class="ly nr-osteps">
        <li v-for="(s, i) in serviceSteps" :key="s.key" :class="{ done: i < stepAt, cur: i === stepAt }" :aria-current="i === stepAt ? 'step' : undefined">
          <span class="n">{{ String(i + 1).padStart(2, "0") }}</span><b>{{ s.label }}</b>
        </li>
      </ol>

      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ Chat ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->

      <kalio-order-chat :basket="basket" class="my-3 mx-0 mx-md-3" />

      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ Payment ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->

      <!-- Noir: the open payment's band (Model A) sits inside Selldone's Payment box, under its title -->
      <teleport v-if="payTarget" :to="payTarget"><nr-pay-band :basket="basket" /></teleport>
      <s-shop-customer-order-payment-widget
        ref="payw"
        v-if="basket"
        :order="basket"
        @request:refresh="$emit('request:refresh')"
      ></s-shop-customer-order-payment-widget>

      <!-- Noir: no delivery or address panel on a service order -->

      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ List > Items ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->
      <s-shop-basket-items-list
        v-if="basket"
        :basket="basket"
        :items="basket.items"
      />

      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ Service > Tasks ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->
      <!-- Noir: only items Selldone can draw (a service with no outputs or preferences threw "reading 'tasks'" and blanked the page on a fresh load) -->
      <s-shop-service-tasks v-if="taskItems.length" :basket="basket" :items="taskItems">
      </s-shop-service-tasks>

      <!-- ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ List > Return Requests ⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬⬬ -->

      <s-order-basket-return v-if="basket" :basket="basket" class="mt-4" />
    </v-container>
  </div>
</template>

<script lang="ts">
import SShopBasketItemsList from "@selldone/components-vue/storefront/order/basket/SShopBasketItemsList.vue";
import SOrderDeliveryState from "@selldone/components-vue/storefront/order/delivery-state/SOrderDeliveryState.vue";
import SOrderBasketReturn from "@selldone/components-vue/storefront/order/basket/return/SOrderBasketReturn.vue";
import SShopCustomerOrderPaymentWidget from "@selldone/components-vue/storefront/order/payment/SShopCustomerOrderPaymentWidget.vue";
import SShopCustomerDeliveryInfoWidget from "@selldone/components-vue/storefront/order/delivery/SShopCustomerDeliveryInfoWidget.vue";
import SShopServiceTasks from "@selldone/components-vue/storefront/product/service/SShopServiceTasks.vue";
import SShopShareOrderButton from "@selldone/components-vue/storefront/order/share-order/SShopShareOrderButton.vue";
import { ProductType } from "@selldone/core-js/enums/product/ProductType";
import KalioOrderChat from "../../../../../components/kalio/order/KalioOrderChat.vue";
import { t } from "../../../../../components/kalio/i18n/kalio-i18n";
import NrPayBand from "../../../../../components/ly/noir/NrPayBand.vue";

export default {
  name: "StorefrontPageBasketOrderServiceDashboard",
  components: {
    KalioOrderChat,
    NrPayBand,
    SShopShareOrderButton,
    SShopServiceTasks,

    SShopCustomerDeliveryInfoWidget,
    SShopCustomerOrderPaymentWidget,
    SOrderBasketReturn,
    SOrderDeliveryState,
    SShopBasketItemsList,
  },

  props: {
    basket: {
      type: Object,
      require: true,
    },
  },

  data: function () {
    return {
      ProductType: ProductType,

      orderType: ProductType.SERVICE,
      payTarget: null,
    };
  },
  computed: {
    shop() {
      return this.getShop();
    },
    taskItems() {
      return (this.basket?.items || []).filter((it) => it && it.preferences && (it.service_item || it.product?.outputs));
    },
    serviceSteps() {
      return [
        { key: "received", label: t("nr.od.received", "Received"), codes: ["CheckQueue"] },
        { key: "confirmed", label: t("nr.od.confirmed", "Confirmed"), codes: ["OrderConfirm"] },
        { key: "progress", label: t("nr.od.progress", "In progress"), codes: ["PreparingOrder"] },
        { key: "done", label: t("nr.od.done", "Done"), codes: ["SentOrder", "ToCustomer"] },
      ];
    },
    stepAt() {
      if (this.basket?.status === "Canceled") return -1;
      const at = this.serviceSteps.findIndex((s) => s.codes.includes(this.basket?.delivery_state));
      return at < 0 ? 0 : at;
    },
  },
  created() {},
  mounted() {
    this.placeBand();
    /* Selldone's Payment box draws itself after the order arrives, and may draw itself again (a refresh after the
       payment): watch this page and put the band back whenever its slot is not in the box */
    this.bandObserver = new MutationObserver(() => this.placeBand());
    const root = this.$el?.nodeType === 1 ? this.$el : this.$el?.parentElement;
    if (root) this.bandObserver.observe(root, { childList: true, subtree: true });
  },
  beforeUnmount() {
    this.bandObserver?.disconnect();
  },
  updated() {
    this.placeBand();
  },
  methods: {
    t,
    /* a slot for the band right under the Payment box's title (Selldone's own widget, not patched) */
    placeBand() {
      let w = this.$refs.payw?.$el;
      if (!w || w.nodeType !== 1) w = w?.nextElementSibling?.classList?.contains("widget") ? w.nextElementSibling : (this.$el?.nodeType === 1 ? this.$el : this.$el?.parentElement)?.querySelector?.(".widget.border-top");
      if (!w || !w.querySelector) return;
      if (this.payTarget && this.payTarget.isConnected && w.contains(this.payTarget)) return;
      let slot = w.querySelector(":scope > .nr-band-slot");
      if (!slot) {
        if (!w.querySelector(":scope > h2")) return;
        slot = document.createElement("div");
        slot.className = "nr-band-slot";
        const head = w.querySelector(":scope > h2");
        const sub = head && head.nextElementSibling && head.nextElementSibling.classList.contains("v-list-subheader") ? head.nextElementSibling : head;
        if (sub) sub.after(slot);
        else w.prepend(slot);
      }
      if (this.payTarget !== slot) this.payTarget = slot;
    },
  },
};
</script>

<style lang="scss" scoped></style>
