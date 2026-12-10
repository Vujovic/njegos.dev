<script setup lang="ts">
const navItems = [
  { label: "Journal", to: "/" },
  { label: "Sketches", to: "/sketches" },
  { label: "Resume", to: "resume" },
]
</script>

<template>
  <nav>
    <RouterLink v-for="item in navItems" :key="item.to" :to="item.to">
      {{ item.label }}
    </RouterLink>
  </nav>
</template>
