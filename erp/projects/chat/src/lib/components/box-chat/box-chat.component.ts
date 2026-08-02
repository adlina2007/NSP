import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ApiMethods, IUserDetail, LanguageService, globalization } from 'common-services';
//import { IUserListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ChatService } from '../../services/chat.service';
import { ChatHubService } from '../../services/chathub.service';
import { UdtService } from '../../services/udt.services';
import { FormControl, FormGroup } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ArchiveService, PreviewComponent, EntityArchiveService } from 'shareFormsArchive';

interface IFormFileModel {
  file: File,
  controlName: string,
  archiveId: number,
  archiveTitle: string
}
@Component({
  selector: 'box-chat',
  templateUrl: './box-chat.component.html',
  styleUrls: ['./box-chat.component.scss'],
  standalone: false
})
export class BoxChatComponent implements OnInit {
  //related to save file
  archiveId = 0;
  currentUploadingFileName: string = '';
  currentUploadingPercent: number = 0;
  baseFileSize: number = 20971520;
  archiveCategory: any = {};
  formKey: string = 'dbo.Messages';
  formMetadataEntityName: string = 'dbo.Messages';
  formNameOpenLink: string = '';
  //
  g = globalization;
  @ViewChild('messagesContainer') private messagesContainer: ElementRef;
  index = 0;
  tabs = ['Contacts', 'Messages'];
  selectedContact: Contact | null = null;
  messages: Message[] = [];
  chats: Chat[] = [];
  chatView: boolean = false; // Toggle between chat list and individual chat view
  newMessage: string = ''; // Hold the new message text
  searchText: string = ''; // For search functionality
  searchDisplayShow: boolean = true;
  language: string = 'fa';
  currentUser: IUserDetail = null;
  contacts: Contact[] = [];
  whichMemberHaveAccessToChat: string = '1';
  MaxTextChracter: string = '200';
  files: IFormFileModel[] = [];
  title: FormControl = new FormControl();
  id: FormControl = new FormControl();
  fileupload: FormControl = new FormControl();

