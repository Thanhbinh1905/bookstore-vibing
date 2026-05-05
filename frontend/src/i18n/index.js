import { createI18n } from "vue-i18n";

const messages = {
  vi: {
    app: {
      name: "QB BookStore",
      clientSubtitle: "Nhà sách kỹ thuật chọn lọc",
      adminSubtitle: "Trung tâm vận hành",
    },
  },
};

export const i18n = createI18n({
  legacy: false,
  locale: "vi",
  fallbackLocale: "vi",
  messages,
});
