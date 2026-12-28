import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { findPreset } from '../data/presets.js'

const routes = new Set(['home', 'typing', 'spreadsheet', 'word', 'presentation', 'scorecard'])
const isResult = item => item !== null && typeof item === 'object' && !Array.isArray(item)

// Blocked storage and quota errors must not interrupt an exercise.
const storage = createJSONStorage(() => ({
  getItem(key) {
    try { return globalThis.localStorage.getItem(key) }
    catch { return null }
  },
  setItem(key, value) {
    try { globalThis.localStorage.setItem(key, value) }
    catch { /* State remains available in memory. */ }
  },
  removeItem(key) {
    try { globalThis.localStorage.removeItem(key) }
    catch { /* Storage may be disabled. */ }
  },
}))

export const useExamStore = create(persist(set => ({
  selectedExamId: null,
  activeRoute: 'home',
  lastResult: null,
  history: [],
  setSelectedExam(id) {
    if (id === null || findPreset(id)) set({ selectedExamId: id })
  },
  setRoute(route) {
    if (routes.has(route)) set({ activeRoute: route })
  },
  saveResult(result) {
    if (!isResult(result)) return
    set(state => ({
      history: [...state.history, result],
      lastResult: result,
      activeRoute: 'scorecard',
    }))
  },
}), {
  name: 'examlab_skill_store',
  storage,
  merge(saved, current) {
    const history = Array.isArray(saved?.history) ? saved.history.filter(isResult) : []
    return {
      ...current,
      selectedExamId: findPreset(saved?.selectedExamId)?.id ?? null,
      activeRoute: routes.has(saved?.activeRoute) ? saved.activeRoute : 'home',
      history,
      lastResult: history.at(-1) ?? null,
    }
  },
}))
