// Global store for e-commerce platform
import { defineStore } from 'pinia';
import { reactive } from 'vue';
import api from '../api';

export const useGlobalStore = defineStore('global', () => {
  let user = reactive({
    token: localStorage.getItem('token'),
    email: null,
    isAdmin: null,
    firstName: null,
    lastName: null,
    mobileNo: null
  });

  // 🔑 Fetch and update user details
  async function getUserDetails(token) {
    if (!token) {
      clearUser();
      return;
    }

    try {
      const { data } = await api.get('/users/details', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      user.token = token;
      user.email = data.user.email;
      user.isAdmin = data.user.isAdmin;
      user.firstName = data.user.firstName;
      user.lastName = data.user.lastName;
      user.mobileNo = data.user.mobileNo;
    } catch (err) {
      const status = err.response?.status;
      console.error('❌ Failed to fetch user details:', err.response?.data || err.message);
      // Only log out on 401 (invalid/expired token). 
      // Network errors or server errors should NOT clear the session.
      if (status === 401 || status === 403) {
        logout();
      }
    }
  }

  // 🔑 Login helper: set token, fetch profile
  async function login(email, password) {
    try {
      const { data } = await api.post('/users/login', { email, password });

      if (data.access) {
        localStorage.setItem('token', data.access);
        await getUserDetails(data.access);
        return true;
      }

      return false;
    } catch (err) {
      console.error('❌ Login failed:', err.response?.data || err.message);
      return false;
    }
  }

  // 🔑 Register helper (optional, keeps consistency)
  async function register(payload) {
    try {
      const { data } = await api.post('/users/register', payload);

      if (data.access) {
        localStorage.setItem('token', data.access);
        await getUserDetails(data.access);
        return true;
      }

      return false;
    } catch (err) {
      console.error('❌ Registration failed:', err.response?.data || err.message);
      return false;
    }
  }

  // 🔑 Logout helper: clear state + storage
  function logout() {
    localStorage.clear();
    clearUser();
  }

  // Reset user object
  function clearUser() {
    user.token = null;
    user.email = null;
    user.isAdmin = null;
    user.firstName = null;
    user.lastName = null;
    user.mobileNo = null;
  }

  return {
    user,
    getUserDetails,
    login,
    register, // ✅ exposed for RegisterForm.vue
    logout
  };
});
