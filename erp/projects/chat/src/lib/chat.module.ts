import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ContactsChatComponent } from './components/contacts-chat/contacts-chat.component';
import { MessagesChatComponent } from './components/messages-chat/messages-chat.component';
import { BoxChatComponent } from './components/box-chat/box-chat.component';
import { TriggerChatComponent } from './components/trigger-chat/trigger-chat.component';
import { shareAdminAuthDashboardModule } from 'shareAdminAuthDashboard';
import { ChatService } from './services/chat.service';
import { ChatHubService } from './services/chathub.service';
import { CommonModulesModule } from 'common-modules';
import { IconSetComponent } from 'common-modules';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { UdtService } from './services/udt.services';
import { shareFormsArchiveModule } from 'shareFormsArchive';



@NgModule({
  declarations: [ContactsChatComponent, MessagesChatComponent, BoxChatComponent,TriggerChatComponent, ChatbotComponent ],
  imports: [CommonModule,FormsModule ,ReactiveFormsModule,IconSetComponent,CommonModulesModule, NzButtonModule , shareFormsArchiveModule,shareAdminAuthDashboardModule],
  exports: [BoxChatComponent,TriggerChatComponent,IconSetComponent, ChatbotComponent],
  providers: [ChatService, ChatHubService, UdtService]

})
export class ChatModule { }
