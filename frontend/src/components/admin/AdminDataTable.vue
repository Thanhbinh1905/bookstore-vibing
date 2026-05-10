<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  searchable: { type: Boolean, default: true },
  pageSize: { type: Number, default: 8 },
});

const query = ref("");
const sortKey = ref(props.columns[0]?.key || "");
const sortDirection = ref("asc");
const page = ref(1);

const filteredRows = computed(() => {
  const text = query.value.trim().toLowerCase();
  const rows = text
    ? props.rows.filter((row) => JSON.stringify(row).toLowerCase().includes(text))
    : props.rows;
  return [...rows].sort((a, b) => {
    const column = props.columns.find((entry) => entry.key === sortKey.value);
    const left = a[sortKey.value];
    const right = b[sortKey.value];
    let result;
    if (column?.type === "number") {
      result = Number(left || 0) - Number(right || 0);
    } else if (column?.type === "date") {
      result = new Date(left || 0) - new Date(right || 0);
    } else {
      result = String(left ?? "").localeCompare(String(right ?? ""), "vi");
    }
    return sortDirection.value === "asc" ? result : -result;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / props.pageSize)));
const visibleRows = computed(() => filteredRows.value.slice((page.value - 1) * props.pageSize, page.value * props.pageSize));

function sortBy(key) {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc";
  } else {
    sortKey.value = key;
    sortDirection.value = "asc";
  }
}
</script>

<template>
  <div class="admin-table-wrap">
    <div v-if="searchable" class="table-toolbar">
      <input v-model="query" class="input" type="search" placeholder="Tìm kiếm trong bảng..." @input="page = 1" />
      <span>{{ filteredRows.length }} dòng</span>
    </div>

    <table class="admin-table">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.key" scope="col">
            <button type="button" @click="sortBy(column.key)">
              {{ column.label }} <span v-if="sortKey === column.key">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span>
            </button>
          </th>
          <th v-if="$slots.actions" scope="col">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in visibleRows" :key="row.id || row.email || row.title">
          <td v-for="column in columns" :key="column.key" :data-label="column.label">
            <slot :name="column.key" :row="row">{{ row[column.key] }}</slot>
          </td>
          <td v-if="$slots.actions" class="admin-table-actions-cell" data-label="Thao tác"><slot name="actions" :row="row" /></td>
        </tr>
      </tbody>
    </table>

    <div class="table-pagination">
      <button class="button ghost-button" type="button" :disabled="page === 1" @click="page -= 1">Trước</button>
      <span>Trang {{ page }} / {{ totalPages }}</span>
      <button class="button ghost-button" type="button" :disabled="page === totalPages" @click="page += 1">Sau</button>
    </div>
  </div>
</template>
