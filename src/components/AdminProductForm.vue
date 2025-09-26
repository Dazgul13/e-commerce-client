<template>
  <div class="container my-5">
    <div class="row justify-content-center">
      <div class="col-md-8 col-lg-6">
        <div class="card shadow">
          <div class="card-header bg-primary text-white">
            <h4 class="mb-0">
              <i class="fas fa-box"></i>
              {{ isEdit ? "Edit Product" : "Add New Product" }}
            </h4>
          </div>
          
          <div class="card-body">
            <form @submit.prevent="submit">
              <!-- Product Name -->
              <div class="mb-3">
                <label class="form-label fw-bold">
                  <i class="fas fa-tag"></i> Product Name *
                </label>
                <input 
                  v-model="form.name" 
                  class="form-control" 
                  :class="{ 'is-invalid': errors.name }"
                  placeholder="Enter product name"
                  required 
                />
                <div v-if="errors.name" class="invalid-feedback">
                  {{ errors.name }}
                </div>
              </div>

              <!-- Description -->
              <div class="mb-3">
                <label class="form-label fw-bold">
                  <i class="fas fa-align-left"></i> Description *
                </label>
                <textarea 
                  v-model="form.description" 
                  class="form-control" 
                  :class="{ 'is-invalid': errors.description }"
                  rows="4"
                  placeholder="Enter product description"
                  required
                ></textarea>
                <div v-if="errors.description" class="invalid-feedback">
                  {{ errors.description }}
                </div>
                <div class="form-text">
                  {{ form.description.length }}/500 characters
                </div>
              </div>

              <!-- Price -->
              <div class="mb-3">
                <label class="form-label fw-bold">
                  <i class="fas fa-peso-sign"></i> Price *
                </label>
                <div class="input-group">
                  <span class="input-group-text">₱</span>
                  <input 
                    v-model="form.price" 
                    type="number" 
                    class="form-control" 
                    :class="{ 'is-invalid': errors.price }"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required 
                  />
                  <div v-if="errors.price" class="invalid-feedback">
                    {{ errors.price }}
                  </div>
                </div>
              </div>

              <!-- Image URL -->
              <div class="mb-3">
                <label class="form-label fw-bold">
                  <i class="fas fa-image"></i> Image URL
                </label>
                <input 
                  v-model="form.image" 
                  type="url" 
                  class="form-control" 
                  :class="{ 'is-invalid': errors.image }"
                  placeholder="https://example.com/image.jpg"
                />
                <div v-if="errors.image" class="invalid-feedback">
                  {{ errors.image }}
                </div>
                <div class="form-text">
                  Optional: Provide a URL for the product image
                </div>
              </div>

              <!-- Image Preview -->
              <div v-if="form.image" class="mb-3">
                <label class="form-label fw-bold">Preview</label>
                <div class="border rounded p-2">
                  <img 
                    :src="form.image" 
                    alt="Product Preview" 
                    class="img-thumbnail"
                    style="max-height: 200px; max-width: 100%;"
                    @error="imageError = true"
                    @load="imageError = false"
                  />
                  <div v-if="imageError" class="text-danger mt-2">
                    <i class="fas fa-exclamation-triangle"></i>
                    Unable to load image from this URL
                  </div>
                </div>
              </div>

              <!-- Form Actions -->
              <div class="d-flex gap-2 justify-content-end">
                <button 
                  type="button" 
                  class="btn btn-secondary" 
                  @click="goBack"
                >
                  <i class="fas fa-arrow-left"></i> Cancel
                </button>
                <button 
                  type="submit" 
                  class="btn btn-primary"
                  :disabled="isSubmitting"
                >
                  <i class="fas fa-spinner fa-spin" v-if="isSubmitting"></i>
                  <i class="fas fa-save" v-else></i>
                  {{ isSubmitting ? "Saving..." : (isEdit ? "Update Product" : "Create Product") }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "../api";
import { Notyf } from "notyf";

const router = useRouter();
const route = useRoute();
const notyf = new Notyf();

const props = defineProps({
  modelValue: Object,
  isEdit: Boolean
});

const emit = defineEmits(["save"]);

const form = reactive({
  name: "",
  description: "",
  price: 0,
  image: ""
});

const errors = ref({});
const isSubmitting = ref(false);
const imageError = ref(false);

watch(() => props.modelValue, (val) => {
  if (val) {
    form.name = val.name || "";
    form.description = val.description || "";
    form.price = val.price || 0;
    form.image = val.image || val.imageUrl || "";
  }
}, { immediate: true });

onMounted(async () => {
  if (route.params.id && !props.modelValue) {
    try {
      const { data } = await api.get(`/products/${route.params.id}`);
      form.name = data.name || "";
      form.description = data.description || "";
      form.price = data.price || 0;
      form.image = data.image || data.imageUrl || "";
    } catch (err) {
      console.error("Failed to fetch product:", err);
      notyf.error("Failed to load product data.");
      router.push("/admin/dashboard");
    }
  }
});

function validateForm() {
  errors.value = {};
  let isValid = true;

  if (!form.name.trim()) {
    errors.value.name = "Product name is required";
    isValid = false;
  } else if (form.name.length > 100) {
    errors.value.name = "Product name must be less than 100 characters";
    isValid = false;
  }

  if (!form.description.trim()) {
    errors.value.description = "Description is required";
    isValid = false;
  } else if (form.description.length > 500) {
    errors.value.description = "Description must be less than 500 characters";
    isValid = false;
  }

  if (!form.price || form.price <= 0) {
    errors.value.price = "Price must be greater than 0";
    isValid = false;
  }

  if (form.image && !isValidUrl(form.image)) {
    errors.value.image = "Please enter a valid URL";
    isValid = false;
  }

  return isValid;
}

function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

async function submit() {
  if (!validateForm()) return;
  isSubmitting.value = true;

  try {
    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: parseFloat(form.price),
      imageUrl: form.image.trim()
    };

    if (props.isEdit || route.params.id) {
      const productId = route.params.id || props.modelValue?._id;
      await api.patch(`/products/${productId}/update`, productData);
      notyf.success("Product updated successfully!");
    } else {
      await api.post("/products", productData);
      notyf.success("Product created successfully!");
    }

    emit("save", productData);
    router.push("/admin/dashboard");

  } catch (err) {
    console.error("❌ Failed to save product:", err);
    notyf.error("Failed to save product. Please try again.");
  } finally {
    isSubmitting.value = false;
  }
}

function goBack() {
  router.push("/admin/dashboard");
}


</script>

<style scoped>
.card {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}

.form-control:focus {
  border-color: #0d6efd;
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}

.btn {
  transition: all 0.2s ease-in-out;
}

.img-thumbnail {
  border: 2px solid #dee2e6;
}

.input-group-text {
  background-color: #f8f9fa;
  border-color: #ced4da;
}
</style>