<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"

import canvascraftLogo from "../assets/icons/canvascraft.svg"
import githubIcon from "../assets/icons/github.svg?raw"
import linkedinIcon from "../assets/icons/linkedin.svg?raw"
import mailIcon from "../assets/icons/mail.svg?raw"
import mapPinIcon from "../assets/icons/map-pin.svg?raw"
import npmIcon from "../assets/icons/npm.svg?raw"
import { site } from "../site/site"

const navItems = [
  { label: "Journal", to: "/", prefixes: ["/journal/", "/tags/"] },
  { label: "Sketches", to: "/sketches", prefixes: ["/sketches/"] },
  { label: "Projects", to: "/projects", prefixes: ["/projects/", "/games/"] },
  { label: "Resume", to: "/resume" },
]

const links = [
  { label: "Sarajevo", icon: mapPinIcon },
  { label: site.email, icon: mailIcon, href: `mailto:${site.email}` },
  { label: "/ vujovic", icon: githubIcon, href: "https://github.com/Vujovic" },
  { label: "/ in / njegos", icon: linkedinIcon, href: "https://www.linkedin.com/in/njegos" },
  { label: "/ ~vujovic", icon: npmIcon, href: "https://www.npmjs.com/~vujovic" },
]

const route = useRoute()
const activeIndex = computed(() =>
  navItems.findIndex(
    (item) =>
      item.to === route.path || item.prefixes?.some((prefix) => route.path.startsWith(prefix)),
  ),
)
</script>

<template>
  <aside class="sidebar">
    <RouterLink to="/" class="profile">
      <div class="avatar">
        <img src="/avatar.jpg" :alt="site.name" width="96" height="96" />
      </div>
      <p class="name">{{ site.name }}</p>
      <p class="role">Developer</p>
    </RouterLink>
    <nav class="nav">
      <span class="nav-indicator" :class="{ hidden: activeIndex === -1 }" aria-hidden="true" />
      <RouterLink
        v-for="(item, index) in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-link"
        :class="{ active: index === activeIndex }"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
    <div class="footer">
      <a
        href="https://canvascraft.njegos.dev"
        class="project"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img :src="canvascraftLogo" alt="" width="32" height="32" />
        canvascraft
      </a>
      <ul class="links">
        <li v-for="link in links" :key="link.label">
          <a
            :href="link.href"
            :target="link.href?.startsWith('http') ? '_blank' : undefined"
            :rel="link.href?.startsWith('http') ? 'noopener noreferrer' : undefined"
            class="link"
          >
            <span class="link-icon" aria-hidden="true" v-html="link.icon" />
            {{ link.label }}
          </a>
        </li>
      </ul>
    </div>
  </aside>
</template>

<style scoped>
@property --indicator-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 90deg;
}

@property --project-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 90deg;
}

.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: var(--space-6) var(--space-4);
  border-right: 1px solid var(--color-border);
}

.profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}

.avatar {
  position: relative;
  isolation: isolate;
  padding: 3px;
}

.avatar::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: 50%;
  background: var(--gradient-ring);
  transition: transform 1.2s ease;
}

.avatar:hover::before {
  transform: rotate(120deg);
  transition-duration: 0.6s;
}

.avatar img {
  display: block;
  border: 4px solid var(--color-bg);
  border-radius: 50%;
}

.name {
  margin-top: var(--space-4);
  color: var(--color-heading);
  font-weight: 600;
}

.role {
  font-size: 0.875rem;
}

.nav {
  position: relative;
  display: grid;
  gap: var(--space-2);
  padding-top: var(--space-6);
}

.nav-indicator {
  position: absolute;
  inset: 0;
  grid-area: 1 / 1 / 2 / 2;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: linear-gradient(var(--indicator-angle), var(--gradient-red), var(--gradient-blue))
    border-box;
  mask:
    linear-gradient(#000 0 0) padding-box exclude,
    linear-gradient(#000 0 0);
  transform: translateY(calc(v-bind(activeIndex) * (100% + var(--space-2))));
  transition:
    transform 0.3s ease,
    opacity 0.2s ease,
    --indicator-angle 1.2s ease;
  pointer-events: none;
}

.nav:has(.active:hover) .nav-indicator {
  --indicator-angle: 210deg;
  transition:
    transform 0.3s ease,
    opacity 0.2s ease,
    --indicator-angle 0.6s ease;
}

.nav-indicator.hidden {
  opacity: 0;
}

.nav-link {
  padding: var(--space-1) var(--space-2);
  border: 1px solid transparent;
  font-size: 0.875rem;
  text-align: center;
  transition: color 0.2s ease;
}

.nav-link:hover,
.nav-link.active {
  color: var(--color-heading);
}

.footer {
  margin-top: auto;
}

.project {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  padding: var(--space-2);
  font-family: var(--font-prose);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-heading);
}

.project::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: linear-gradient(var(--project-angle), #11edf8, #1b8f67) border-box;
  mask:
    linear-gradient(#000 0 0) padding-box exclude,
    linear-gradient(#000 0 0);
  transition: --project-angle 1.2s ease;
  pointer-events: none;
}

.project:hover::before {
  --project-angle: 210deg;
  transition-duration: 0.6s;
}

.links {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
  list-style: none;
  font-size: 0.75rem;
}

.link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  transition: color 0.2s ease;
}

.link[href]:hover {
  color: var(--color-heading);
}

.link-icon {
  display: flex;
  flex-shrink: 0;
  width: 0.875rem;
  height: 0.875rem;
}

.link-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

@media (max-width: 48rem) {
  .sidebar {
    display: contents;
  }

  .profile {
    margin: var(--space-4) var(--space-4) 0;
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--space-4);
    align-items: center;
    padding-bottom: var(--space-4);
    text-align: left;
  }

  .avatar {
    grid-row: span 2;
  }

  .avatar img {
    width: 3.5rem;
    height: auto;
  }

  .name {
    align-self: end;
    margin-top: 0;
  }

  .role {
    align-self: start;
  }

  .nav {
    grid-template-columns: repeat(4, 1fr);
    padding: var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  .nav-indicator {
    transform: translateX(calc(v-bind(activeIndex) * (100% + var(--space-2))));
  }

  .footer {
    order: 1;
    padding: var(--space-4);
    border-top: 1px solid var(--color-border);
  }

  .project {
    margin-bottom: var(--space-3);
  }

  .links {
    flex-flow: row wrap;
    justify-content: center;
    gap: var(--space-2) var(--space-4);
    padding-top: var(--space-3);
  }
}

@media print {
  .sidebar {
    display: none;
  }
}
</style>
