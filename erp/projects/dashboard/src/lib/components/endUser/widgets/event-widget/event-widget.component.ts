import { Component, OnInit } from '@angular/core';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { DomSanitizer } from '@angular/platform-browser';
import { UdtService } from '../../../../services/formUdt.service';
import { SafeResourceUrl } from '@angular/platform-browser';
import { ArchiveService, EntityArchiveService } from 'shareFormsArchive';

export interface IFormFileModel {
  controlName: string;
  file: File | null;
  archiveId: number;
  archiveTitle: string;
  thumbnailUrl?: string; // Optional property for thumbnail URL
}
export interface IeventsFiles {
  eventId: string;
  fileUrl: SafeResourceUrl;
}
export interface Ievents {
  CFG_event_Id: string;
  title: string;
  eventText: string;
  eventTime: string;
}
export interface IeventsWithFile {
  CFG_event_Id: string;
  title: string;
  eventText: string;
  eventTime: string;
  fileUrl: SafeResourceUrl;
}
@Component({
  selector: 'event-widget',
  templateUrl: 'event-widget.component.html',
  styleUrl: 'event-widget.component.scss',
  standalone: false,
})
export class EventWidgetComponent implements OnInit {
  //for modal
  WidgetfileUrl: SafeResourceUrl;
  title: string;
  eventText: string;

  events: Ievents[] = [];
  eventsWithFile: IeventsWithFile[] = [];
  eventsFiles: IeventsFiles[] = [];

  g = globalization;
  fileType: string = '';
  fileUrl: SafeResourceUrl = null;
  formKey: string = 'core.CFG_event';
  files: IFormFileModel[] = [];
  EventModalVisible: boolean = false;
  ListEventModalVisible: boolean = false;
  constructor(private archive: ArchiveService,
    public _Sanetizer: DomSanitizer,
    public _language: LanguageService,
    private _udtService: UdtService,
    private _entityArchiveService: EntityArchiveService,
    private _archiveService: ArchiveService,
    private _domsanitizerService: DomSanitizer,
  ) {
    this.getEvents();
  }

  ngOnInit() {
     ;
    //check 
  }
  modalLoockupClose() {
    this.EventModalVisible = false;
  }
  ListModalLoockupClose() {
    this.ListEventModalVisible = false;
  }
  async getEvents() {

    let respCompany = await this._udtService.request({
      action: this._udtService.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.CFG_event',
        pageSize: 10,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
    });
    if (respCompany.succeed) {
      const parsed = JSON.parse(respCompany.data.list || '[]');
      this.events = parsed;
      //Load Image
      for (let i = 0; i < this.events.length; i++) {
        this.queryOnFiles(this.events[i]);
        //        this.events[i].eventText.
      }

    }
  }
  async queryOnFiles(record) {
    let recordId = record[this.formKey.split('.')[1] + '_Id'];
    if (this.formKey == 'core.CFG_event') { recordId = recordId; }
    let resp = await this._entityArchiveService.request({
      action: this._entityArchiveService.actions.queryOnArchives,
      method: ApiMethods.get,
      query: this._entityArchiveService.encodeQueryData({ entityName: this.formKey, recordId: recordId })
    });
    if (resp.succeed && resp.data.length > 0) {
      this.files = [];
      let archivesJson = JSON.parse(resp.data);

      for (const item of archivesJson) {
        if (item.ArchiveTitle.indexOf('.jpeg') > -1 ||
          item.ArchiveTitle.indexOf('.jpg') > -1 ||
          item.ArchiveTitle.indexOf('.png') > -1) {
          let resp2 = await this._archiveService.request<Blob>({
            action: this._archiveService.actions.getItem,
            method: ApiMethods.get,
            query: this._archiveService.encodeQueryData({ id: item.ArchiveId }),
            respType: 'blob'
          });
          if (resp2?.size) {
            const url = this._domsanitizerService.bypassSecurityTrustResourceUrl(window.URL.createObjectURL(resp2)) as string;
            this.files.push({
              controlName: item.FormControlName,
              file: null,
              thumbnailUrl: url,
              archiveId: item.ArchiveId,
              archiveTitle: item.ArchiveTitle
            });
          } else {
            this.files.push({
              controlName: item.FormControlName,
              file: null,
              thumbnailUrl: null,
              archiveId: item.ArchiveId,
              archiveTitle: item.ArchiveTitle
            });
          }
        }
        else {
          this.files.push({
            controlName: item.FormControlName,
            file: null,
            thumbnailUrl: null,
            archiveId: item.ArchiveId,
            archiveTitle: item.ArchiveTitle
          });
        }
      }
    }
    // 
    if (this.files[0].archiveId > 0) {
      this.download(this.files[0], record)
    }
  }
  async download(file, eventItem) {

    let nameParts = file.archiveTitle.split('.');
    this.fileType = nameParts[nameParts.length - 1];
    if (['jpg', 'png', 'tiff', 'gif', 'jpeg'].indexOf(this.fileType.toLowerCase()) > -1) {
      let resp = await this.archive.request<Blob>({
        action: this.archive.actions.getItem,
        method: ApiMethods.get,
        query: this.archive.encodeQueryData({ id: file.archiveId }),
        respType: 'blob'
      });
      if (resp.size >= 0) {
        let reader = new FileReader();
        reader.onload = () => {
          this.fileUrl = reader.result;
           
          this.eventsFiles.push({ eventId: eventItem.CFG_event_Id, fileUrl: this.fileUrl });
          let event :Ievents = this.events.filter(e => e.CFG_event_Id == eventItem.CFG_event_Id)[0];
          this.eventsWithFile.push({ CFG_event_Id: event.CFG_event_Id,title:event.title,eventText :event.eventText,eventTime:event.eventTime, fileUrl: this.fileUrl });

        };
        reader.readAsDataURL(resp);
      }
    }
  }
  openModal(event) {
    //open form core.CFG_event
    if (event != 0) {
      this.WidgetfileUrl = event.fileUrl;// this.eventsWithFile.filter(c => c.eventId == event.CFG_event_Id)[0].fileUrl;
      this.title = event.Title;
      this.eventText = event.eventText;
      this.EventModalVisible = true;
    }
  }
  openListModal() {
    this.ListEventModalVisible = true;
  }
}
