<template>
  <div class="container my-5">
    <div class="row justify-content-center">
      <div class="col-md-6">
        <div class="card shadow-sm border-0">
          <div class="card-body p-4">
            <h3 class="mb-4 text-center text-primary">
              <i class="bi bi-person-plus me-2"></i> Register
            </h3>

            <!-- Import and render RegisterForm -->
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import RegisterForm from "../components/RegisterForm.vue";
</script>