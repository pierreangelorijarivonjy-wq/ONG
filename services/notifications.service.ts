/**
 * services/notifications.service.ts
 * -----------------------------------
 * Service centralisé pour les notifications Toast.
 * Toutes les notifications passent par ce service.
 * Les composants appellent uniquement notificationsService.add().
 */

import { NotificationInfo, NotificationType, CreateNotificationInput } from "@/lib/types";

type Listener = (notifications: NotificationInfo[]) => void;

class NotificationsService {
  private notifications: NotificationInfo[] = [];
  private listeners: Listener[] = [];
  private timers: Map<string, ReturnType<typeof setTimeout>> = new Map();

  private notify() {
    this.listeners.forEach((l) => l([...this.notifications]));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  getAll(): NotificationInfo[] {
    return [...this.notifications];
  }

  add(message: string, type: NotificationType = "info", duration = 3500): NotificationInfo {
    const id = Math.random().toString(36).substring(2, 9);
    const notification: NotificationInfo = { id, message, type, duration };
    this.notifications = [...this.notifications, notification];
    this.notify();
    const timer = setTimeout(() => this.remove(id), duration);
    this.timers.set(id, timer);
    return notification;
  }

  remove(id: string): void {
    const timer = this.timers.get(id);
    if (timer) { clearTimeout(timer); this.timers.delete(id); }
    this.notifications = this.notifications.filter((n) => n.id !== id);
    this.notify();
  }

  markRead(id: string): void {
    this.remove(id);
  }

  markAllRead(): void {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.notifications = [];
    this.notify();
  }

  clear(): void {
    this.markAllRead();
  }

  success(message: string): NotificationInfo { return this.add(message, "success"); }
  error(message: string): NotificationInfo { return this.add(message, "error"); }
  warning(message: string): NotificationInfo { return this.add(message, "warning"); }
  info(message: string): NotificationInfo { return this.add(message, "info"); }
}

export const notificationsService = new NotificationsService();
