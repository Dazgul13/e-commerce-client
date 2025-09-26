<template>
  <div class="home-container">
    <!-- ✅ Hero Section -->
    <section class="hero">
      <div class="container">
        <h1 class="hero-title">
        <i class="bi bi-rocket-takeoff-fill me-2"></i>ActivGears</h1>
        <h2>Elevate Your Fitness Journey</h2>
        <p class="hero-subtitle">
          Discover premium activewear and accessories for your active lifestyle
        </p>
        <router-link to="/products" class="btn btn-primary btn-lg">
          Shop Now
        </router-link>
      </div>
    </section>

    <!-- ✅ Featured Products -->
    <!-- Make the featured products grid into a carousel -->
    <section class="featured-products container my-5">
      <h2 class="section-title mb-4">Featured Products</h2>
      <div class="row g-4">
        <div
          class="col-md-4"
          v-for="product in featuredProducts"
          :key="product._id"
        >
          <ProductCard
            :product="product"
            :isAdmin="global.user.isAdmin"
            @add-to-cart="addToCart"
            @edit-product="openEdit(product)"
          />
        </div>
      </div>
    </section>

    <!-- ✅ Call to Action Section -->
    <section class="cta-section">
      <div class="container text-center">
        <h2 class="cta-title"><i class="bi bi-strava"></i> Join Our Fitness Community</h2>
        <p class="cta-text">Get exclusive offers, sales, fitness tips, and more!</p>
        <!-- 👇 changed to router-link for navigation -->
        <router-link to="/register" class="btn btn-primary btn-lg">
          Sign Up Now!
        </router-link>
      </div>
    </section>

    <!-- Modal for Admin Edit -->
    <div class="modal fade" id="editModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content p-3">
          <AdminProductForm
            :modelValue="selectedProduct"
            :isEdit="true"
            @save="updateProduct"
          />
        </div>
      </div>
    </div>
  </div>
  <!-- ADD More Cards here with the Pros of using the app -->
  <footer>
    <div style="text-align: center; padding: 20px;">
        <p>&copy; 2025 ActivGears LTD. All rights reserved.</p>
        <div style="margin-top: 10px;">
            <a href="https://www.facebook.com/" target="blank" style="margin: 0 10px;"><i class="bi bi-facebook"></i></a>
            <a href="https://www.instagram.com/" target="blank" style="margin: 0 10px;"><i class="bi bi-instagram"></i></a>
            <a href="https://x.com/" target="blank" style="margin: 0 10px;"><i class="bi bi-twitter"></i></a>
            <a href="https://www.tiktok.com/en/" target="blank" style="margin: 0 10px;"><i class="bi bi-tiktok"></i></a>
        </div>
    </div>
</footer>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import api from "../api";
import { useGlobalStore } from "../stores/global";
import ProductCard from "../components/ProductCard.vue";
import AdminProductForm from "../components/AdminProductForm.vue";

const global = useGlobalStore();
const products = ref([]);
const selectedProduct = ref(null);

const featuredProducts = computed(() => products.value.slice(0, 3));

async function fetchProducts() {
  const { data } = await api.get("/products/active");
  products.value = data;
}

// (optional: re-enable cart/edit functionality later if needed)
// function addToCart(product) {...}
// function openEdit(product) {...}
// function updateProduct(product) {...}

onMounted(fetchProducts);
</script>

<style scoped>
.home-container {
  color: floralwhite;
}

/* ✅ Hero Section */
.hero {
  background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
    url("https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80");
  background-size: cover;
  background-position: center;
  color: var(--white);
  padding: 100px 0;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--primary-gradient);
  opacity: 0.7;
  z-index: -1;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.hero-subtitle {
  font-size: 1.5rem;
  margin-bottom: 2rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.4);
}

/* ✅ Featured Section */
.section-title {
  color: var(--white);
  font-weight: 700;
  text-align: center;
  margin-bottom: 2rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

/* ✅ Call to Action Section */
.cta-section {
  background: linear-gradient(
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.2)
  );
  backdrop-filter: blur(10px);
  color: var(--white);
  padding: 80px 0;
  margin-top: 5rem;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.1);
}

.cta-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.cta-text {
  font-size: 1.2rem;
  margin-bottom: 2rem;
}

/* ✅ Responsive Fixes */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .hero-subtitle {
    font-size: 1.2rem;
  }

  .cta-title {
    font-size: 2rem;
  }
}
</style>
