"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";

export type NotificationType = "success" | "error" | "info" | "warning";

export interface NotificationInfo {
  id: string;
  message: string;
  type: NotificationType;
}

interface NotificationContextType {
  notifications: NotificationInfo[];
  addNotification: (message: string, type?: NotificationType) => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const ICON_MAP = {
  success: <CheckCircle2 size={20} color="#10b981" />,
  info: <Info size={20} color="#3b82f6" />,
  warning: <AlertTriangle size={20} color="#f59e0b" />,
  error: <XCircle size={20} color="#ef4444" />,
};

const BORDER_MAP = {
  success: "4px solid #10b981",
  info: "4px solid #3b82f6",
  warning: "4px solid #f59e0b",
  error: "4px solid #ef4444",
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationInfo[]>([]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addNotification = useCallback(
    (message: string, type: NotificationType = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setNotifications((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeNotification(id);
      }, 3500); // Disparait après 3.5s
    },
    [removeNotification]
  );

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
      {children}
      {/* Toast Render Top-Right */}
      <div
        style={{
          position: "fixed",
          top: "24px",
          right: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          zIndex: 9999,
          pointerEvents: "none", /* Allow clicking through container */
        }}
      >
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              padding: "16px",
              borderRadius: "var(--radius-lg)",
              boxShadow: "var(--shadow-lg)",
              background: "var(--surface)",
              color: "var(--text-main)",
              fontSize: "0.95rem",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "12px",
              minWidth: "300px",
              maxWidth: "400px",
              borderLeft: BORDER_MAP[n.type],
              border: "1px solid var(--border)",
              borderLeftWidth: "4px",
              pointerEvents: "auto", /* Allow interacting with toast */
              animation: "toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
            }}
          >
            <div style={{ flexShrink: 0, display: "flex" }}>
              {ICON_MAP[n.type]}
            </div>
            <span style={{ flex: 1 }}>{n.message}</span>
            <button
              onClick={() => removeNotification(n.id)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
                padding: "4px",
                display: "grid",
                placeItems: "center",
                borderRadius: "var(--radius-sm)",
                transition: "var(--transition)",
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = "var(--background)")}
              onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(100%) scale(0.95); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
      `}} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
}
