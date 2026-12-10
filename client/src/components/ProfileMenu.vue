<template>
  <div
    class="profile-menu"
    :class="{ compact }"
    @focusout="handleFocusOut"
    @keydown.esc="handleEscape"
  >
    <button
      ref="profileButton"
      class="profile-button"
      @click="toggleDropdown"
    >
      <div class="avatar">
        {{ getInitials(currentUser.name) }}
      </div>
      <span class="profile-name">{{ currentUser.name }}</span>
      <svg
        class="chevron"
        :class="{ 'chevron-open': isDropdownOpen }"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </button>

    <div v-if="isDropdownOpen" class="dropdown-menu" @mousedown.prevent>
      <div class="dropdown-header">
        <div class="avatar-large">
          {{ getInitials(currentUser.name) }}
        </div>
        <div class="user-info">
          <div class="user-name">{{ currentUser.name }}</div>
          <div class="user-email">{{ currentUser.email }}</div>
        </div>
      </div>

      <div class="dropdown-divider"></div>

      <button
        class="dropdown-item"
        @click="showProfileDetails"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M9 9C10.6569 9 12 7.65685 12 6C12 4.34315 10.6569 3 9 3C7.34315 3 6 4.34315 6 6C6 7.65685 7.34315 9 9 9Z" stroke="currentColor" stroke-width="1.5"/>
          <path d="M15 15C15 12.7909 12.3137 11 9 11C5.68629 11 3 12.7909 3 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        {{ t('profile.profileDetails') }}
      </button>

      <button
        class="dropdown-item"
        @click="showTasks"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M15 3H3C2.44772 3 2 3.44772 2 4V14C2 14.5523 2.44772 15 3 15H15C15.5523 15 16 14.5523 16 14V4C16 3.44772 15.5523 3 15 3Z" stroke="currentColor" stroke-width="1.5"/>
          <path d="M6 7L8 9L12 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        {{ t('profile.myTasks') }}
        <span v-if="pendingTaskCount > 0" class="task-badge">{{ pendingTaskCount }}</span>
      </button>

      <div class="dropdown-divider"></div>

      <button
        class="dropdown-item logout"
        @click="handleLogout"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M7 15H4C3.44772 15 3 14.5523 3 14V4C3 3.44772 3.44772 3 4 3H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M11 12L15 9M15 9L11 6M15 9H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        {{ t('profile.logout') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useI18n } from '../composables/useI18n'
import { useTasks } from '../composables/useTasks'

const { currentUser, logout, getInitials } = useAuth()
const { t } = useI18n()
const { tasks } = useTasks()

const isDropdownOpen = ref(false)
const profileButton = ref(null)
defineProps({
  compact: Boolean
})
const emit = defineEmits(['show-profile-details', 'show-tasks'])

const pendingTaskCount = computed(() => {
  return tasks.value.filter(task => task.status === 'pending').length
})

const toggleDropdown = () => {
  // Safari does not focus a clicked button, but focusout needs the focus
  profileButton.value.focus()
  isDropdownOpen.value = !isDropdownOpen.value
}

const closeDropdown = () => {
  // the focused item is removed with the menu; a dialog returns the focus here
  profileButton.value.focus()
  isDropdownOpen.value = false
}

const handleFocusOut = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    isDropdownOpen.value = false
  }
}

const handleEscape = (event) => {
  if (!isDropdownOpen.value) return
  event.stopPropagation()
  closeDropdown()
}

const showProfileDetails = () => {
  closeDropdown()
  emit('show-profile-details')
}

const showTasks = () => {
  closeDropdown()
  emit('show-tasks')
}

const handleLogout = () => {
  closeDropdown()
  logout()
}
</script>

<style scoped>
.profile-menu {
  position: relative;
}

.profile-button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  background: transparent;
  border: 1px solid var(--color-night-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 150ms;
  font-family: inherit;
}

.profile-button:hover {
  background: var(--color-night-raised);
}

.profile-button:focus-visible {
  outline: 2px solid var(--color-sunset-pink);
  outline-offset: 2px;
}

.avatar,
.avatar-large {
  border-radius: 50%;
  background: var(--color-accent);
  color: var(--color-on-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.025em;
  flex-shrink: 0;
}

.avatar {
  width: 32px;
  height: 32px;
  font-weight: 600;
  font-size: var(--text-xs);
}

.profile-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-on-night);
}

.chevron {
  color: var(--color-sidebar-text);
  transition: transform 150ms;
  flex-shrink: 0;
}

.chevron-open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  bottom: calc(100% + var(--space-2));
  left: 0;
  min-width: 280px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  z-index: var(--z-dropdown);
  overflow: hidden;
}

.dropdown-header {
  padding: var(--space-4);
  display: flex;
  gap: var(--space-3);
  align-items: center;
  background: var(--color-bg);
}

.avatar-large {
  width: 48px;
  height: 48px;
  font-weight: 700;
  font-size: var(--text-base);
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-weight: 600;
  color: var(--color-text);
  font-size: var(--text-base);
  margin-bottom: var(--space-1);
}

.user-email {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-divider {
  height: 1px;
  background: var(--color-border);
  margin: var(--space-2) 0;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: background 150ms;
  font-family: inherit;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
}

.dropdown-item:hover {
  background: var(--color-bg);
}

.dropdown-item:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: -2px;
}

.dropdown-item svg {
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.dropdown-item.logout,
.dropdown-item.logout svg {
  color: var(--color-danger-text);
}

.dropdown-item.logout:hover {
  background: var(--color-danger-soft);
}

.task-badge {
  margin-left: auto;
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-size: var(--text-xs);
  font-weight: 600;
  padding: 0 var(--space-2);
  border-radius: var(--radius-lg);
  min-width: 20px;
  text-align: center;
}

/* icon rail (no rail below 768px): avatar only, dropdown opens beside it */
@media (min-width: 768px) {
  .compact .profile-button {
    justify-content: center;
    padding: var(--space-2) 0;
  }

  .compact .profile-name,
  .compact .chevron {
    display: none;
  }

  .compact .dropdown-menu {
    left: calc(100% + var(--space-4));
    bottom: 0;
  }
}
</style>
