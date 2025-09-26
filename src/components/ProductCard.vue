<template>
  <div class="card h-100 shadow-sm">
    <img 
      :src="getProductImage(product)" 
      class="card-img-top object-fit-cover" 
      alt="Product image"
      style="height: 250px; width: 100%; object-fit: contain; object-position: center; background-color: #f8f9fa;"
      @error="handleImageError"
    />
    <div class="card-body">
      <h5 class="card-title">{{ product.name }}</h5>
      <p class="card-text text-muted">{{ product.description }}</p>
      <p class="fw-bold">₱ {{ product.price }}</p>
    </div>
    <div class="card-footer border-top-0">
      <router-link
        v-if="!isAdmin"
        :to="{ name: 'ProductDetails', params: { id: product._id } }"
        class="btn btn-sm btn-primary w-100"
      >
        View Product
      </router-link>
      <!-- <button v-else class="btn btn-sm btn-warning w-100" @click="$emit('edit-product', product)">
        Edit Product
      </button> -->
    </div>
  </div>
</template>

<script setup>
// Import all images for existing products
import BandsImg from '../assets/images/Bands.png';
import DumbellsImg from '../assets/images/Dumbells.png';
import EarbudsImg from '../assets/images/Earbuds.png';
import GlovesImg from '../assets/images/Gloves.png';
import HeadbandImg from '../assets/images/Headband.png';
import LeggingsImg from '../assets/images/Leggings.png';
import ShirtImg from '../assets/images/Shirt.png';
import ShortsImg from '../assets/images/Shorts.png';
import TumblerImg from '../assets/images/Tumbler.png';
import YogaImg from '../assets/images/Yoga.png';
import WIP from "../assets/images/WIP.png";

defineProps({
  product: Object,
  isAdmin: Boolean
});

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
  event.target.src = WIP;
};
</script>