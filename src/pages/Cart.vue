<template>
  <div class="container my-5">
    <h3 class="mb-4 text-center checkout-title">Your Shopping Cart</h3>

    <!-- Empty cart -->
    <div v-if="cart.cartItems.length === 0" class="alert alert-warning">
      Your cart is empty.
    </div>

    <!-- Cart table -->
    <div v-else class="table-responsive glass-card p-4 rounded shadow-lg">
      <table class="table glass-table align-middle mb-0">
        <thead>
          <tr>
            <th class="text-light">Name</th>
            <th class="text-light">Price</th>
            <th class="text-center text-light">Quantity</th>
            <th class="text-light">Subtotal</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="item in cart.cartItems"
            :key="item.productId._id || item.productId"
          >
            <td>
              <router-link
                :to="`/products/${item.productId._id || item.productId}`"
                class="text-decoration-none fw-semibold text-info"
              >
                {{ item.productData?.name || "Loading..." }}
              </router-link>
            </td>
            <td>₱{{ getItemPrice(item) }}</td>
            <td class="text-center">
              <button
                class="btn btn-sm btn-light me-2"
                @click="updateQuantity(item.productId._id || item.productId, item.quantity - 1)"
                :disabled="item.quantity <= 1"
              >-</button>
              <span class="mx-2 fw-bold">{{ item.quantity }}</span>
              <button
                class="btn btn-sm btn-light"
                @click="updateQuantity(item.productId._id || item.productId, item.quantity + 1)"
              >+</button>
            </td>
            <td>₱{{ item.subtotal }}</td>
            <td>
              <button
                class="btn btn-sm btn-danger"
                @click="removeFromCart(item.productId._id || item.productId)"
              >
                Remove
              </button>
            </td>
          </tr>
        </tbody>

        <!-- Checkout + Total -->
        <tfoot>
          <tr>
            <td colspan="3">
              <button class="btn btn-primary" @click="checkout">Checkout</button>
              <button class="btn btn-danger ms-2" @click="clearCart">Clear Cart</button>
            </td>
            <td colspan="2" class="fw-bold text-start checkout-total">
              Total: ₱{{ cart.totalPrice }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted, computed } from "vue";
import api from "../api";
import { Notyf } from "notyf";

const notyf = new Notyf();

const cart = reactive({ cartItems: [], totalPrice: 0 });

const totalItems = computed(() =>
  cart.cartItems.reduce((total, item) => total + item.quantity, 0)
);

function getItemPrice(item) {
  if (item.productId && item.productId.price) {
    return item.productId.price;
  }
  return item.subtotal / item.quantity;
}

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
    notyf.error("Failed to load cart.");
  }
}

async function updateQuantity(productId, newQuantity) {
  if (newQuantity < 1) return;

  try {
    await api.patch(
      "/cart/update-cart-quantity",
      { productId, newQuantity },
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    notyf.success("Cart updated!");
    fetchCart();
  } catch (error) {
    console.error("❌ Error updating quantity:", error);
    notyf.error("Failed to update quantity.");
  }
}

async function removeFromCart(productId) {
  try {
    await api.patch(
      `/cart/${productId}/remove-from-cart`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    notyf.success("Item removed from cart");
    fetchCart();
  } catch (error) {
    console.error("❌ Error removing from cart:", error);
    notyf.error("Failed to remove item.");
  }
}

async function clearCart() {
  try {
    await api.put(
      "/cart/clear-cart",
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    cart.cartItems = [];
    cart.totalPrice = 0;
    notyf.success("Cart cleared!");
  } catch (error) {
    console.error("❌ Error clearing cart:", error);
    notyf.error("Failed to clear cart.");
  }
}

async function checkout() {
  try {
    await api.post(
      "/orders/checkout",
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    notyf.success("Order placed successfully!");
    fetchCart();
  } catch (error) {
    console.error("❌ Error during checkout:", error);
    notyf.error("Checkout failed.");
  }
}

onMounted(fetchCart);

defineExpose({ fetchCart, totalItems });
</script>

<style scoped>
/* ✅ Match Checkout glass effect */
.glass-card {
  background: rgba(0, 0, 0, 0.55);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8f9fa;
}

/* ✅ Table styling inside glass card */
.glass-table th,
.glass-table td {
  background: rgba(0, 0, 0, 0.4) !important;
  color: #f8f9fa !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
}

.checkout-title,
.checkout-total {
  color: #ffffff !important;
  font-weight: 700;
}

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
