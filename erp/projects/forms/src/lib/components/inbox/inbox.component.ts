import { Component, ElementRef, EventEmitter,  OnInit, Output, Renderer2 } from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods, globalization, ArraysService, LanguageService} from 'common-services';
import { IInboxModel, InboxHeaders } from '../../models/inbox.model';
import {  NzModalService } from 'ng-zorro-antd/modal';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import { FlowDesignerComponent } from '../designer/flow-designer.component';
import { UdtService } from '../../services/udt.service';
import { firstValueFrom, ReplaySubject, Subject } from 'rxjs';
import { FormControl, FormGroup } from '@angular/forms';
import { iconKeys, ReportViewerComponent } from 'common-modules';

@Component({
  standalone: false,
  selector: 'inbox',
  templateUrl: 'inbox.component.html',
  styleUrl: 'inbox.component.scss',
})
export class InboxComponent implements OnInit {
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  //************************ */
  inboxInfo: IInboxModel[] = [];
  previewTemplates: any = {};
  @Output() countInbox = new EventEmitter<number>();
  tableTitles = InboxHeaders;
  g = globalization;
  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    phrase: this.phrase,
  });
  loading: boolean = false;
  totalRecords: number = 0;
  pageIndex: number = 1;
  pageSize: number = 10;
  iconKeys = iconKeys;
  constructor(
    private _flows: FlowsService,
    private _modal: NzModalService,
    private _udt: UdtService,
    public _array: ArraysService,
    public _language: LanguageService
    //*********** */
    , private renderer: Renderer2, private elRef: ElementRef
  ) {
 
  }
  ngOnInit() {
    this.getInbox(10, 1);
  }
    //********* resize ************ */
    initResize(event: MouseEvent, column: string) {
        //setTimeout(() => {
            event.preventDefault();
            this.currentCol = column;
            const th = (event.target as HTMLElement).closest('th');
            if (th) {
                this.startWidth = th.getBoundingClientRect().width;
                console.log('startWidth =' + this.startWidth);
                this.startX = event.clientX;
                this.mouseMoveListener = this.renderer.listen('document', 'mousemove', (e) => this.onMouseMove(e));
                this.mouseUpListener = this.renderer.listen('document', 'mouseup', () => this.stopResize());
            }
       // }, 300);
    }

    onMouseMove(event: MouseEvent) {
    if (!this.currentCol) return;    
    const dx = event.clientX - this.startX;
    console.log('dx =' + dx);
    const index = this.getColumnIndex(this.currentCol);
    console.log('index =' + index);
    if (index < 0) return;
    const newWidth = Math.max(60, this.startWidth + dx);
    const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
    const th = thList[index] as HTMLElement;
    console.log('th =' + th);
    if (th) {
      th.style.width = `${newWidth}px`;
      console.log('newWidth =' + newWidth);
    }
    }

    stopResize() {
        this.currentCol = null;
        if (this.mouseMoveListener) { this.mouseMoveListener(); }
        if (this.mouseUpListener) { this.mouseUpListener(); }
    }
    private getColumnIndex(column: string): number {
        let r = -1
        this.tableTitles.forEach(element => {
            if (column === element.name) {
                r = element.i;
            }
        });
        return r;
    }
    //     private getColumnIndex(column: string): number {
    //     let r = -1
    //     if (column === 'name') return 0
    //     if (column === 'email') return 1
    //     if (column === 'registerDate') return 2

    //     return r;
    // }
    //********************* */
  changeIndex(num) {

    this.pageIndex = num;
    this.getInbox(10, this.pageIndex);
  }
  async getInbox(pageSize: any, pageIndex: any) {
    this.loading = true;
    let resp = await this._flows.request({
      action: this._flows.actions.Inbox,
      method: ApiMethods.get,
      query: this._flows.encodeQueryData({
        phrase: this.phrase.value,
        pageSize: pageSize,
        pageIndex: pageIndex,
      }),
    });
    this.loading = false;
    if (resp.succeed) {
      this.inboxInfo = resp.data;
      this.totalRecords =resp.totalRecords;
        
        this.countInbox.emit(resp.totalRecords);
      //console.log('formName = ', resp.data);
      let groupedInfo = this._array.groupBy(this.inboxInfo, 'formName');

      for (const key in groupedInfo) {
        let template = await this.getFormTemplate(key);
        this.previewTemplates[key] = template?.length > 0 ? template[0] : '';
      }
    } else {
      console.log(
        'inbox error --> ',
        this.g[this._language.lang][resp.message],
      );
    }
  }
  resetFilter() {
    this.phrase.setValue('');
  }
  async open(data: IInboxModel) {
    //IsSeen = true InboxIsSeen

    let resp = await this._flows.request({
      action: this._flows.actions.InboxSetIsSeen,
      method: ApiMethods.get,
      query: this._flows.encodeQueryData({ TaskId: data.taskId }),
    });
    if (resp.succeed) {
      this.countInbox.emit(resp.data.length);
    } else {
      console.log(
        'inbox error --> ',
        this.g[this._language.lang][resp.message],
      );
    }
    //..........................................
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child: null,
        parentId: null,
        flowItem: data,
      },
      nzTitle: data.title,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '   ',
    });
    modal.afterClose.subscribe(() => {
      this.getInbox(10, 1);
    });
  }
  openFlowHistory(data: IInboxModel) {
    this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: FlowDesignerComponent,
      nzData: {
        isOpenWorkflow: true,
        processId: data.processId,
        referenceCode: data.referenceCode,
      },
      nzTitle: ' ',
      nzWrapClassName: 'flow-history-modal',
      nzFooter: '   ',
    });
  }
  async openPreview(data: IInboxModel) {
    //IsSeen = true InboxIsSeen
    let resp = await this._flows.request({
      action: this._flows.actions.InboxSetIsSeen,
      method: ApiMethods.get,
      query: this._flows.encodeQueryData({ TaskId: data.taskId }),
    });
    if (resp.succeed) {
      this.countInbox.emit(resp.data.length);
    } else {
      console.log(
        'inbox error --> ',
        this.g[this._language.lang][resp.message],
      );
    }
    //..........................................
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ReportViewerComponent,
      nzTitle: `${data.processName} - ${data.title}`,
      nzWrapClassName: 'import-excel-modal',
      nzFooter: '   ',
      nzWidth: '100vw',
      nzStyle: {
        height: '100vh',
        padding: 0,
        margin: 0,
        overflow: 'hidden',
        top: '10px',
      },
      nzBodyStyle: {
        height: 'calc(100vh - 55px)',
        overflow: 'auto',
      },
    });
    modal.componentInstance.templateId =
      this.previewTemplates[data.formName].id;
    modal.componentInstance.dataId = data.referenceCode;
    modal.componentInstance.isLast = data.isLast;
    modal.componentInstance.isFromInbox = true;
    modal.afterClose.subscribe(() => {
      this.getInbox(10, 1);
    });

    // let modal = this._modal.create({
    //     nzMask: true,
    //     nzClosable: true,
    //     nzCloseOnNavigation: true,
    //     nzMaskClosable: false,
    //     nzContent: FormPreviewComponent,
    //     nzData: {
    //         formKey: data.formName,
    //         recordId: this.editId,
    //         template: this.previewTemplates[data.formName]
    //     },
    //     nzTitle: data.title,
    //     nzWrapClassName: 'data-entry-modal',
    //     nzFooter: '   '
    // });

    // modal.afterClose.subscribe(() => {
    //     this.getInbox();
    // });
  }
  //.........................................................................................
  async getFormTemplate(formKey: string) {
    let subject = new ReplaySubject<any>();
    let resp = await this._udt.request({
      action: this._udt.actions.getPrintTemplates,
      method: ApiMethods.get,
      query: this._udt.encodeQueryData({ entityName: formKey }),
    });
    if (resp.succeed) {
      subject.next(resp.data);
    } else {
      subject.error(resp.message);
    }
    return firstValueFrom(subject);
  }
}
