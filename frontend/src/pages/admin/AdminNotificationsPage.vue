<script setup>
import { onMounted } from "vue";
import { RouterLink } from "vue-router";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const operations = useAdminOperationsStore();
onMounted(() => operations.load());
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Ưu tiên xử lý</p>
      <h1>Việc cần theo dõi hôm nay</h1>
      <p>Các đơn mới và sản phẩm sắp hết hàng được gom lại để đội vận hành xử lý nhanh hơn.</p>
    </div>
    <div class="alert-list">
      <article v-for="alert in operations.notifications" :key="alert.id" class="alert-card action-alert-card">
        <div class="alert-card-heading">
          <span class="status-chip" :class="alert.priority === 'high' ? 'danger-chip' : 'warning-chip'">{{ alert.type }}</span>
          <small>{{ alert.priority === 'high' ? 'Ưu tiên cao' : 'Cần theo dõi' }}</small>
        </div>
        <h3>{{ alert.title }}</h3>
        <p>{{ alert.message }}</p>
        <RouterLink v-if="alert.actionTo" class="button ghost-button" :to="alert.actionTo">{{ alert.actionLabel || 'Xem chi tiết' }}</RouterLink>
      </article>
      <div v-if="!operations.notifications.length" class="panel empty-panel"><h2>Không có việc gấp.</h2><p>Tồn kho và đơn hàng đang trong trạng thái ổn định.</p></div>
    </div>
  </section>
</template>
