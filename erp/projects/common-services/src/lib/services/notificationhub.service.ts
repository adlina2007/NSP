import { Injectable, OnDestroy } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../environment/environment';
import { StorageService } from './storage.service';
import { LanguageService } from './language.service';

export interface NotificationPayload {
  user: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationHubService implements OnDestroy {

  // ── Public stream ──────────────────────────────────────────────────────────
  public readonly messageReceived$ = new Subject<NotificationPayload>();

  // ── Private state ──────────────────────────────────────────────────────────
  private hubConnection!: signalR.HubConnection;
  private readonly hubUrl = environment.notificationHub;

  constructor(
    private readonly storageService: StorageService,
    public readonly languageService: LanguageService,
  ) {
    this.startConnection();
  }

  // ── Connection lifecycle ───────────────────────────────────────────────────

  private startConnection(): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl, {
        accessTokenFactory: () => this.getAccessToken(),
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.registerHandlers();

    this.hubConnection
      .start()
      .then(() => {
        console.log('[NotificationHub] Connection established.');
        this.requestNotificationPermission();
      })
      .catch(err =>
        console.error('[NotificationHub] Connection failed:', err),
      );

    this.hubConnection.onclose(err =>
      console.warn('[NotificationHub] Connection closed:', err),
    );

    this.hubConnection.onreconnecting(err =>
      console.warn('[NotificationHub] Reconnecting…', err),
    );

    this.hubConnection.onreconnected(connectionId =>
      console.log('[NotificationHub] Reconnected. ConnectionId:', connectionId),
    );
  }

  // ── SignalR event handlers ─────────────────────────────────────────────────

  private registerHandlers(): void {
    /**
     * Matches the C# hub method:
     *   await Clients.Clients(connections).SendAsync("ReceiveNotification", receiverId, notificationDto);
     *
     * `user`    → the receiverId string
     * `message` → the serialised NotificationDto object (or plain string for broadcasts)
     */
    this.hubConnection.on(
      'ReceiveNotification',
      (message: any) => {
        console.log(`[NotificationHub] Received:`, message);
        this.messageReceived$.next(message);
        if (!message.isRead)
          this.showBrowserNotification(message.title, message.body, message.id);
      },
    );
  }

  // ── Browser Notification API ───────────────────────────────────────────────

  requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission =>
        console.log('[NotificationHub] Browser permission:', permission),
      );
    }
  }

  private showBrowserNotification(title: string, body: string, notifyId: string): void {
    if (!('Notification' in window)) {
      // alert(`${title}\n${body}`);
      return;
    }

    if (Notification.permission === 'granted') {
      this.createBrowserNotification(title, body, notifyId);
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          this.createBrowserNotification(title, body, notifyId);
        } else {
          // alert(`${title}\n${body}`);
        }
      });
    } else {
      // alert(`${title}\n${body}`);
    }
  }

  private createBrowserNotification(title: string, body: string, notifyId: string): void {
    const notification = new Notification(title, {
      body,
      icon: 'assets/notification-icon.png',
    });

    notification.onclick = () => {
      console.log('[NotificationHub] Browser notification clicked. Title:', title);
      this.markNotificationSeen(notifyId);
    };
  }

  async markNotificationsAsRead(ids: number[]): Promise<void> {
    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.warn('[NotificationHub] Not connected');
      return;
    }

    await this.hubConnection.invoke('MarkNotificationsAsRead', ids);
  }

  // ── Hub invocations ────────────────────────────────────────────────────────

  /**
   * Calls the C# hub method SendNotificationToUser.
   * The hub resolves the receiver from the JWT claim, so only the DTO is needed.
   */
  async sendNotification(notificationDto: Record<string, unknown>): Promise<void> {
    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.warn('[NotificationHub] Cannot send — not connected.');
      return;
    }
    await this.hubConnection.invoke('SendNotificationToUser', notificationDto);
  }

  /**
   * Calls the C# hub method BroadcastNotificationAsync (admin / testing only).
   */
  async broadcastNotification(message: string): Promise<void> {
    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.warn('[NotificationHub] Cannot broadcast — not connected.');
      return;
    }
    await this.hubConnection.invoke('BroadcastNotificationAsync', message);
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private getAccessToken(): string {
    try {
      const profile = this.storageService.read('profile');
      return (JSON.parse(profile)?.accessToken as string) ?? '';
    } catch {
      return '';
    }
  }

  /**
   * Placeholder for UpdateStatusNotification — uncomment and wire your
   * TaskRegisterService when the API endpoint is ready.
   */
  private markNotificationSeen(ids: string): void {
    console.log('[NotificationHub] Mark seen — taskId:', ids);

    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.warn('[NotificationHub] Not connected');
      return;
    }

    this.hubConnection.invoke('MarkNotificationsAsRead', ids);
  }

  // ── Cleanup ────────────────────────────────────────────────────────────────

  ngOnDestroy(): void {
    this.hubConnection?.stop();
    this.messageReceived$.complete();
  }
}