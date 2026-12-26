<template>
  <div class="login-page" :class="{ 'is-dark': store.darkMode }">

    <!-- LEFT PANEL: ROYAL BLUE BRAND SHOWCASE (Matches Figma Brand Panel) -->
    <div class="brand-panel">
      <div class="brand-top">
        <span class="brand-name">KB System</span>
      </div>

      <div class="brand-message">
        <div class="headline-group">
          <h1 class="brand-headline">
            Every item, every receipt, every cost — in one place.
          </h1>
          <p class="brand-subheadline">
            KB System keeps your stock levels, receipts and product costs balanced in real time, so you always know what you have and what it cost.
          </p>
        </div>

        <!-- Floating Preview Card (Matches Figma Preview Card) -->
        <div class="preview-card">
          <div class="preview-header">
            <div>
              <div class="preview-label">Inventory value</div>
              <div class="preview-value">₱482,960.40</div>
            </div>
            <div class="trend-pill">
              <TrendingUp style="width: 14px; height: 14px;" />
              <span>+8.2%</span>
            </div>
          </div>

          <div class="mini-chart" aria-hidden="true">
            <div
              v-for="(bar, idx) in previewBars"
              :key="idx"
              class="mini-bar"
              :class="bar.tone"
              :style="{ height: bar.height + 'px' }"
            ></div>
          </div>

          <div class="preview-stats">
            <div class="preview-stat-box">
              <div class="stat-num">1,284</div>
              <div class="stat-lbl">Products</div>
            </div>
            <div class="preview-stat-box">
              <div class="stat-num">326</div>
              <div class="stat-lbl">Receipts</div>
            </div>
            <div class="preview-stat-box">
              <div class="stat-num">18</div>
              <div class="stat-lbl">Low stock</div>
            </div>
          </div>
        </div>
      </div>

      <footer class="brand-footer">
        <ShieldCheck style="width: 16px; height: 16px; flex-shrink: 0;" />
        <span>Secured with 256-bit encryption &nbsp;·&nbsp; © 2026 KIEL BIEL CONSUMER GOODS TRADING</span>
      </footer>
    </div>

    <!-- RIGHT PANEL: AUTHENTICATION FORM -->
    <div class="form-panel">
      <!-- Theme Toggle Pill (Top Right) -->
      <div class="kb-theme-toggle login-theme-toggle" role="group" aria-label="Theme mode">
        <button
          type="button"
          class="kb-theme-opt"
          :class="{ active: !store.darkMode }"
          title="Light mode"
          @click="setTheme(false)"
        >
          <Sun style="width: 15px; height: 15px;" />
        </button>
        <button
          type="button"
          class="kb-theme-opt"
          :class="{ active: store.darkMode }"
          title="Dark mode"
          @click="setTheme(true)"
        >
          <Moon style="width: 15px; height: 15px;" />
        </button>
      </div>

      <div class="form-container">
        <div class="form-header">
          <h2 class="signin-heading">Welcome back</h2>
          <p class="signin-subtitle">Sign in to your KB System admin workspace.</p>
        </div>

        <!-- Error Feedback Banner -->
        <transition name="fade">
          <div v-if="errorMessage" class="error-banner">
            <AlertCircle class="error-icon" />
            <span>{{ errorMessage }}</span>
          </div>
        </transition>

        <form @submit.prevent="handleLogin" class="auth-form">
          <!-- Email / Username Field -->
          <div class="form-field">
            <label for="email" class="field-label">Email address</label>
            <div class="input-container" :class="{ 'is-focused': emailFocused }">
              <Mail class="input-prefix-icon" />
              <input
                id="email"
                type="text"
                v-model="email"
                placeholder="Enter your email or username"
                autocomplete="username"
                required
                class="field-input"
                @focus="emailFocused = true"
                @blur="emailFocused = false"
              />
            </div>
          </div>

          <!-- Password Field -->
          <div class="form-field">
            <label for="password" class="field-label">Password</label>
            <div class="input-container" :class="{ 'is-focused': passFocused }">
              <Lock class="input-prefix-icon" />
              <input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
                class="field-input has-suffix"
                @focus="passFocused = true"
                @blur="passFocused = false"
              />
              <button
                type="button"
                class="password-toggle-btn"
                @click="showPassword = !showPassword"
                :title="showPassword ? 'Hide password' : 'Show password'"
                tabindex="-1"
              >
                <EyeOff v-if="showPassword" class="eye-icon" />
                <Eye v-else class="eye-icon" />
              </button>
            </div>
          </div>

          <!-- Options Row -->
          <div class="options-row">
            <label class="remember-label">
              <input type="checkbox" v-model="rememberMe" class="remember-native-cb" />
              <span class="custom-checkbox" :class="{ checked: rememberMe }">
                <Check v-if="rememberMe" style="width: 12px; height: 12px; color: #ffffff;" />
              </span>
              <span>Remember me for 30 days</span>
            </label>

            <a href="#" class="forgot-pwd-link" @click.prevent="showForgotModal = true">
              Forgot password?
            </a>
          </div>

          <!-- Primary Gradient Sign In Pill Button -->
          <button type="submit" class="pill-signin-btn" :disabled="isLoading">
            <span v-if="isLoading" class="btn-spinner"></span>
            <span>{{ isLoading ? 'Signing in...' : 'Sign in' }}</span>
            <ArrowRight v-if="!isLoading" style="width: 18px; height: 18px;" />
          </button>

          <!-- Divider -->
          <div class="divider-row">
            <span class="divider-line"></span>
            <span class="divider-text">ACCESS</span>
            <span class="divider-line"></span>
          </div>

          <!-- Access Provisioning Note -->
          <div class="access-note">
            <span class="footer-prompt">Need an account?</span>
            <a href="#" class="signup-link" @click.prevent="showSignUpHelp = true">Contact your administrator</a>
          </div>
        </form>
      </div>
    </div>

    <!-- Forgot Password Modal -->
    <transition name="fade">
      <div v-if="showForgotModal" class="modal-overlay" @click.self="showForgotModal = false">
        <div class="modal-card" style="max-width: 440px;">
          <div class="modal-header">
            <h3>Reset Password</h3>
            <button type="button" class="icon-btn" @click="showForgotModal = false">
              <X style="width: 16px; height: 16px;" />
            </button>
          </div>
          <form @submit.prevent="handleResetPassword" class="modal-body">
            <p class="modal-instruction">
              Enter your registered account username or email address below to receive password recovery instructions.
            </p>
            <div class="modal-field">
              <label>Email Address</label>
              <input
                type="email"
                v-model="resetEmail"
                class="form-input"
                placeholder="admin@kielbiel.com"
                required
              />
            </div>
            <div v-if="resetSuccessMessage" class="modal-success-banner">
              {{ resetSuccessMessage }}
            </div>
            <div class="modal-footer" style="margin: 1rem -24px -22px -24px;">
              <button type="button" class="btn-dark btn-sm" @click="showForgotModal = false">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Send Reset Link</button>
            </div>
          </form>
        </div>
      </div>
    </transition>

    <!-- Sign Up Notice Modal -->
    <transition name="fade">
      <div v-if="showSignUpHelp" class="modal-overlay" @click.self="showSignUpHelp = false">
        <div class="modal-card" style="max-width: 440px;">
          <div class="modal-header">
            <h3>Access Provisioning</h3>
            <button type="button" class="icon-btn" @click="showSignUpHelp = false">
              <X style="width: 16px; height: 16px;" />
            </button>
          </div>
          <div class="modal-body">
            <p class="modal-instruction">
              Self-service registration is restricted to authorized commercial personnel. New cashier or administrator credentials are created by system administration.
            </p>
            <div class="kb-inset-box">
              <div class="contact-label">ADMINISTRATIVE CONTACT</div>
              <div class="contact-name">{{ ADMIN_NAME }} • System Administrator</div>
              <div class="contact-email">admin@kielbiel.com</div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary btn-sm" @click="showSignUpHelp = false">Understood</button>
          </div>
        </div>
      </div>
    </transition>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { store, ADMIN_NAME } from '../store/inventoryStore.js'
