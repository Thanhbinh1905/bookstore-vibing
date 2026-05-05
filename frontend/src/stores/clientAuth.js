import { defineStore } from "pinia";
import { api } from "../api/client";

const tokenKey = "qbClientToken";
const userIdKey = "qbClientUserID";
const profileKey = "qbClientProfile";

const defaultProfile = {
  name: "Demo User",
  email: "user@qb-bookstore.local",
  phone: "+84 901 234 567",
  address: "12 Nguyen Hue, District 1, Ho Chi Minh City",
};

function readProfile() {
  try {
    return JSON.parse(window.localStorage.getItem(profileKey) || "null") || defaultProfile;
  } catch (_error) {
    return defaultProfile;
  }
}

export const useClientAuthStore = defineStore("clientAuth", {
  state: () => ({
    token: window.localStorage.getItem(tokenKey) || "",
    userId: window.localStorage.getItem(userIdKey) || "",
    profile: readProfile(),
    status: "idle",
    error: "",
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.userId),
  },
  actions: {
    persistSession({ token, id, email, profile }) {
      this.token = token;
      this.userId = id;
      this.profile = { ...this.profile, ...(profile || {}), email: profile?.email || email };
      window.localStorage.setItem(tokenKey, token);
      window.localStorage.setItem(userIdKey, id);
      window.localStorage.setItem(profileKey, JSON.stringify(this.profile));
    },
    async signIn(email, password) {
      this.status = "loading";
      this.error = "";
      try {
        const result = await api.signIn(email, password);
        this.persistSession({ token: result.token, id: result.id, email, profile: result.profile });
        this.status = "authenticated";
        return result;
      } catch (error) {
        this.error = error.message;
        this.status = "error";
        throw error;
      }
    },
    async signUp(name, email, password) {
      this.status = "loading";
      this.error = "";
      try {
        const result = await api.signUp(name, email, password);
        this.profile = { ...this.profile, name, email };
        window.localStorage.setItem(profileKey, JSON.stringify(this.profile));
        this.status = "idle";
        return result;
      } catch (error) {
        this.error = error.message;
        this.status = "error";
        throw error;
      }
    },
    persistProfile(profile) {
      this.profile = { ...this.profile, ...(profile || {}) };
      window.localStorage.setItem(profileKey, JSON.stringify(this.profile));
    },
    async loadProfile() {
      if (!this.token) return this.profile;
      const result = await api.getMyProfile(this.token);
      this.persistProfile(result.profile);
      return result.profile;
    },
    async updateProfile(profile) {
      this.status = "loading";
      this.error = "";
      try {
        const result = await api.updateMyProfile(this.token, profile);
        this.persistProfile(result.profile);
        this.status = "authenticated";
        return result.profile;
      } catch (error) {
        this.error = error.message;
        this.status = "error";
        throw error;
      }
    },
    async changePassword(currentPassword, newPassword) {
      this.status = "loading";
      this.error = "";
      try {
        const result = await api.changeMyPassword(this.token, currentPassword, newPassword);
        this.status = "authenticated";
        return result;
      } catch (error) {
        this.error = error.message;
        this.status = "error";
        throw error;
      }
    },
    signOut() {
      this.token = "";
      this.userId = "";
      this.profile = defaultProfile;
      this.status = "idle";
      this.error = "";
      window.localStorage.removeItem(tokenKey);
      window.localStorage.removeItem(userIdKey);
      window.localStorage.removeItem(profileKey);
    },
  },
});
