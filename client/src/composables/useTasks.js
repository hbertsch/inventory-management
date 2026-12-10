import { ref, computed, watch } from 'vue'
import { useAuth } from './useAuth'

// Shared task state (singleton pattern), kept in the browser only
const STORAGE_KEY = 'tasks'
const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}

const addedTasks = ref(stored.added || [])
const deletedIds = ref(stored.deletedIds || [])
const doneIds = ref(stored.doneIds || [])

watch([addedTasks, deletedIds, doneIds], () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    added: addedTasks.value,
    deletedIds: deletedIds.value,
    doneIds: doneIds.value
  }))
})

const { currentUser } = useAuth()

// Newest added tasks first, then the built-in ones in the current language
const tasks = computed(() => {
  return [...addedTasks.value, ...currentUser.value.tasks]
    .filter(task => !deletedIds.value.includes(task.id))
    .map(task => ({ ...task, status: doneIds.value.includes(task.id) ? 'completed' : 'pending' }))
})

const addTask = (taskData) => {
  addedTasks.value = [{ ...taskData, id: Date.now() }, ...addedTasks.value]
}

const deleteTask = (taskId) => {
  deletedIds.value = [...deletedIds.value, taskId]
}

const toggleTask = (taskId) => {
  doneIds.value = doneIds.value.includes(taskId)
    ? doneIds.value.filter(id => id !== taskId)
    : [...doneIds.value, taskId]
}

export function useTasks() {
  return {
    tasks,
    addTask,
    deleteTask,
    toggleTask
  }
}