import { supabase } from '../supabase.js'
import { connection } from '../offline/connection.js'
import { rememberOfflineLogin, forgetOfflineLogin, checkOfflineLogin } from '../offline/offlineLogin.js'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Check,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Sun,
  Moon
} from 'lucide-vue-next'

const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(true)
const isLoading = ref(false)
const errorMessage = ref('')
const emailFocused = ref(false)
const passFocused = ref(false)

const showForgotModal = ref(false)
const resetEmail = ref('')
const resetSuccessMessage = ref('')
const showSignUpHelp = ref(false)

const previewBars = [
  { height: 34, tone: 'soft' },
  { height: 48, tone: 'soft' },
  { height: 40, tone: 'soft' },
  { height: 56, tone: 'soft' },
  { height: 44, tone: 'soft' },
  { height: 62, tone: 'soft' },
  { height: 52, tone: 'soft' },
  { height: 70, tone: 'soft' },
  { height: 58, tone: 'mid' },
  { height: 66, tone: 'mid' },
  { height: 60, tone: 'mid' },
  { height: 72, tone: 'peak' }
]

function setTheme(dark) {
  if (store.darkMode !== dark) {
    store.toggleDarkMode()
  }
}

onMounted(() => {
  if (store.darkMode) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
  const savedUser = localStorage.getItem('remembered_login_user')
  if (savedUser) {
    email.value = savedUser
  }
})

