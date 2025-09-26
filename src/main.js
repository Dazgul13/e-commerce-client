// Bootstrap & styles
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap/dist/js/bootstrap.min.js';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './assets/main.css';
import 'notyf/notyf.min.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { useGlobalStore } from './stores/global';

// Import Pages
import Home from './pages/Home.vue';
import Login from './pages/Login.vue';
import Register from './pages/Register.vue';
import Logout from './pages/Logout.vue';
import Cart from './pages/Cart.vue';
import Checkout from './pages/Checkout.vue';
import OrderHistory from './pages/OrderHistory.vue';
import Orders from './pages/Orders.vue';
import AdminDashboard from './pages/AdminDashboard.vue';
import ProductsPage from './pages/ProductsPage.vue';

// Import Admin Components
import AdminProductForm from './components/AdminProductForm.vue';

// ✅ Router Setup
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home
    },
    { 
      path: '/products',
      name: 'Products',
      component: ProductsPage },
    { 
      path: '/products/:id', 
      name: 'ProductDetails',
      component: () => import('./pages/ProductDetails.vue'), 
      props: true 
    },
    { 
      path: '/login',
      name: 'Login',
      component: Login 
    },
    { 
      path: '/register',
      name: 'Register',
      component: Register 
    },
    { 
      path: '/logout',
      name: 'Logout',
      component: Logout 
    },
    { 
      path: '/cart',
      name: 'Cart',
      component: Cart,
      meta: { requiresAuth: true } 
    },
    { 
      path: '/checkout',
      name: 'Checkout',
      component: Checkout,
      meta: { requiresAuth: true } 
    },
    { 
      path: '/order-history',
      name: 'OrderHistory',
      component: OrderHistory,
      meta: { requiresAuth: true } 
    },
    
    // Admin-only pages
    { path: '/orders',
    name: 'Orders',
    component: Orders,
    meta: { requiresAdmin: true } 
    },

    { path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAdmin: true } 

    },
    
    // ✅ NEW: Admin Product Management Routes
    { 
      path: '/admin/dashboard', 
      name: 'AdminDashboardAlt', 
      component: AdminDashboard, 
      meta: { requiresAdmin: true } 
    },
    { 
      path: '/admin/products/add', 
      name: 'AddProduct', 
      component: AdminProductForm, 
      meta: { requiresAdmin: true } 
    },
    { 
      path: '/admin/products/edit/:id', 
      name: 'EditProduct', 
      component: AdminProductForm, 
      props: { isEdit: true }, 
      meta: { requiresAdmin: true } 
    },
    
    // ✅ Catch-all route (redirect unknown paths to Home)
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

// ✅ Route Guards
router.beforeEach(async (to, from, next) => {
  const store = useGlobalStore();
  
  // If token exists but user details aren't loaded, fetch them
  if (store.user.token && !store.user.email) {
    try {
      await store.getUserDetails(store.user.token);
    } catch (err) {
      console.error("❌ Failed to fetch user details:", err.response?.data || err.message);
      store.logout(); // clear invalid token
      return next('/login');
    }
  }
  
  // Protect auth routes
  if (to.meta.requiresAuth && !store.user.token) {
    return next('/login');
  }
  
  // Protect admin-only routes
  if (to.meta.requiresAdmin && !store.user.isAdmin) {
    return next('/');
  }
  
  next();
});

// ✅ Create & Mount App
const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#app');