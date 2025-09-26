<template>
  <div class="container my-5">
    <div class="row justify-content-center">
      <div class="col-lg-10">
        <div class="glass-card p-4 rounded shadow-lg">
          <h3 class="mb-4 text-center checkout-title">
            <i class="bi bi-clock-history me-2"></i> Order History
          </h3>

          <!-- Loading -->
          <div v-if="isLoading" class="text-center my-4">
            <div class="spinner-border text-light" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>

          <!-- No orders -->
          <div v-else-if="orders.length === 0" class="alert alert-warning text-center">
            You have no past orders.
          </div>

          <!-- Orders table -->
          <div v-else class="table-responsive">
            <table class="table glass-table align-middle mb-0">
              <thead>
                <tr>
                  <th class="text-light">Order ID</th>
                  <th class="text-light">Date</th>
                  <th class="text-light">Status</th>
                  <th class="text-light">Total</th>
                  <th class="text-light">Items</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in orders" :key="order._id">
                  <td>{{ order._id }}</td>
                  <td>
                    {{ formatDate(order.orderedOn || order.createdAt || getDateFromObjectId(order._id)) }}
                  </td>
                  <td>
                    <span
                      class="badge"
                      :class="{
                        'bg-success text-white': order.status?.toLowerCase() === 'completed',
                        'bg-warning text-dark': order.status?.toLowerCase() === 'pending',
                        'bg-danger text-white': order.status?.toLowerCase() === 'cancelled'
                      }"
                    >
                      {{ order.status }}
                    </span>
                  </td>
                  <td>₱{{ order.totalPrice.toFixed(2) }}</td>
                  <td>
                    <ul class="mb-0">
                      <li v-for="item in order.items" :key="item.productId">
                        {{ item.productName }} (x{{ item.quantity }})
                      </li>
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api";

const orders = ref([]);
const isLoading = ref(true);

const fetchOrders = async () => {
  try {
    const { data } = await api.get("/orders/my-orders");
    orders.value = data.orders || [];
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    orders.value = [];
  } finally {
    isLoading.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return isNaN(date)
    ? "N/A"
    : date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const getDateFromObjectId = (objectId) => {
  if (!objectId) return null;
  const timestamp = parseInt(objectId.substring(0, 8), 16) * 1000;
  return new Date(timestamp);
};

onMounted(() => {
  fetchOrders();
});
</script>

<style scoped>
/* ✅ Glass background for card */
.glass-card {
  background: rgba(0, 0, 0, 0.55);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8f9fa;
}

/* ✅ Table inside glass */
.glass-table th,
.glass-table td {
  background: rgba(0, 0, 0, 0.4) !important;
  color: #f8f9fa !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
}

.checkout-title {
  color: #ffffff !important;
  font-weight: 700;
}
</style>
