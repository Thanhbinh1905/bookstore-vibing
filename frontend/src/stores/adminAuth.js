import { defineStore } from "pinia";
import { api } from "../api/client";

const tokenKey = "qbAdminToken";
const adminIdKey = "qbAdminID";
const roleKey = "qbAdminRole";
const permissionsKey = "qbAdminPermissions";

export const useAdminAuthStore = defineStore("adminAuth", {
  state: () => ({
    token: window.localStorage.getItem(tokenKey) || "",
    adminId: window.localStorage.getItem(adminIdKey) || "",
    role: window.localStorage.getItem(roleKey) || "Owner",
    permissions: JSON.parse(window.localStorage.getItem(permissionsKey) || "[]"),
    status: "idle",
    error: "",
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.adminId),
    hasPermission: (state) => (permission) => state.permissions.includes("*") || state.permissions.includes(permission),
  },
  actions: {
    async signIn(email, password) {
      this.status = "loading";
      this.error = "";
      try {
        const result = await api.adminSignIn(email, password);
        this.token = result.token;
        this.adminId = result.id;
        this.role = result.role || "Owner";
        this.permissions = result.permissions || ["*"];
        window.localStorage.setItem(tokenKey, result.token);
        window.localStorage.setItem(adminIdKey, result.id);
        window.localStorage.setItem(roleKey, this.role);
        window.localStorage.setItem(permissionsKey, JSON.stringify(this.permissions));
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
      this.adminId = "";
      this.role = "Owner";
      this.permissions = [];
      this.status = "idle";
      this.error = "";
      window.localStorage.removeItem(tokenKey);
      window.localStorage.removeItem(adminIdKey);
      window.localStorage.removeItem(roleKey);
      window.localStorage.removeItem(permissionsKey);
    },
  },
});