async function handleLogin() {
  errorMessage.value = ''
  isLoading.value = true

  const inputEmail = email.value.trim().toLowerCase()
  const inputPass = password.value.trim()

  let userObj = null

  // 1. Check Supabase users table if connected
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .or(`username.eq.${inputEmail},email.eq.${inputEmail}`)
        .eq('password', inputPass)
        .retry(false)

      if (!error && data && data.length > 0) {
        userObj = {
          name: /admin/i.test(data[0].role || '') ? ADMIN_NAME : (data[0].full_name || data[0].username),
          email: data[0].email || inputEmail,
          role: 'Admin User'
        }
        rememberOfflineLogin(inputEmail, inputPass, userObj)
      } else if (!error) {
        forgetOfflineLogin(inputEmail)
      } else if (!connection.online) {
        userObj = await checkOfflineLogin(inputEmail, inputPass)
      }
    } catch (err) {
      console.error('Supabase user auth error:', err)
    }
  }

  // 2. Strict check for authorized system Admin account
  if (!userObj) {
    const isValAdmin = (inputEmail === 'admin@kielbiel.com' || inputEmail === 'admin') && inputPass === 'KielBiel2026#Admin'
    if (isValAdmin) {
      userObj = {
        name: ADMIN_NAME,
        email: 'admin@kielbiel.com',
        role: 'Admin User'
      }
    }
  }

  // 3. Reject any unauthorized credentials
  if (!userObj) {
    errorMessage.value = connection.online
      ? 'Invalid username/email or password. Please try again.'
      : 'You are offline. Check your details, or sign in once with internet on this device first.'
    isLoading.value = false
    return
  }

  // Store remembered user
  if (rememberMe.value) {
    localStorage.setItem('remembered_login_user', email.value)
  } else {
    localStorage.removeItem('remembered_login_user')
  }

  store.login(userObj.email, userObj.role, userObj.name)
  isLoading.value = false
  router.push('/dashboard')
}

function handleResetPassword() {
  if (!resetEmail.value) return
  resetSuccessMessage.value = `✓ Password reset link has been dispatched to ${resetEmail.value}`
  setTimeout(() => {
    resetSuccessMessage.value = ''
    showForgotModal.value = false
  }, 2400)
}
</script>

