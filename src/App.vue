<template>
  <div id="app">
    <nav class="app-nav">
      <span class="app-nav__brand">LLM Benchmark</span>
      <div class="app-nav__links">
        <router-link to="/compare">Compare</router-link>
        <router-link to="/models">Models</router-link>
        <router-link to="/import">Import Run</router-link>
      </div>
    </nav>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style>
#app { min-height: 100vh; display: flex; flex-direction: column; }

.app-nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; height: 56px;
  background: var(--color-surface); border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow); position: sticky; top: 0; z-index: 10;
}
.app-nav__brand { font-weight: 700; font-size: 1rem; color: var(--color-text); }
.app-nav__links { display: flex; gap: 24px; }
.app-nav__links a { text-decoration: none; color: var(--color-muted); font-size: 0.9rem; font-weight: 500; }
.app-nav__links a.router-link-active { color: #3b82f6; border-bottom: 2px solid #3b82f6; padding-bottom: 2px; }
.app-main { flex: 1; padding: 24px; max-width: 1280px; margin: 0 auto; width: 100%; }
</style>
