<template>
  <form @submit.prevent="handleRegister" class="d-flex flex-column gap-3">
    <div>
      <label class="form-label fw-semibold">First Name:</label>
      <input
      v-model="firstName"
      type="text"
      class="form-control"
      placeholder="Enter your First Name"
      required
      />
    </div>

    <div>
      <label class="form-label fw-semibold">Last Name:</label>
      <input
      v-model="lastName"
      type="text"
      class="form-control"
      placeholder="Enter your Last Name"
      required
      />
    </div>

    <div>
      <label class="form-label fw-semibold">Email:</label>
      <input
      v-model="email"
      type="email"
      class="form-control"
      placeholder="Enter your Email"
      required />
    </div>

    <div>
      <label class="form-label fw-semibold">Mobile Number:</label>
      <input
      v-model="mobileNo"
      type="text"
      class="form-control"
      placeholder="Enter your 11 digit mobile number"
      required
      />
      <small v-if="mobileError" class="text-danger">{{ mobileError }}</small>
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

    <div>
      <label class="form-label fw-semibold">Verify Password:</label>
      <input
      v-model="confirmPassword"
      type="password"
      class="form-control"
      placeholder="Verify your password"
      required
      />
      <small v-if="confirmError" class="text-danger">{{ confirmError }}</small>
    </div>

    <button
    type="submit"
    class="w-100 py-2 fw-semibold"
    :class="{
      'btn btn-danger opacity-50': !isFormValid,   // faded red button
      'btn btn-primary': isFormValid               // normal primary button
    }"
    :disabled="isLoading || !isFormValid"
    >
    {{ !isFormValid ? "Please enter your registration details" : (isLoading ? "Registering..." : "Register") }}
  </button>

<!-- ✅ Extra text below the button -->
    <p class="text-center mt-3">
      Already have an account?
      <router-link to="/login" class="fw-semibold text-decoration-none">Click here</router-link> to login.
    </p>
</form>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import api from "../api";
import { useGlobalStore } from "../stores/global";
import { Notyf } from "notyf";

const router = useRouter();
const global = useGlobalStore();
const notyf = new Notyf();

const firstName = ref("");
const lastName = ref("");
const email = ref("");
const mobileNo = ref("");
const password = ref("");
const confirmPassword = ref("");

const isLoading = ref(false);
const mobileError = ref(null);
const passwordError = ref(null);
const confirmError = ref(null);

const validateForm = () => {
  mobileError.value = null;
  passwordError.value = null;
  confirmError.value = null;

  if (!/^\d{11}$/.test(mobileNo.value)) {
    mobileError.value = "Mobile number must be exactly 11 digits.";
    return false;
  }
  if (password.value.length < 8) {
    passwordError.value = "Password must be at least 8 characters.";
    return false;
  }
  if (password.value !== confirmPassword.value) {
    confirmError.value = "Passwords do not match.";
    return false;
  }
  return true;
};

const isFormValid = computed(() => {
  return (
    firstName.value.trim() &&
    lastName.value.trim() &&
    email.value.trim() &&
    mobileNo.value.trim() &&
    password.value.trim() &&
    confirmPassword.value.trim()
  );
});

const handleRegister = async () => {
  if (!validateForm()) return;

  isLoading.value = true;

  try {
    const { data } = await api.post("/users/register", {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      mobileNo: mobileNo.value,
      password: password.value,
    });

    if (data.message === "User registered successfully") {
      notyf.success("Registration successful! Please log in.");
      router.push("/login");
    } else {
      notyf.error(data.message || "Registration failed. Please try again.");
    }
  } catch (err) {
    notyf.error(err.response?.data?.message || "Failed to register.");
  } finally {
    isLoading.value = false;
  }
};
</script>
