<template>
	<nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
		<div class="container">
			<!-- Brand -->
			<router-link class="navbar-brand fw-bold" to="/">
				<i class="bi bi-rocket-takeoff-fill me-2"></i> ActivGears
			</router-link>

			<!-- Collapse toggle -->
			<button
				class="navbar-toggler"
				type="button"
				data-bs-toggle="collapse"
				data-bs-target="#navbarNav"
			>
				<span class="navbar-toggler-icon"></span>
			</button>

			<!-- Nav links -->
			<div class="collapse navbar-collapse" id="navbarNav">
				<ul class="navbar-nav ms-auto">
					<!-- Public -->
					<li class="nav-item" v-if="!global.user.token">
						<router-link class="nav-link" to="/login">
							<i class="bi bi-box-arrow-in-right me-1"></i> Login
						</router-link>
					</li>
					<li class="nav-item" v-if="!global.user.token">
						<router-link class="nav-link" to="/register">
							<i class="bi bi-person-plus me-1"></i> Register
						</router-link>
					</li>
					<li class="nav-item">
						<router-link class="nav-link" to="/products">
							<i class="bi bi-box-seam me-1"></i> Products
						</router-link>
					</li>

					<!-- User Authenticated (non-admin) -->
					<template v-if="global.user.token && !global.user.isAdmin">
						<li class="nav-item">
							<router-link class="nav-link" to="/cart">
								<i class="bi bi-cart4 me-1"></i> Cart
							</router-link>
						</li>
						<li class="nav-item">
							<router-link class="nav-link" to="/checkout">
								<i class="bi bi-credit-card me-1"></i> Checkout
							</router-link>
						</li>
						<li class="nav-item">
							<router-link class="nav-link" to="/order-history">
								<i class="bi bi-clock-history me-1"></i> Order History
							</router-link>
						</li>
					</template>

					<!-- Admin-only -->
					<template v-if="global.user.token && global.user.isAdmin">
						<li class="nav-item">
							<router-link class="nav-link" to="/admin">
								<i class="bi bi-speedometer2 me-1"></i> Admin Dashboard
							</router-link>
						</li>
						<li class="nav-item">
							<router-link class="nav-link" to="/orders">
								<i class="bi bi-receipt me-1"></i> Manage Orders
							</router-link>
						</li>
					</template>

					<!-- Logout -->
					<li class="nav-item" v-if="global.user.token">
						<router-link class="nav-link text-danger fw-semibold" to="/logout">
							<i class="bi bi-box-arrow-left me-1"></i> Logout
						</router-link>
					</li>
				</ul>
			</div>
		</div>
	</nav>
</template>

<script setup>
import { useGlobalStore } from "../stores/global";


const global = useGlobalStore();

</script>