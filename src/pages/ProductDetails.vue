<template>
  <div class="container my-5" v-if="product">
    <div class="row">
      <div class="col-md-6">
        <img 
          :src="getProductImage(product)" 
          alt="Product image" 
          class="img-fluid rounded shadow-sm" 
          style="width: 100%; height: 400px; object-fit: contain; object-position: center; background-color: #f8f9fa;"
          @error="handleImageError"
        />
      </div>
      <div class="col-md-6">
        <h2>{{ product.name }}</h2>
        <p class="text-muted">{{ product.description }}</p>
        <h4 class="text-primary">₱{{ product.price.toFixed(2) }}</h4>
        <!-- Quantity stepper (only for non-admin users) -->
        <div class="mb-3" v-if="global.user.token && !global.user.isAdmin">
          <label class="form-label fw-bold">Quantity</label>
          <div class="input-group" style="max-width: 200px;">
            <button 
              class="btn btn-dark" 
              type="button" 
              @click="decreaseQuantity"
            >
              -
            </button>
            <input 
              type="text" 
              class="form-control text-center" 
              v-model="quantity" 
              readonly
            />
            <button 
              class="btn btn-dark" 
              type="button" 
              @click="increaseQuantity"
            >
              +
            </button>
          </div>
        </div>
        <!-- Add to Cart (only for non-admin users) -->
        <button 
          v-if="global.user.token && !global.user.isAdmin"
          class="btn btn-primary w-100" 
          @click="addToCart"
        >
          <i class="bi bi-cart-plus me-1"></i> Add to Cart
        </button>
        <!-- Admin message -->
        <div v-else-if="global.user.isAdmin" class="alert alert-info text-center mt-3">
          Admin accounts cannot add products to the cart.
        </div>
      </div>
    </div>
  </div>
  <!-- Loading / Error -->
  <div v-else-if="isLoading" class="text-center my-5">
    <div class="spinner-border text-primary"></div>
  </div>
  <div v-else-if="error" class="alert alert-danger">{{ error }}</div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import api from "../api";
import { useGlobalStore } from "../stores/global";
import { Notyf } from "notyf";

// Import all images for existing products
import BandsImg from "../assets/images/Bands.png";
import DumbellsImg from "../assets/images/Dumbells.png";
import EarbudsImg from "../assets/images/Earbuds.png";
import GlovesImg from "../assets/images/Gloves.png";
import HeadbandImg from "../assets/images/Headband.png";
import LeggingsImg from "../assets/images/Leggings.png";
import ShirtImg from "../assets/images/Shirt.png";
import ShortsImg from "../assets/images/Shorts.png";
import TumblerImg from "../assets/images/Tumbler.png";
import YogaImg from "../assets/images/Yoga.png";
import WIP from "../assets/images/WIP.png";

const route = useRoute();
const global = useGlobalStore();
const notyf = new Notyf();

const product = ref(null);
const isLoading = ref(true);
const error = ref(null);
const quantity = ref(1);

// Function to get product image - handles both local images and URLs
const getProductImage = (product) => {
  // If product has an image URL from database, use it
  if (product.image && product.image.trim() !== '') {
    return product.image;
  }

  // Otherwise, fallback to local images based on product name
  const imageMap = {
    'FlexFit Performance Leggings': LeggingsImg,
    'AeroLite Running Shorts': ShortsImg,
    'PowerCore Compression Shirt': ShirtImg,
    'GripPro Workout Gloves': GlovesImg,
    'PulseBeat Wireless Earbuds': EarbudsImg,
    'CoreBalance Yoga Mat': YogaImg,
    'Titan Adjustable Dumbbells (Set of 2)': DumbellsImg,
    'HydraFlow Water Bottle (1L)': TumblerImg,
    'Endurance Resistance Bands Set': BandsImg,
    'Velocity Sports Headband': HeadbandImg
  };

  return imageMap[product.name] || WIP; // Use Bands as fallback
};

// Handle image loading errors
const handleImageError = (event) => {
  console.warn('Image failed to load:', event.target.src);
  // Set fallback image on error
  event.target.src = BandsImg;
};

async function fetchProduct() {
  try {
    const { data } = await api.get(`/products/${route.params.id}`);
    product.value = data;
  } catch (err) {
    error.value = "Failed to load product details.";
  } finally {
    isLoading.value = false;
  }
}

function decreaseQuantity() {
  if (quantity.value > 1) {
    quantity.value--;
  }
}

function increaseQuantity() {
  quantity.value++;
}

async function addToCart() {
  if (!global.user.token) {
    notyf.error("Please log in to add products to your cart.");
    return;
  }
  try {
    await api.post(
      "/cart/add-to-cart",
      {
        productId: product.value._id,
        price: product.value.price,
        quantity: quantity.value,
      },
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    notyf.success("Product added to cart!");
  } catch (err) {
    console.error("❌ Error adding to cart:", err);
    notyf.error("Could not add to cart.");
  }
}

onMounted(fetchProduct);
</script>