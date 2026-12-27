<script setup lang="ts">
import { useHead, useSeoMeta } from "@unhead/vue"
import { useRoute } from "vue-router"

import Sidebar from "./components/Sidebar.vue"
import { site } from "./site/site"

const route = useRoute()
const url = () => `${site.url}${route.path}`

useHead({ link: [{ rel: "canonical", href: url }] })

useSeoMeta({
  description: site.description,
  ogSiteName: site.name,
  ogLocale: site.locale,
  ogType: "website",
  ogUrl: url,
  twitterCard: "summary_large_image",
  ogImage: {
    url: `${site.url}/posters/og.png`,
    width: 1200,
    height: 630,
    alt: site.name,
  },
})
</script>

<template>
  <div class="shell">
    <Sidebar />
    <main class="content" :class="{ wide: /^\/(sketches|games)\//.test(route.path) }">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: 13rem minmax(0, 1fr);
  min-height: 100vh;
}

.content {
  width: 100%;
  max-width: 44rem;
  margin: 0 auto;
  padding: var(--space-12) var(--space-8);
}

.content.wide {
  display: flex;
  flex-direction: column;
  max-width: none;
}

@media (max-width: 48rem) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto 1fr auto;
  }

  .content {
    padding: var(--space-8) var(--space-4);
  }
}

@media print {
  .shell {
    display: block;
    min-height: 0;
  }

  .content {
    max-width: none;
    padding: 15mm 18mm;
    box-decoration-break: clone;
  }
}
</style>
