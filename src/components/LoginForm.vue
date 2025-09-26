<template>
  <form @submit.prevent="handleLogin" class="d-flex flex-column gap-3">
    <div>
      <label class="form-label fw-semibold">Email:</label>
      <input
        v-model="email"
        type="email"
        class="form-control"
        placeholder="Enter your email"
        required
      />
    </div>

    <div>
      <label class="form-label fw-semibold">Password:</label>
      <input
        v-model="password"
        type="password"
        class="form-control"
        placeholder="Enter your password"
        required
      />
      <small v-if="passwordError" class="text-danger">{{ passwordError }}</small>
    </div>

    <button
      type="submit"
      class="btn btn-primary w-100 py-2 fw-semibold"
      :disabled="isLoading"
    >
      {{ isLoading ? "Logging in..." : "Login" }}
    </button>

    <!-- ✅ Extra text below the button -->
    <p class="text-center mt-3">
      Don't have an account yet?
      <router-link to="/register" class="fw-semibold text-decoration-none">Click here</router-link> to register.
    </p>
  </form>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global";
import { Notyf } from "notyf";

const router = useRouter();
const global = useGlobalStore();
const notyf = new Notyf();

const email = ref("");
const password = ref("");
const isLoading = ref(false);
const passwordError = ref(null);

const validateForm = () => {
  passwordError.value = null;
  if (password.value.length < 8) {
    passwordError.value = "Password must be at least 8 characters.";
    return false;
  }
  return true;
};

const handleLogin = async () => {
  if (!validateForm()) return;

  isLoading.value = true;
  const success = await global.login(email.value, password.value);
  isLoading.value = false;

  if (success) {
    notyf.success("Login successful!");
    router.push("/");
  } else {
    notyf.error("Invalid email or password.");
  }
};
</script>
