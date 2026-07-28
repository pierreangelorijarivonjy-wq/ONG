/**
 * lib/api/endpoints.ts
 * --------------------
 * Centralisation de tous les endpoints de l'API backend.
 * Aucun composant ne doit écrire une URL d'API en dur.
 *
 * Convention : ENDPOINTS.<RESOURCE>.<METHOD>
 */

export const ENDPOINTS = {
  AUTH: {
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/me",
    changePassword: "/auth/change-password",
  },

  USERS: {
    getAll: "/users",
    getById: (id: number) => `/users/${id}`,
    create: "/users",
    update: (id: number) => `/users/${id}`,
    delete: (id: number) => `/users/${id}`,
    restore: (id: number) => `/users/${id}/restore`,
    permanentDelete: (id: number) => `/users/${id}/permanent`,
    deletedList: "/users/deleted",
  },

  MEMBERS: {
    getAll: "/members",
    getById: (id: number) => `/members/${id}`,
    create: "/members",
    update: (id: number) => `/members/${id}`,
    delete: (id: number) => `/members/${id}`,
    restore: (id: number) => `/members/${id}/restore`,
    permanentDelete: (id: number) => `/members/${id}/permanent`,
    deletedList: "/members/deleted",
    search: "/members/search",
    import: "/members/import",
    export: "/members/export",
  },

  GROUPS: {
    getAll: "/groups",
    getById: (name: string) => `/groups/${encodeURIComponent(name)}`,
    create: "/groups",
    update: (name: string) => `/groups/${encodeURIComponent(name)}`,
    delete: (name: string) => `/groups/${encodeURIComponent(name)}`,
    restore: (name: string) => `/groups/${encodeURIComponent(name)}/restore`,
    permanentDelete: (name: string) => `/groups/${encodeURIComponent(name)}/permanent`,
    deletedList: "/groups/deleted",
    search: "/groups/search",
  },

  NETWORKS: {
    getAll: "/networks",
    getById: (name: string) => `/networks/${encodeURIComponent(name)}`,
    create: "/networks",
    update: (name: string) => `/networks/${encodeURIComponent(name)}`,
    delete: (name: string) => `/networks/${encodeURIComponent(name)}`,
    restore: (name: string) => `/networks/${encodeURIComponent(name)}/restore`,
    permanentDelete: (name: string) => `/networks/${encodeURIComponent(name)}/permanent`,
    deletedList: "/networks/deleted",
    search: "/networks/search",
  },

  REPORTS: {
    generate: "/reports/generate",
    export: "/reports/export",
    getFilters: "/reports/filters",
    getAll: "/reports",
  },

  ACTIVITY: {
    getAll: "/activity",
    log: "/activity",
    clear: "/activity/clear",
  },

  TRASH: {
    getAll: "/trash",
    restore: (type: string, id: string) => `/trash/${type}/${id}/restore`,
    permanentDelete: (type: string, id: string) => `/trash/${type}/${id}`,
    emptyAll: "/trash/empty",
  },

  NOTIFICATIONS: {
    getAll: "/notifications",
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: "/notifications/read-all",
    clear: "/notifications/clear",
  },

  IMPORT_EXPORT: {
    importExcel: "/import/excel",
    exportExcel: "/export/excel",
    exportCsv: "/export/csv",
    exportPdf: "/export/pdf",
    template: "/import/template",
  },
} as const;
