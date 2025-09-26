<template>
  <div class="container my-5">
    <h2 class="mb-4 text-center">Admin Dashboard</h2>

    <!-- Add Product + Manage Orders Section -->
    <div class="mb-5 text-center">
      <div class="d-inline-flex gap-2">
        <button class="btn btn-success" @click="goToAddProduct">
          <i class="fas fa-plus"></i> Add New Product
        </button>
        <button class="btn btn-primary" @click="goToOrders">
          <i class="fas fa-list"></i> Show User Orders
        </button>
      </div>
    </div>

    <!-- Products Grid -->
    <div v-if="products.length > 0" class="row g-4">
      <div v-for="product in products" :key="product._id" class="col-md-6 col-lg-4">
        <div class="card h-100 shadow-sm" :class="{ 'opacity-75': !product.isActive }">
          <!-- Always render an image (getProductImage returns either remote or local fallback) -->
          <img
            :src="getProductImage(product)"
            class="card-img-top object-fit-cover"
            alt="Product Image"
            style="height: 200px; object-fit: contain; object-position: center; background-color: #f8f9fa;"
            @error="handleImageError"
          />

          <!-- Status Badge for Archived Products -->
          <div v-if="!product.isActive" class="position-absolute top-0 end-0 m-2">
            <span class="badge bg-secondary">Archived</span>
          </div>

          <div class="card-body">
            <h5 class="card-title">{{ product.name }}</h5>
            <p class="card-text text-muted">{{ truncateText(product.description, 80) }}</p>
            <p class="fw-bold text-success">₱{{ formatPrice(product.price) }}</p>
          </div>

          <div class="card-footer bg-white border-top-0">
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-primary flex-fill" @click="editProduct(product)">
                <i class="fas fa-edit"></i> Update
              </button>

              <button
                v-if="product.isActive"
                class="btn btn-sm btn-warning flex-fill"
                @click="confirmArchive(product)"
              >
                <i class="fas fa-archive"></i> Disable
              </button>

              <button
                v-else
                class="btn btn-sm btn-success flex-fill"
                @click="activateProduct(product._id)"
                :disabled="isActivating"
              >
                <i v-if="isActivating" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-undo"></i>
                {{ isActivating ? 'Activating...' : 'Activate' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-5">
      <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
      <h5 class="text-muted">No products found</h5>
      <p class="text-muted">Start by adding your first product</p>
    </div>



    <!-- Archive Confirmation Modal -->
    <div v-if="showArchiveModal" class="modal d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirm Disable</h5>
            <button type="button" class="btn-close" @click="closeArchiveModal"></button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to disable "<strong>{{ productToArchive?.name }}</strong>"?</p>
            <p class="text-muted">The product will be hidden from customers but can be reactivated later.</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeArchiveModal">Cancel</button>
            <button type="button" class="btn btn-warning" @click="archiveProduct" :disabled="isArchiving">
              <i v-if="isArchiving" class="fas fa-spinner fa-spin"></i>
              {{ isArchiving ? 'Archiving...' : 'Archive Product' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../api";
import { Notyf } from "notyf";

// local product images (same as ProductsPage.vue)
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

const notyf = new Notyf();
const router = useRouter();
const products = ref([]);
const orders = ref([]);
const productToArchive = ref(null);
const showArchiveModal = ref(false);
const isArchiving = ref(false);
const isActivating = ref(false);

// image helper (returns remote url OR local mapped image)
const getProductImage = (product) => {
  if (product && product.image && product.image.trim() !== "") {
    return product.image;
  }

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

  return imageMap[product?.name] || WIP;
};

// single image error handler (no duplicate)
function handleImageError(event) {
  // fallback to a known local image if remote fails
  try {
    event.target.src = WIP;
  } catch (e) {
    // ignore if target missing
    console.warn("handleImageError fallback failed", e);
  }
}

// fetch products
async function fetchProducts() {
  try {
    const { data } = await api.get("/products/all");
    products.value = data || [];
  } catch (err) {
    console.error("❌ Failed to load products:", err);
    notyf.error("Failed to load products.");
    products.value = [];
  }
}

// fetch orders (be defensive about returned shape)
async function fetchOrders() {
  try {
    const { data } = await api.get("/orders/all-orders");
    orders.value = data?.orders ?? data ?? [];
  } catch (err) {
    console.error("❌ Failed to load orders:", err);
    notyf.error("Failed to load orders.");
    orders.value = [];
  }
}

function goToAddProduct() {
  router.push("/admin/products/add");
}

function editProduct(product) {
  router.push(`/admin/products/edit/${product._id}`);
}

function confirmArchive(product) {
  productToArchive.value = product;
  showArchiveModal.value = true;
}

function closeArchiveModal() {
  showArchiveModal.value = false;
  productToArchive.value = null;
}

async function archiveProduct() {
  if (!productToArchive.value) return;
  isArchiving.value = true;
  try {
    await api.patch(`/products/${productToArchive.value._id}/archive`);
    notyf.success("Product archived successfully!");
    await fetchProducts();
    closeArchiveModal();
  } catch (err) {
    console.error("❌ Failed to archive product:", err);
    notyf.error("Failed to archive product.");
  } finally {
    isArchiving.value = false;
  }
}

async function activateProduct(productId) {
  isActivating.value = true;
  try {
    await api.patch(`/products/${productId}/activate`);
    notyf.success("Product activated successfully!");
    await fetchProducts();
  } catch (err) {
    console.error("❌ Failed to activate product:", err);
    notyf.error("Failed to activate product.");
  } finally {
    isActivating.value = false;
  }
}

async function updateOrder(orderId, status) {
  try {
    await api.patch(`/orders/${orderId}/status`, { status });
    notyf.success(`Order ${status} successfully!`);
    await fetchOrders();
  } catch (err) {
    console.error("❌ Failed to update order:", err);
    notyf.error("Failed to update order.");
  }
}

function truncateText(text, maxLength) {
  if (!text) return "";
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price || 0);
}

function formatDate(dateString) {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status) {
  const classes = {
    pending: "bg-warning text-dark",
    accepted: "bg-success",
    rejected: "bg-danger",
    completed: "bg-info text-dark",
  };
  return classes[status] || "bg-secondary";
}

function goToOrders() {
  router.push("/orders");
}

onMounted(() => {
  fetchProducts();
  fetchOrders();
});
</script>

<style scoped>
.card {
  transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}
.btn {
  transition: all 0.2s ease-in-out;
}
.text-success {
  color: #198754 !important;
}
.opacity-75 {
  opacity: 0.75;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.fa-spin {
  animation: spin 1s linear infinite;
}
.modal {
  z-index: 1050;
}
</style>