  myForm: FormGroup = new FormGroup({
    //title: this.title,
    id: this.id,
    fileupload: this.fileupload
  });
  constructor(
    private identityService: LoginRegisterService,
    private messageService: NzMessageService,
    public _language: LanguageService,
    private chatService: ChatService,
    private signalrService: ChatHubService,
    private _UdtService: UdtService,
    private nzModalService: NzModalService
    , private _entityArchive: EntityArchiveService
    , private _archive: ArchiveService
  ) {
    this.language = window.localStorage.getItem('language');
  }
  ngOnInit() {
    //Load setting from adminSettingTable
    this.loadAdminSetting();
    this.connectToChatHub();
    this.loadChats();
  }
  private async loadAdminSetting() {
    //set system prompt
    let _sp = await this._UdtService.request({
      action: this._UdtService.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.CFG_adminSetting',
        pageSize: 9999999,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
    });
    if (_sp.succeed) {
      let r = JSON.parse(_sp.data?.list || '[]');
      this.whichMemberHaveAccessToChat = r.filter(c => c.Code == '001')[0]?.whichMemberHaveAccessToChat;
      this.MaxTextChracter = r.filter(c => c.Code == '001')[0]?.MaxTextChracter;
      this.baseFileSize = r.filter(c => c.Code == '001')[0]?.MaxFileCapacity;

      let groupId = '1';
      ////gain groupCode login

      // let resp = await this._Auth.request({
      //   action: 'myProfile',
      //   method: ApiMethods.get
      // });  
      // if (resp.succeed) {
      //   this.profileInfo = resp.data as IUserDetail;
      // }
      // groupId = this.profileInfo.parentRoleId;

      ////if you have access
      //   let g = this.whichMemberHaveAccessToChat.split(';');
      //   if (g.includes(groupId)) {
      //     this.connectToChatHub();
      //     this.loadChats();
      //   } else {
      //     this.messageService.error(this.g[this._language.lang].notAccess);
      //   }
      // }
      // else {
      //   this.messageService.error(this.g[this._language.lang].notAccess);
      // }
    }
  }
  private connectToChatHub(): void {
    this.signalrService.startConnection()
      .then(() => {
        this.signalrService.addMessageListener((userId, message) => {
          if (this.selectedContact?.id == userId)
            this.addMessage(message, false, new Date().toLocaleString());
          else {
            const name = this.getContactName(userId);
            this.browserNotification(this.g[this._language.lang].newMessageFrom + name);
          }

        });
        this.signalrService.addCloseListener((error) => {
          console.log(`Connection closed: ${error}`);
        });
      })
  }
  async loadContacts() {
    let resp = await this.identityService.request({
      action: this.identityService.actions.getAllUsersForAll,
      method: ApiMethods.get,
      query: this.identityService.encodeQueryData({ phrase: '' })
    })
    
    if (resp.succeed) {
      this.contacts =
        resp.data.filter(user => user.id != this.currentUser.id )
          .map(user => ({
            id: user.id,
            name: `${user.firstname} ${user.lastname}`,
          }));
    }
  }
  // Load chats from the backend
  async loadChats() {
    let resp = await this.identityService.request({
      action: this.identityService.actions.myProfile,
      method: ApiMethods.get
    });
    if (resp.succeed) {
      this.currentUser = resp.data as IUserDetail;
      this.loadContacts();
      let resp2 = await this.chatService.request({
        action: this.chatService.actions.getChats,
        method: ApiMethods.get,
        query: this.chatService.encodeQueryData({ userId: this.currentUser.id }),
      })
      if (resp2.succeed) {
        this.chats = resp2.data.map((chat: { receiverId: any; lastMessage: any; sentDate: string; }) => ({
          userId: chat.receiverId,
          lastMessage: chat.lastMessage,
          lastMessageDate: this.getTimeFromDate(chat.sentDate)
        }));
      }
    }
  }
  // Load messages for a specific contact from the backend
  async loadMessages(receiverId: string) {
    this.messages = [];
    let resp = await this.chatService.request({
      action: this.chatService.actions.getChatMessages,
      method: ApiMethods.post,
      body: {
        sender: this.currentUser.id,
        receiver: receiverId
      }
    });

    if (resp.succeed) {
      this.messages = resp.data.map((message: { context: any; owned: any; creationDate: any; }) => ({
        text: message.context,
        owned: message.owned,
        date: message.creationDate,
      }));
    }
    this.scrollToBottom();
  }
  selectContact(contact: Contact): void {
    this.selectedContact = contact;
    this.loadMessages(contact.id);
    this.chatView = true; // Switch to individual chat view
    this.index = 1; // Switch to the "Messages" tab
  }
  selectChat(chat: Chat): void {
    this.messages = null;
    const contact = this.contacts.find(c => c.id === chat.userId);
    if (contact) {
      this.selectContact(contact);
    }
  }
  backToMessages(): void {
    this.selectedContact = null;
    this.messages = [];
    this.chatView = false; // Back to chat list view
  }
  addMessage(text: string, owned: boolean, date: string): void {
    const newMessage: Message = {
      text: text,
      archiveId: this.archiveId,
      owned: owned,
      date: date
    };
    this.messages.push(newMessage);
    if (!this.chats.find(c => c.userId === this.selectedContact.id)) {
      this.chats.push({
        userId: this.selectedContact.id,
        lastMessage: text,
        lastMessageDate: date
      });
    } else {
      this.chats = this.chats.map(c =>
        c.userId === this.selectedContact.id
          ? { ...c, lastMessage: text, lastMessageDate: date }
          : c
      );
    }

  }
  sendMessage(): void {
    const trimmedMessage = this.newMessage.trim();
    if (trimmedMessage.length > Number(this.MaxTextChracter)) {
      this.messageService.error(this.g[this._language.lang].MaxTextChracter + ' = ' + this.MaxTextChracter);
    }
    else if (trimmedMessage !== '') {
      //save file      
      //this.saveFiles(0);
       
      this.signalrService.sendMessage(this.selectedContact.id, this.archiveId + '*' + this.newMessage.trim());

      this.addMessage(trimmedMessage, true, new Date().toLocaleString());
      this.newMessage = '';
      this.scrollToBottom();
    }
  }
  async saveFiles(parentId: any) {
     
    if (this.files.length = 0) {
      //this.signalrService.sendMessage(this.selectedContact.id, this.newMessage.trim(), this.archiveId);
    } else {
      for (const item of this.files) {
        if (!item.file) {
           
          continue;
        }
        if (this.archiveCategory.usedStoragePercent
          && ((this.archiveCategory.usedStoragePercent * this.archiveCategory.maxCapacity / 100) + item.file.size > this.archiveCategory.maxCapacity)) {
          this.messageService.error(this.g[this._language.lang].thereIsNotEnoughSpace);
          return;
        }  
        if (item.file.size <= this.baseFileSize) {
          let dataToSave = new FormData();
          dataToSave.append('CategoryName', this.formMetadataEntityName
          );
          // file size is less than 8 MB
          dataToSave.append('file', item.file);
          let resp = await this._archive.request<any>({
            action: this._archive.actions.postItemByCategory,
            method: ApiMethods.post,
            body: dataToSave,
            contentType: 'multipart/form-data'
          });
          let archiveId = 0;
           
          if (resp.succeed) {
            this.archiveId = resp.data.archiveId;
            archiveId = resp.data.archiveId;
            //....................save archive related data.....................
            let resp2 = await this._entityArchive.request({
              action: this._entityArchive.actions.saveEntityArchive,
              method: ApiMethods.post,
              body: {
                recordId: parentId,
                archiveId: archiveId,
                entityName: this.formKey,
                formControlName: 'fileuploader',//item.controlName,
                archiveTitle: item.file.name
              }
            });  
            if (resp2.succeed) {
              this.messageService.success(this.g[this._language.lang].fileUploadedSuccessfully);
              this.files.values = null;

              //this.signalrService.sendMessage(this.selectedContact.id, this.newMessage.trim(), this.archiveId);
            }
            else {
              //this.uploading = true;
              let partCount = Math.floor(item.file.size / this.baseFileSize) + 1;
              console.log('part count --> ', partCount);
              let j = 0;
              for (let i = 0; i < partCount; i++) {
                let chunk = item.file.slice(i * this.baseFileSize, (i + 1) * this.baseFileSize);
                let dataToSave = new FormData();
                dataToSave.append('CategoryName', this.formMetadataEntityName);
                dataToSave.append('Index', i.toString());
                dataToSave.append('chunk', chunk);
                dataToSave.append('totalSize', item.file.size.toString());
                dataToSave.append('chunkName', item.file.name);
                (async (ii, d) => {
                  let resp = await this._archive.request({
                    action: this._archive.actions.postLargeItem,
                    method: ApiMethods.post,
                    body: d,
                    contentType: 'multipart/form-data'
                  });
                  console.log('chunk resp --> ', resp.data, ii, j, (j * 100 / (partCount - 1)));
                  this.currentUploadingFileName = dataToSave.get('chunkName').toString();
                  this.currentUploadingPercent = +(j * 100 / (partCount - 1)).toFixed(2);

                  if (j == partCount - 1) {
                    console.log('it is done...');
                    let joinResp = await this._archive.request({
                      action: this._archive.actions.joinChunks,
                      method: ApiMethods.post,
                      body: {
                        categoryName: this.formMetadataEntityName,
                        chunkName: this.currentUploadingFileName
                      }
                    });
                    console.log('join done. --> ', joinResp.data);
                    let archiveId = joinResp.data.archiveId;
                    //....................save archive related data.....................
                    let entityArchiveResp = await this._entityArchive.request({
                      action: this._entityArchive.actions.saveEntityArchive,
                      method: ApiMethods.post,
                      body: {
                        recordId: parentId,
                        archiveId: archiveId,
                        entityName: this.formKey,
                        formControlName: item.controlName,
                        archiveTitle: item.file.name
                      }
                    });  
                    if (entityArchiveResp.succeed) {
                      //this.uploading = false;
                      this.messageService.success(this.g[this._language.lang].fileUploadedSuccessfully);

                    }
                    j++;
                  }
                });
              }//i, dataToSave;
            }
          }
          else {
            console.log(resp.error);
            if (!(!resp.message)) {
              this.messageService.error(this.g[this._language.lang].ErrorMessage);
            }
            else {
              this.messageService.error(this.g[this._language.lang][resp.message]);
            }
            console.log('Invalid Extension');
          }
        }
        else {
          this.messageService.error(this.g[this._language.lang].InvalidFileSize);
          console.log('InvalidFileSize');
        }
      }
    }
  }
  onEnterPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.sendMessage();
    }
  }
  private scrollToBottom(): void {
    setTimeout(() => {

      if (this.messagesContainer && this.messagesContainer.nativeElement) {
        try {
          this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
        } catch (err) {
          console.error('Failed to scroll to bottom:', err);
        }
      }
    }, 10);

  }
  searchContacts() {
    return this.contacts.filter(contact => contact.name.includes(this.searchText));
  }
  searchChats() {
    return this.chats.filter(chat => {
      const contact = this.contacts.find(c => c.id === chat.userId);
      return contact ? contact.name.includes(this.searchText) : false;
    });
  }
  getContactName(userId: string): string {
    const contact = this.contacts.find(c => c.id === userId);
    return contact ? contact.name : 'Unknown';
  }
  getTimeFromDate(dateString: string): string {
    if (dateString.length <= 5)
      return dateString
    const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
    const result = new Date(dateString).toLocaleTimeString([], options);
    return result;
  }
  browserNotification(message) {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
    }
    else if (Notification.permission === "granted") {
      var notification = new Notification(message);
    }
    else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(function (permission) {
        if (permission === "granted") {
          var notification = new Notification(message);
        }
      });
    }
  }
  changeFilterDisplay() {
    if (!this.searchDisplayShow) {
      this.searchDisplayShow = true;
    } else {
      this.searchDisplayShow = false;
    }
  }
  //********** file */
  uploadChange(e: any) {
    let control = this.myForm.controls['fileupload'];
    if (!control && control.status == 'DISABLED') {
      return;
    }
    if (control.invalid) {
      let errors = control.errors;
      for (const key in errors) {
        this.messageService.error(this.g[this._language.lang][errors[key].message]);
      }
    }
    else {
      let existing = this.files.findIndex(f => f.controlName == 'fileupload');
      if (existing > -1) {
        this.files.splice(existing, 1);
      }
      this.files.push({ file: e.target.files[0], controlName: 'fileupload', archiveId: 0, archiveTitle: e.target.files[0].name });
    }
  }
  async viewFile() {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files[0].archiveId;
    let title = this.files[0].archiveTitle;
    let file = this.files[0].file;
    this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzContent: PreviewComponent,
      nzTitle: this.g[this._language.lang].filePreview + title,
      nzWrapClassName: 'preview-modal',
      nzData: {
        id: id,
        title: title,
        file: file,
      },
    });
  }
  getUploaderTitle() {
    //let validators = this.formMetadata.validators.filter(f => f.fieldConfigId == item.fieldId);
    if (this.files.length > 0) {
      return {
        //allowedTypes: validators.find(v => v.pattern?.length > 0).pattern,
        title: this.files[0].archiveTitle,
        hasFile: true
      };
    }
    else {
      return {
        //  allowedTypes: validators.find(v => v.pattern?.length > 0).pattern,
        title: this.g[this._language.lang]['uploadFile'] + ' ...',
        hasFile: false
      };
    }
  }
  async removeFile() {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files[0].archiveId;

    let resp = await this._entityArchive.request({
      action: this._entityArchive.actions.deleteEntityArchive,
      method: ApiMethods.post,
      body: {
        recordId: 0,//this.nzModalData.taskId,
        entityName: 0,//this.formKey,
        formControlName: 'fileuploader',
      }
    });
    if (resp.succeed) {
      let resp2 = await this._archive.request({
        action: this._archive.actions.deleteArchive,
        method: ApiMethods.delete,
        query: this._archive.encodeQueryData({ id: id })
      });
      // this.loading = false;
      if (resp2.succeed) {
        let index = this.files.findIndex(f => f.controlName == 'fileuploader');
        this.files.splice(index, 1);
      }
      else {
        this.messageService.error(this.g[this._language.lang].notPossibleDeleteFile);
      }
    } else {
      //this.loading = false;
      this.messageService.error(this.g[this._language.lang].notPossibleDeleteFile);
      console.error('remove file error --> ', this.g[this._language.lang][resp.message]);
    }
  }
}

export interface Contact {
  id: string;
  name: string;
}

export interface Message {
  text: string;
  archiveId: number;
  owned: boolean;
  date: string;
}

export interface Chat {
  userId: string;
  lastMessage: string;
  lastMessageDate: string;
}


