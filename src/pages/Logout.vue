<template>
  <div class="container my-5 text-center">
    <div class="card shadow-sm border-0 mx-auto" style="max-width: 400px">
      <div class="card-body p-4">
        <h3 class="mb-3 text-danger">
          <i class="bi bi-box-arrow-left me-2"></i> Logging out...
        </h3>
        <p class="text-muted">Please wait while we clear your session.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global";
import { Notyf } from "notyf";

const router = useRouter();
const global = useGlobalStore();
const notyf = new Notyf();

onMounted(() => {
  global.logout();
  notyf.success("Logged out successfully!");
  router.push("/login");
});
</script>
