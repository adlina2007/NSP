import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

export const actions = {
  getChatMessages: 'GetChatMessages',
  getChats: 'GetChats',
}

@Injectable()
export class ChatService extends BaseService {
 override name: string = 'Chat';
  actions = actions;

  constructor() {
      super();
      this.baseUrl = environment.notification;
  }
}
