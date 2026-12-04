<!--
  Noir's home (mockups/design-a-noir.html "HOME"), drawn from the shop's live data only:
  the hero on a faded engineering grid with a soft glow (the newest service in the pill, the shop's own description
  as the lead, four live facts under it), a marquee of the services' names, the capabilities as numbered rows (one per
  category: its description, its services as tags, the lowest price), the services as cards, selected work (the
  shop's case-study posts), the studio band, the process (Layout words), the stack (the services' "Tech stack"
  specs), the journal and the call to action. Each part hides when the shop has nothing for it.
-->
<template>
  <div class="nr nr-home">
    <!-- hero -->
    <section class="nr-hero">
      <div aria-hidden="true" class="nr-grid"></div>
      <div aria-hidden="true" class="nr-orb"></div>
      <div class="wrap nr-in">
        <router-link v-if="newest" :to="productTo(newest)" class="nr-pill"
          ><b>{{ t("nr.home.new", "New") }}</b><span>{{ newest.title }}</span></router-link
        >
        <h1 class="nr-h1">
          {{ t("nr.home.h1a", "We engineer") }}<br />{{ t("nr.home.h1b", "digital products") }}<br />{{ t("nr.home.h1c", "that") }}
          <span class="acc">{{ t("nr.home.h1d", "ship.") }}</span>
        </h1>
        <div class="nr-hrow">
          <p class="nr-lead" data-shop-text>{{ lead }}</p>
          <div class="nr-cta">
            <router-link :to="contactTo" class="nr-btn p">{{ t("nr.home.start", "Start a project") }} <span aria-hidden="true">→</span></router-link>
            <router-link :to="shopTo" class="nr-btn">{{ t("nr.home.browse", "Browse services") }}</router-link>
          </div>
        </div>
        <dl v-if="products.length" class="nr-stats">
          <div>
            <dt class="mono">{{ t("nr.home.statServices", "Services") }}</dt>
            <dd>{{ products.length }}</dd>
          </div>
          <div v-if="rows.length">
            <dt class="mono">{{ t("nr.home.statDisciplines", "Disciplines") }}</dt>
            <dd>{{ rows.length }}</dd>
          </div>
          <div>
            <dt class="mono">{{ t("nr.home.statFrom", "Starting from") }}</dt>
            <dd class="money">{{ money(minPrice, true) }}</dd>
          </div>
          <div v-if="offMax > 0">
            <dt class="mono">{{ t("nr.home.statOff", "Saving, up to") }}</dt>
            <dd>{{ offMax }}%</dd>
          </div>
          <div v-else>
            <dt class="mono">{{ t("nr.home.statPay", "Checkout") }}</dt>
            <dd>{{ t("nr.home.statOnline", "Online") }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- the services' names -->
    <div v-if="names.length" aria-hidden="true" class="nr-marq">
      <div>
        <span v-for="(n, i) in names.concat(names)" :key="i">{{ n }}</span>
      </div>
    </div>

    <!-- capabilities -->
    <section v-if="rows.length" aria-labelledby="nr-cap" class="nr-sec">
      <div class="wrap">
        <div class="nr-sech">
          <div>
            <p class="mono">( 01 ) — {{ t("nr.home.capK", "Capabilities") }}</p>
            <h2 id="nr-cap" class="nr-h2">{{ t("nr.home.capH", "What we build") }}</h2>
          </div>
          <router-link :to="shopTo" class="nr-btn">{{ t("nr.home.allServices", "All services") }} <span aria-hidden="true">→</span></router-link>
        </div>
        <div class="nr-svc">
          <router-link v-for="(r, i) in rows" :key="r.c.id" :to="catTo(r.c)">
            <span class="mono">/{{ String(i + 1).padStart(2, "0") }}</span>
            <div>
              <h3 data-shop-text>{{ catTitle(r.c) }}</h3>
              <div class="nr-tags">
                <span v-for="p in r.ps.slice(0, 3)" :key="p.id" class="nr-tag" data-shop-text>{{ p.title }}</span>
              </div>
            </div>
            <p>
              <span v-if="r.c.description" data-shop-text>{{ r.c.description }}</span>
              <span class="nr-from mono">{{ t("nr.home.from", "From {price}", { price: money(r.min, true) }) }}</span>
            </p>
            <span aria-hidden="true" class="nr-arr">→</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- the services -->
    <section v-if="picks.length" aria-labelledby="nr-pk" class="nr-sec">
      <div class="wrap">
        <div class="nr-sech">
          <div>
            <p class="mono">( 02 ) — {{ t("nr.home.pkK", "Services") }}</p>
            <h2 id="nr-pk" class="nr-h2">{{ t("nr.home.pkH", "Fixed scope, fixed price") }}</h2>
          </div>
          <p class="nr-lead sm">{{ t("nr.home.pkLead", "Every service is a package you can order now: scope, price and delivery time up front.") }}</p>
        </div>
        <div :data-n="picks.length" class="ly nr-cards">
          <ly-card v-for="p in picks" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <!-- selected work: the shop's case studies -->
    <section v-if="work.length" aria-labelledby="nr-wk" class="nr-sec">
      <div class="wrap">
        <div class="nr-sech">
          <div>
            <p class="mono">( 03 ) — {{ t("nr.home.wkK", "Selected work") }}</p>
            <h2 id="nr-wk" class="nr-h2">{{ t("nr.home.wkH", "Case studies") }}</h2>
          </div>
          <router-link :to="blogTo" class="nr-btn">{{ t("nr.home.allJournal", "The journal") }} <span aria-hidden="true">→</span></router-link>
        </div>
        <div :data-n="work.length" class="nr-works">
          <router-link v-for="(b, i) in work" :key="b.id" :to="postRoute(b)" class="nr-work">
            <span class="nr-thumb"><img :src="postImg(b) || workPhoto(i)" alt="" loading="lazy" /></span>
            <span class="nr-wmeta">
              <span>
                <b data-shop-text>{{ b.title }}</b>
                <span class="mono">{{ fmtDate(b.created_at) }}</span>
              </span>
              <span aria-hidden="true" class="nr-arr">→</span>
            </span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- the studio and the process -->
    <section aria-labelledby="nr-pr" class="nr-sec">
      <div class="wrap">
        <div v-if="band" class="nr-band">
          <img :src="band" alt="" loading="lazy" />
          <div class="nr-cap">
            <h3>{{ t("nr.home.bandH", "Design and engineering in one team, from the first sketch to launch.") }}</h3>
          </div>
        </div>
        <div class="nr-sech">
          <div>
            <p class="mono">( 04 ) — {{ t("nr.home.prK", "Process") }}</p>
            <h2 id="nr-pr" class="nr-h2">{{ t("nr.home.prH", "How a project runs") }}</h2>
          </div>
          <p class="nr-lead sm">{{ t("nr.home.prLead", "Order a service, then we plan it with you. You see every step before it ships.") }}</p>
        </div>
        <ol class="nr-steps">
          <li v-for="(s, i) in steps" :key="i" class="nr-step">
            <span class="n">{{ String(i + 1).padStart(2, "0") }}</span>
            <div>
              <h3>{{ s[0] }}</h3>
              <p>{{ s[1] }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- the stack, from the services' own specs -->
    <section v-if="stack.length >= 4" aria-labelledby="nr-st" class="nr-sec">
      <div class="wrap">
        <p id="nr-st" class="mono nr-k">( 05 ) — {{ t("nr.home.stK", "Stack") }}</p>
        <ul :data-n="stack.length" class="nr-stack">
          <li v-for="s in stack" :key="s" data-shop-text>{{ s }}</li>
        </ul>
      </div>
    </section>

    <!-- the journal -->
    <section v-if="posts.length" aria-labelledby="nr-jr" class="nr-sec">
      <div class="wrap">
        <div class="nr-sech">
          <div>
            <p class="mono">( 06 ) — {{ t("nr.home.jrK", "Journal") }}</p>
            <h2 id="nr-jr" class="nr-h2">{{ t("nr.home.jrH", "Notes and guides") }}</h2>
          </div>
          <router-link :to="blogTo" class="nr-btn">{{ t("nr.home.allPosts", "All posts") }} <span aria-hidden="true">→</span></router-link>
        </div>
        <div :data-n="posts.length" class="nr-posts">
          <router-link v-for="(b, i) in posts" :key="b.id" :to="postRoute(b)" class="nr-post">
            <span class="nr-thumb"><img :src="postImg(b) || workPhoto(i + 1)" alt="" loading="lazy" /></span>
            <span class="mono">{{ fmtDate(b.created_at) }}</span>
            <b data-shop-text>{{ b.title }}</b>
          </router-link>
        </div>
      </div>
    </section>

    <!-- call to action -->
    <div class="nr-ctaband">
      <div aria-hidden="true" class="nr-orb c"></div>
      <div class="wrap">
        <p class="mono">{{ t("nr.home.ctaK", "Have an idea?") }}</p>
        <h2>{{ t("nr.home.ctaA", "Let's build") }}<br /><span class="acc">{{ t("nr.home.ctaB", "it right.") }}</span></h2>
        <div class="nr-cta c">
          <router-link :to="contactTo" class="nr-btn p">{{ t("nr.home.start", "Start a project") }} <span aria-hidden="true">→</span></router-link>
          <router-link :to="shopTo" class="nr-btn">{{ t("nr.home.seePrices", "See prices") }}</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import LyCard from "../ui/LyCard.vue";
import { bySells, catTitle, catTo, fmtDate, inCat, loadDm, ly, mixed, money, priceView, productTo, specValue } from "../ly";
import { slotPhoto } from "../ly-photos";
import { catalogueRoute, percentOff } from "../../kalio/kalio-catalog";
import { journalPage, journalRoute, postRoute } from "../../kalio/pages/kalio-journal";
import { currentCurrency } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";

/* A post is a case study when its title or its category says so ("Sample case study", "Case study: …"). */
const CASE = /case[\s-]?stud|portfolio|our work|client story/i;

export default {
  name: "NrHome",
  components: { LyCard },
  data: () => ({ ly, articles: [] }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    products() {
      return this.ly.products;
    },
    lead() {
      const d = String(this.shop?.description || "").trim();
      return d || t("nr.home.lead", "Design, engineering and care for websites, stores and web apps, sold as clear packages you can order today.");
    },
    newest() {
      return [...this.products].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id)[0] || null;
    },
    rows() {
      void currentCurrency();
      return this.ly.cats
        .map((c) => {
          const ps = bySells(inCat(c.id));
          return { c, ps, min: ps.length ? Math.min(...ps.map((p) => priceView(this.shop, p).now)) : 0 };
        })
        .filter((r) => r.ps.length);
    },
    minPrice() {
      void currentCurrency();
      return this.products.length ? Math.min(...this.products.map((p) => priceView(this.shop, p).now)) : 0;
    },
    offMax() {
      const offs = this.products.map((p) => percentOff(this.shop, p)).filter((x) => x > 0);
      return offs.length ? Math.max(...offs) : 0;
    },
    names() {
      return this.products.slice(0, 16).map((p) => p.title);
    },
    picks() {
      const list = mixed(bySells(this.products.filter((p) => Number(p.quantity) !== 0)));
      /* full rows only: six (3 × 2), four, else what there is (one to three fill one row) */
      return list.slice(0, list.length >= 6 ? 6 : list.length >= 4 ? 4 : list.length);
    },
    stack() {
      const seen = new Map();
      for (const p of this.products) {
        for (const w of String(specValue(p, "Tech stack") || "").split(/[,;·/|]+|\s+or\s+|\s+and\s+|\s+&\s+/i)) {
          const k = w.trim();
          if (k && k.length < 24 && !seen.has(k.toLowerCase())) seen.set(k.toLowerCase(), k);
        }
      }
      const all = [...seen.values()];
      const n = [12, 8, 6, 4].find((k) => all.length >= k) || 0;
      return all.slice(0, n);
    },
    work() {
      return this.articles.filter((b) => CASE.test(String(b.title || "")) || CASE.test(String(b.category?.title || b.category_title || ""))).slice(0, 4);
    },
    posts() {
      const ids = new Set(this.work.map((b) => b.id));
      /* the latest four that are not in Selected work; fewer than four: case studies fill the row (the owner's rule:
         a row is built from the live count and never leaves a column empty) */
      const rest = this.articles.filter((b) => !ids.has(b.id));
      return rest.concat(this.articles.filter((b) => ids.has(b.id))).slice(0, 4);
    },
    band() {
      return slotPhoto("band");
    },
    steps() {
      return [
        [t("nr.home.s1", "Discover"), t("nr.home.s1p", "We read your brief, ask the hard questions and agree on scope before any code.")],
        [t("nr.home.s2", "Design"), t("nr.home.s2p", "Flows, wireframes and a clickable prototype you can test and sign off.")],
        [t("nr.home.s3", "Build"), t("nr.home.s3p", "Short sprints with code review, a staging link and a demo at every step.")],
        [t("nr.home.s4", "Launch"), t("nr.home.s4p", "Go-live, monitoring and a plan for what comes next.")],
      ];
    },
    contactTo() {
      return { name: window.$storefront.routes.SHOP_CONTACT_US };
    },
    shopTo() {
      return catalogueRoute(); // All services (sort=newest opens the listing; an empty query is the home itself)
    },
    blogTo() {
      return journalRoute();
    },
  },
  created() {
    loadDm();
  },
  mounted() {
    journalPage({ page: 1, limit: 24 })
      .then(({ articles }) => {
        this.articles = (articles || []).slice().sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
      })
      .catch(() => (this.articles = []));
  },
  methods: {
    t,
    money,
    catTo,
    catTitle,
    productTo,
    postRoute,
    fmtDate,
    postImg(b) {
      return b?.image ? window.CDN.GET_SHOP_IMAGE_PATH(b.image, null) : null;
    },
    workPhoto(i) {
      return slotPhoto("work-" + ((i % 4) + 1)) || slotPhoto("band");
    },
  },
};
</script>
