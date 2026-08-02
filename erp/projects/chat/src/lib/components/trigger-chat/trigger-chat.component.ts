import { Component } from '@angular/core';

@Component({
  selector: 'trigger-chat',
  templateUrl: './trigger-chat.component.html',
  styleUrl: './trigger-chat.component.scss',
  standalone:false
})
export class TriggerChatComponent {
  boxActive: boolean = false;

  ngOnInit() {
  }

  openBox() {
    this.boxActive = true;
  }

  closeBox() {
    this.boxActive = false;
  }
}
