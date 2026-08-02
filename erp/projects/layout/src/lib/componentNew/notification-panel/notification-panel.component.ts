import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationHubService } from 'common-services';
import { IconSetComponent } from 'common-modules';

export interface NotificationItem {
  id:number;
  title: string;
  body: string;
  time: Date;
  type: number;
  isRead: boolean;
}

@Component({
  selector: 'notification-panel',
  standalone: true,
  imports: [CommonModule, IconSetComponent],
  templateUrl: './notification-panel.component.html',
  styleUrls: ['./notification-panel.component.scss'],
})
export class NotificationPanelComponent implements OnInit, OnDestroy {

  @ViewChild('bellBtn') bellBtn!: ElementRef<HTMLElement>;

  isOpen = false;
  panelTop = 0;
  panelLeft = 0;
  notifications: NotificationItem[] = [];

  private hubSubscription!: Subscription;

  constructor(private readonly notificationHub: NotificationHubService) { }

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.hubSubscription = this.notificationHub.messageReceived$.subscribe(
      (message: any) => {
        //  ;
        console.log(message);

        this.notifications.unshift({
          id: message.id,
          title: message.title,
          body: message.body,
          time: message.datetime,
          isRead: message.isRead,
          type: message.type,
        });
      },
    );
  }

  ngOnDestroy(): void {
    this.hubSubscription?.unsubscribe();
  }

  // ── Computed ───────────────────────────────────────────────────────────────

  get unreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  // ── Panel controls ─────────────────────────────────────────────────────────

  toggle(): void {
    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      const rect = this.bellBtn.nativeElement.getBoundingClientRect();
      this.panelTop = rect.bottom + 8;
      this.panelLeft = rect.left;
      this.markAllRead();
    }
  }

  close(): void {
    this.isOpen = false;
  }

  clearAll(): void {
    this.notifications = [];
  }

  // ── Outside-click guard ────────────────────────────────────────────────────

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-wrapper')) {
      this.isOpen = false;
    }
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private markAllRead(): void {
  const unreadIds = this.notifications
    .filter(n => !n.isRead && n.id != 0)
    .map(n => n.id);

  // update UI immediately
  this.notifications.forEach(n => (n.isRead = true));

  // send to backend
  if (unreadIds.length > 0) {
    this.notificationHub.markNotificationsAsRead(unreadIds);
  }
}
}