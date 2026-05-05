import { defineStore } from "pinia";

const storageKey = "qb-theme";

function getPreferredTheme() {
  const saved = window.localStorage.getItem(storageKey);
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export const useThemeStore = defineStore("theme", {
  state: () => ({
    mode: "light",
  }),
  getters: {
    isDark: (state) => state.mode === "dark",
  },
  actions: {
    initialize() {
      this.mode = getPreferredTheme();
      this.applyTheme();
    },
    toggle() {
      this.mode = this.mode === "dark" ? "light" : "dark";
      window.localStorage.setItem(storageKey, this.mode);
      this.applyTheme();
    },
    applyTheme() {
      document.documentElement.dataset.theme = this.mode;
      document.documentElement.style.colorScheme = this.mode;
    },
  },
});
