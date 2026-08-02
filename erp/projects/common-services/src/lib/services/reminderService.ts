import { Injectable } from '@angular/core';
import { environment  } from  '../environment/environment';
import { BaseService } from './base.service';

export const actions = {
  getReminders: 'GetReminders',
}

@Injectable()
export class ChatService extends BaseService {
  override name: string = 'Reminder';
  actions = actions;

  constructor() {
      super();
      this.baseUrl = environment.notification;
  }
}