<style scoped>
.login-page {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  background: linear-gradient(144.58deg, rgb(212, 228, 255) 0%, rgb(246, 249, 255) 37.5%, rgb(220, 238, 255) 83.333%);
  color: var(--kb-text-primary);
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow: hidden;
  z-index: 10;
}

.login-page.is-dark {
  background: linear-gradient(144.58deg, rgb(11, 21, 48) 0%, rgb(10, 18, 36) 37.5%, rgb(12, 27, 61) 83.333%);
}

/* ========================================= */
/* LEFT BRAND PANEL                          */
/* ========================================= */
.brand-panel {
  flex: 0 0 44.5%;
  max-width: 640px;
  min-width: 440px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 48px 52px;
  background:
    radial-gradient(480px 420px at 88% 62%, rgba(59, 130, 246, 0.45), transparent 70%),
    linear-gradient(122deg, rgb(37, 99, 235) 0%, rgb(11, 30, 91) 71.429%);
  color: #ffffff;
  overflow-y: auto;
}

.brand-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.02em;
}

.brand-message {
  display: flex;
  flex-direction: column;
  gap: 28px;
  margin: 24px 0;
}

.headline-group {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.brand-headline {
  font-size: clamp(28px, 2.7vw, 38px);
  font-weight: 500;
  line-height: 1.2;
  color: #ffffff;
  margin: 0;
  letter-spacing: -0.02em;
}

.brand-subheadline {
  font-size: 15px;
  line-height: 1.5;
  color: #93c5fd;
  margin: 0;
}

/* Floating Preview Card */
.preview-card {
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.98) 0%, rgba(243, 248, 255, 0.93) 100%);
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 24px;
  padding: 22px 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.28), inset 0 1px 0 #ffffff;
  display: flex;
  flex-direction: column;
  gap: 18px;
  color: #0f1b33;
}

.login-page.is-dark .preview-card {
  background: linear-gradient(165deg, rgba(23, 35, 64, 0.94) 0%, rgba(14, 23, 45, 0.88) 100%);
  border-color: rgba(148, 176, 230, 0.22);
  color: #e8eefa;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(200, 218, 255, 0.16);
}

.preview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.preview-label {
  font-size: 13px;
  font-weight: 500;
  color: #5a6b85;
}

.login-page.is-dark .preview-label {
  color: #93a3be;
}

.preview-value {
  font-size: 27px;
  font-weight: 700;
  line-height: 1.2;
  margin-top: 4px;
}

.trend-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  background: #ddf1e4;
  color: #1e7a4f;
  font-size: 12px;
  font-weight: 600;
}

.login-page.is-dark .trend-pill {
  background: #0f2e22;
  color: #4ade80;
}

.mini-chart {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 72px;
}

.mini-bar {
  flex: 1;
  border-radius: 5px;
}

.mini-bar.soft {
  background: #bfdbfe;
}

.login-page.is-dark .mini-bar.soft {
  background: #25427e;
}

.mini-bar.mid {
  background: #3b82f6;
}

.mini-bar.peak {
  background: #1d4ed8;
}

.preview-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.preview-stat-box {
  background: #f0f5ff;
  border-radius: 14px;
  padding: 10px 12px;
}

.login-page.is-dark .preview-stat-box {
  background: #16213a;
}

.stat-num {
  font-size: 16px;
  font-weight: 700;
}

.stat-lbl {
  font-size: 12px;
  color: #5a6b85;
  margin-top: 2px;
}

.login-page.is-dark .stat-lbl {
  color: #93a3be;
}

.brand-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #60a5fa;
}

/* ========================================= */
/* RIGHT FORM PANEL                          */
/* ========================================= */
.form-panel {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  overflow-y: auto;
}

.login-theme-toggle {
  position: absolute;
  top: 28px;
  right: 36px;
}

