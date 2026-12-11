<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"

import { site } from "../site"

useSeoMeta({
  title: `Resume · ${site.name}`,
  ogTitle: `Resume · ${site.name}`,
  description: `Resume of ${site.name}, software developer in Sarajevo.`,
  ogDescription: `Resume of ${site.name}, software developer in Sarajevo.`,
})

const start = new Date(2017, 8)
const now = new Date()
const years = now.getFullYear() - start.getFullYear() - (now.getMonth() < start.getMonth() ? 1 : 0)

const contacts = [
  { label: "Sarajevo, Bosnia and Herzegovina" },
  { label: "hello@njegos.dev", href: "mailto:hello@njegos.dev" },
]

const jobs = [
  {
    title: "Software Developer",
    company: "OSB Engineering & IT",
    dates: "Jan 2022 – present",
    place: "Sarajevo",
    summary:
      "Building modern, usability-driven web applications for enterprise clients across Germany.",
  },
  {
    title: "Freelance Software Developer",
    company: "njegos.dev",
    dates: "Sep 2017 – present",
    summary:
      "End-to-end work for clients in almost every industry: branding, UI and UX design, websites, web apps and online stores, through to deployment and maintenance.",
  },
  {
    title: "Development and Design Consultant",
    company: "The Tulip",
    dates: "Mar 2018 – Dec 2019",
    place: "Shenzhen, China",
    summary: "Designed and built WeChat mini apps for clients in China.",
  },
  {
    title: "Software Developer",
    company: "Codegliders",
    dates: "Nov 2017 – Mar 2018",
    place: "Shenzhen, China",
    summary: "Built promotional sites for startups launching crowdfunding campaigns.",
  },
]

const packages = ["@canvascraft/core", "@canvascraft/vue", "@canvascraft/panel"]

const skills = [
  { label: "Languages", value: "TypeScript, Go, C++" },
  {
    label: "Frameworks",
    value: "Vue, Nuxt, React, Next.js, Svelte, SolidJS, Node.js, Express, NestJS",
  },
  { label: "Databases", value: "PostgreSQL, MySQL, SQLite, MongoDB, Redis" },
  { label: "Graphics", value: "Canvas 2D, WebGL" },
  {
    label: "Design",
    value:
      "UI and UX design for web, mobile and desktop apps, and graphic design, in Figma, Framer, Illustrator, Photoshop and After Effects",
  },
]

const languages = [
  { label: "Bosnian / Croatian / Serbian", value: "Native" },
  { label: "English", value: "Full professional" },
]

const links = [
  { label: "GitHub", value: "github.com/Vujovic", href: "https://github.com/Vujovic" },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/njegos",
    href: "https://www.linkedin.com/in/njegos",
  },
  { label: "Website", value: "njegos.dev", href: "https://njegos.dev" },
]

function print() {
  window.print()
}
</script>

<template>
  <article class="resume">
    <header class="header">
      <div class="title-row">
        <h1 class="name">Njegoš Vujović</h1>
        <button type="button" class="print" @click="print">Print</button>
      </div>
      <p class="role">Software Developer</p>
      <ul class="contacts">
        <li v-for="contact in contacts" :key="contact.label">
          <a v-if="contact.href" :href="contact.href" class="contact-link">{{ contact.label }}</a>
          <template v-else>{{ contact.label }}</template>
        </li>
      </ul>
    </header>
    <section class="section">
      <h2 class="section-title">Summary</h2>
      <p class="text">
        Software developer with {{ years }} years of professional experience building web products,
        from design to production. Full time at OSB Engineering &amp; IT since 2022, building
        modern, usability-driven web applications for enterprise clients. In my own time I build
        open source tools, most recently canvascraft, a creative coding library in TypeScript with
        Vue bindings.
      </p>
    </section>
    <section class="section">
      <h2 class="section-title">Experience</h2>
      <ul class="entries">
        <li v-for="job in jobs" :key="job.company">
          <h3 class="entry-title">{{ job.title }}, {{ job.company }}</h3>
          <p class="entry-meta">
            {{ job.dates }}<template v-if="job.place"> · {{ job.place }}</template>
          </p>
          <p class="text">{{ job.summary }}</p>
        </li>
      </ul>
    </section>
    <section class="section">
      <h2 class="section-title">Open source</h2>
      <ul class="entries">
        <li>
          <h3 class="entry-title">
            <a href="https://canvascraft.njegos.dev" class="entry-link">canvascraft</a>
          </h3>
          <p class="entry-meta">{{ packages.join(" · ") }}</p>
          <p class="text">
            Creative coding in TypeScript, with animation loops, typed params with undo, seeded
            randomness and noise, and export to PNG, SVG and GIF.
          </p>
        </li>
      </ul>
    </section>
    <section class="section">
      <h2 class="section-title">Skills</h2>
      <dl class="pairs">
        <template v-for="skill in skills" :key="skill.label">
          <dt class="pair-label">{{ skill.label }}</dt>
          <dd class="text">{{ skill.value }}</dd>
        </template>
      </dl>
    </section>
    <section class="section">
      <h2 class="section-title">Languages</h2>
      <dl class="pairs">
        <template v-for="language in languages" :key="language.label">
          <dt class="pair-label">{{ language.label }}</dt>
          <dd class="text">{{ language.value }}</dd>
        </template>
      </dl>
    </section>
    <section class="section">
      <h2 class="section-title">Links</h2>
      <dl class="pairs">
        <template v-for="link in links" :key="link.label">
          <dt class="pair-label">{{ link.label }}</dt>
          <dd class="text">
            <a :href="link.href" class="contact-link">{{ link.value }}</a>
          </dd>
        </template>
      </dl>
    </section>
  </article>
</template>

<style scoped>
.resume {
  max-width: 65ch;
}

.header {
  padding-bottom: var(--space-8);
  border-bottom: 1px solid var(--color-border);
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.print {
  padding: var(--space-1) var(--space-3);
  font: inherit;
  font-size: 0.875rem;
  color: inherit;
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  cursor: pointer;
  transition:
    color 0.3s,
    border-color 0.3s;
}

.print:hover {
  color: var(--color-accent);
  border-color: var(--color-accent);
}

@media print {
  .print {
    display: none;
  }

  .resume {
    font-family: var(--font-prose);
  }

  .section {
    break-inside: avoid;
  }
}

.name {
  font-size: 2rem;
}

.role {
  margin-top: var(--space-1);
  font-size: 1.125rem;
  color: var(--color-accent);
}

.contacts {
  list-style: none;
  display: grid;
  gap: var(--space-1);
  margin-top: var(--space-4);
  font-size: 0.875rem;
}

.contact-link {
  transition: color 0.3s;
}

.contact-link:hover {
  color: var(--color-accent);
}
.section {
  padding: var(--space-8) 0;
  border-bottom: 1px solid var(--color-border);
}

.section-title {
  margin-bottom: var(--space-4);
  font-size: 1.125rem;
}

.text {
  font-family: var(--font-prose);
  line-height: 1.75;
}
.entries {
  list-style: none;
  display: grid;
  gap: var(--space-6);
}

.entry-title {
  font-size: 1rem;
}

.entry-meta {
  margin: var(--space-1) 0 var(--space-2);
  font-size: 0.875rem;
}
.entry-link {
  transition: color 0.3s;
}

.entry-link:hover {
  color: var(--color-accent);
}
.pairs {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--space-2) var(--space-6);
}

.pair-label {
  color: var(--color-heading);
  font-weight: 600;
  line-height: 1.75;
}
</style>
