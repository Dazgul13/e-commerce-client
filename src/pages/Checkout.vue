<template>
  <div class="container my-5">
    <h3 class="mb-4 checkout-title">Checkout</h3>

    <!-- Empty cart -->
    <div v-if="cart.cartItems.length === 0" class="alert alert-warning">
      Your cart is empty. <router-link to="/cart">Go to cart</router-link>
    </div>

    <!-- Cart summary -->
    <div v-else class="glass-card p-4 rounded shadow-lg">
      <ul class="list-group mb-3">
        <li
          v-for="item in cart.cartItems"
          :key="item.productId._id || item.productId"
          class="list-group-item d-flex justify-content-between"
        >
          <span>
            {{ item.productData?.name || "Loading..." }} (x{{ item.quantity }})
          </span>
          <span>₱ {{ item.subtotal }}</span>
        </li>
      </ul>

      <h5 class="mb-3 checkout-total">Total: ₱ {{ cart.totalPrice }}</h5>

      <button
        class="btn btn-primary w-100"
        @click="placeOrder"
        :disabled="loading"
      >
        {{ loading ? "Placing Order..." : "Confirm & Place Order" }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";
import api from "../api";
import { useRouter } from "vue-router";

const cart = reactive({ cartItems: [], totalPrice: 0 });
const loading = ref(false);
const router = useRouter();

async function fetchCart() {
  try {
    const { data } = await api.get("/cart/get-cart", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });

    cart.cartItems = data.cart.cartItems || [];
    cart.totalPrice = data.cart.totalPrice || 0;

    for (let item of cart.cartItems) {
      try {
        const res = await api.get(`/products/${item.productId}`);
        item.productData = res.data;
      } catch (err) {
        console.error("❌ Could not fetch product details", err);
      }
    }
  } catch (error) {
    console.error("❌ Error fetching cart:", error);
  }
}

async function placeOrder() {
  loading.value = true;
  try {
    await api.post(
      "/orders/checkout",
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    alert("Order placed successfully!");
    router.push("/order-history");
  } finally {
    loading.value = false;
  }
}

onMounted(fetchCart);
</script>

<style scoped>
.glass-card {
  background: rgba(0, 0, 0, 0.55); /* darker glass */
  border-radius: 12px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8f9fa; /* light text */
}

/* ✅ List items with glass effect */
.list-group-item {
  background: rgba(0, 0, 0, 0.4) !important;
  color: #f8f9fa !important;
  font-weight: 500;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
}

/* ✅ Make Total stand out */
.checkout-title,
.checkout-total {
  color: #ffffff !important;
  font-weight: 700;
}

/* Buttons should pop against dark bg */
.btn-primary {
  background: #00b4d8;
  border-color: #00a2c7;
  color: #fff;
}

.btn-primary:hover {
  background: #0096c7;
  border-color: #0077b6;
}
</style>