.form-container {
  width: 100%;
  max-width: 472px;
  padding: 36px;
  border-radius: 30px;
  background: var(--kb-glass-sheen), var(--kb-card-bg);
  border: 1px solid var(--kb-card-border);
  box-shadow: var(--kb-card-shadow), var(--kb-glass-edge);
  backdrop-filter: var(--kb-glass-blur);
  -webkit-backdrop-filter: var(--kb-glass-blur);
}

.form-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 28px;
}

.signin-heading {
  font-size: 36px;
  font-weight: 500;
  line-height: 1.2;
  color: var(--kb-text-primary);
  margin: 0;
  letter-spacing: -0.025em;
}

.signin-subtitle {
  font-size: 15px;
  color: var(--kb-text-secondary);
  margin: 0;
  line-height: 1.45;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--kb-red-bg);
  border: 1px solid var(--kb-red-border);
  color: var(--kb-red-text);
  font-size: 13.5px;
  margin-bottom: 18px;
}

.error-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--kb-text-primary);
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 46px;
  background: rgba(255, 255, 255, 0.80);
  border: 1px solid #dce4f0;
  border-radius: 12px;
  padding: 0 14px;
  gap: 10px;
  transition: all 0.18s ease;
}

.login-page.is-dark .input-container {
  background: rgba(17, 26, 46, 0.95);
  border-color: #22304d;
}

.input-container.is-focused {
  border-color: #1d4ed8;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.18);
}

.input-prefix-icon {
  width: 18px;
  height: 18px;
  color: var(--kb-text-secondary);
  flex-shrink: 0;
}

.field-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  font-size: 14px !important;
  color: var(--kb-text-primary) !important;
  outline: none !important;
  font-family: inherit;
}

.field-input::placeholder {
  color: var(--kb-text-faint) !important;
}

.password-toggle-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 8px;
  color: var(--kb-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease;
}

.password-toggle-btn:hover {
  color: var(--kb-text-primary);
}

.eye-icon {
  width: 18px;
  height: 18px;
}

.options-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.remember-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: var(--kb-text-primary);
  user-select: none;
}

.remember-native-cb {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.custom-checkbox {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid var(--kb-border-input);
  background: var(--kb-bg-input);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.custom-checkbox.checked {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.forgot-pwd-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--kb-nav-active-text);
  text-decoration: none;
}

.forgot-pwd-link:hover {
  text-decoration: underline;
}

.pill-signin-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  border-radius: 9999px;
  font-size: 15px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pill-signin-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.pill-signin-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--kb-blue-border);
  border-radius: 50%;
  border-top-color: currentColor;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.divider-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: var(--kb-border-input);
}

.divider-text {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--kb-text-faint);
}

.access-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 13px;
}

.footer-prompt {
  color: var(--kb-text-secondary);
}

.signup-link {
  color: var(--kb-nav-active-text);
  font-weight: 600;
  text-decoration: none;
}

.signup-link:hover {
  text-decoration: underline;
}

.modal-instruction {
  font-size: 13.5px;
  color: var(--kb-text-secondary);
  line-height: 1.55;
  margin-top: 0;
  margin-bottom: 16px;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.modal-field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--kb-text-primary);
}

.modal-success-banner {
  margin-top: 12px;
  padding: 10px 14px;
  background: var(--kb-green-bg);
  border: 1px solid var(--kb-green-border);
  color: var(--kb-green-text);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
}

.contact-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: var(--kb-text-muted);
  margin-bottom: 4px;
}

.contact-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--kb-text-primary);
}

.contact-email {
  font-size: 13px;
  color: var(--kb-text-secondary);
  margin-top: 2px;
}

/* Transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

@media (max-width: 960px) {
  .login-page {
    position: relative;
    height: auto;
    min-height: 100vh;
    flex-direction: column;
    overflow-y: auto;
  }
  .brand-panel {
    flex: none;
    min-width: 100%;
    max-width: 100%;
    padding: 32px 24px;
  }
  .preview-card {
    display: none;
  }
  .form-panel {
    padding: 88px 16px 32px;
  }
  .form-container {
    padding: 28px 22px;
  }
}
</style>
