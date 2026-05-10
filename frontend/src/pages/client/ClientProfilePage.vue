<script setup>
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

onMounted(() => {
  router.replace({
    name: "client-books",
    query: { ...route.query, account: "profile" },
  });
});
</script>

<template>
  <section class="client-page narrow-page">
    <div class="panel form-stack">
      <p class="eyebrow">Tài khoản</p>
      <h2>Đang chuyển sang popup hồ sơ</h2>
      <p>Trung tâm tài khoản độc lập đã được rút gọn. QB BookStore đang mở popup hồ sơ mới ngay trên storefront cho bạn.</p>
    </div>
  </section>
</template>
