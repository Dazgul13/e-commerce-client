<template>
  <div class="container my-5">
    <h2 class="mb-4 text-center text-primary">
      <i class="bi bi-box-seam me-2"></i> Our Products
    </h2>
    
    <!-- Loading -->
    <div v-if="isLoading" class="text-center my-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger text-center">
      {{ error }}
    </div>
    <!-- No products -->
    <div v-else-if="products.length === 0" class="alert alert-info text-center">
      No products available.
    </div>
    <!-- Products grid -->
    <div v-else class="row g-4">
      <div v-for="product in products" :key="product._id" class="col-md-4">
        <div class="card h-100 shadow-sm border-0">
          <img
            :src="getProductImage(product)"
            class="card-img-top object-fit-cover"
            alt="Product image"
            style="height: 250px; width: 100%; object-fit: contain; object-position: center; background-color: #f8f9fa;"
            @error="handleImageError"
          />
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">{{ product.name }}</h5>
            <p class="card-text text-muted">
              {{ product.description }}
            </p>
            <div class="mt-auto">
              <p class="fw-bold mb-2 text-primary">₱{{ product.price.toFixed(2) }}</p>
              
              <!-- Details button always visible -->
              <router-link 
                :to="{ name: 'ProductDetails', params: { id: product._id } }" 
                class="btn btn-primary w-100 mb-2"
              >
                Details
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api";
import { useGlobalStore } from "../stores/global";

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

const products = ref([]);
const isLoading = ref(true);
const error = ref(null);
const global = useGlobalStore();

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

  return imageMap[product.name] || WIP; // Use WIP as fallback
};

// Handle image loading errors
const handleImageError = (event) => {
  console.warn('Image failed to load:', event.target.src);
  // Set fallback image on error
  event.target.src = WIP;
};

// Fetch products
const fetchProducts = async () => {
  try {
    const { data } = await api.get("/products/active");
    products.value = data;
  } catch (err) {
    console.error("Failed to fetch products:", err);
    error.value = "Failed to load products.";
  } finally {
    isLoading.value = false;
  }
};

// Add to cart (requires login, non-admin)
const addToCart = async (productId, price) => {
  if (!global.user.token) {
    alert("Please log in to add products to your cart.");
    return;
  }
  try {
    await api.post("/cart/add-to-cart", { productId, price, quantity: 1 });
    alert("Product added to cart!");
  } catch (err) {
    console.error("Failed to add to cart:", err);
    alert("Could not add product to cart.");
  }
};

onMounted(fetchProducts);
</script>