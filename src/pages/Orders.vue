<template>
  <div class="container my-5">
    <h3 class="mb-4 text-center fw-bold checkout-title">📦 Manage Orders</h3>

    <!-- Empty orders -->
    <div v-if="orders.length === 0" class="alert alert-warning text-center">
      No orders yet.
    </div>

    <!-- Orders list -->
    <div v-else>
      <div
        v-for="order in orders"
        :key="order._id"
        class="glass-card mb-4 p-4 rounded shadow-lg"
      >
        <!-- Order header -->
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 class="mb-1 text-light">Order ID: {{ order._id }}</h5>
            <small class="text-light opacity-75">
              Total: <strong>₱{{ order.totalPrice }}</strong>
            </small>
          </div>
          <span class="badge fs-6 px-3 py-2" :class="getStatusClass(order.status)">
            {{ order.status }}
          </span>
        </div>

        <!-- Order body -->
        <div>
          <h6 class="fw-semibold mb-3 text-light">Items Ordered</h6>
          <ul class="list-group list-group-flush">
            <li
              v-for="item in order.productsOrdered"
              :key="item._id"
              class="list-group-item d-flex justify-content-between align-items-center glass-list"
            >
              <div>
                <!-- ✅ Show product ID + Product Name -->
                <strong>{{ item.productId?._id || item.productId }}</strong> - 
                {{ item.productData?.name || "Loading..." }}
                <small class="text-muted">(x{{ item.quantity }})</small>
              </div>
              <span class="fw-semibold">₱{{ item.subtotal }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api";
import { Notyf } from "notyf";

const notyf = new Notyf();
const orders = ref([]);

// Fetch orders and attach product details (same logic as Cart.vue)
async function fetchOrders() {
  try {
    const { data } = await api.get("/orders/all-orders", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });

    orders.value = data.orders || [];

    // Fetch product details for each order item
    for (let order of orders.value) {
      for (let item of order.productsOrdered) {
        try {
          const res = await api.get(`/products/${item.productId}`);
          item.productData = res.data;
        } catch (err) {
          console.error("❌ Could not fetch product details:", err);
        }
      }
    }
  } catch (err) {
    console.error("❌ Failed to fetch orders:", err);
    notyf.error("Failed to load orders");
  }
}

// Badge styling for statuses
function getStatusClass(status) {
  const classes = {
    pending: "bg-warning text-dark",
    confirmed: "bg-primary",
    completed: "bg-success",
  };
  return classes[status] || "bg-secondary";
}

onMounted(fetchOrders);
</script>

<style scoped>
/* ✅ Glass background for orders */
.glass-card {
  background: rgba(0, 0, 0, 0.55);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8f9fa;
}

/* ✅ Glass style for list items */
.glass-list {
  background: rgba(0, 0, 0, 0.4) !important;
  color: #f8f9fa !important;
  font-weight: 500;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
}

/* ✅ Title styling */
.checkout-title {
  color: #ffffff !important;
  font-weight: 700;
}
</style>
