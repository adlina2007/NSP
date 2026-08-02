import { Component, Input, OnInit } from '@angular/core';
import {
  ApiMethods,
  IResponseModel,
  IArchiveItemModel,
  globalization,
  LanguageService,
} from 'common-services';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UdtService } from '../../services/udt.service';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import { RecordHistoryGridComponent } from '../recordHistoryGrid/recordHistoryGrid.component';

@Component({
  selector: 'app-recordHistoryModal',
  templateUrl: './recordHistoryModal.Component.html',
  standalone: false,
})
export class recordHistoryModalComponent implements OnInit {
  g = globalization;
  @Input() record: any;
  @Input() formKey: string;
  @Input() parentId: number;
  tableDate: any;
  constructor(
    private _nzModalService: NzModalService,
    private _udtService: UdtService,
    private _messageBoxService: NzMessageService,
    private _modal: NzModalService,
    public _language: LanguageService
  ) {}
  ngOnInit() {
    this.getDataTable();
  }
  async getDataTable() {
    let resp = await this._udtService.request({
      action: this._udtService.actions.getViewDataVersionHistory,
      method: ApiMethods.get,
      query: this._udtService.encodeQueryData({
        entityName: this.formKey,
        refId: this.record[this.formKey.split('.')[1] + '_Id'],
      }),
    });
    if (resp.succeed) {
      this.tableDate = resp.data;
    } else {
      this._messageBoxService.error(resp.message);
    }
  }
  viewDetails(data: any) {
    let leftModal = this._modal.create({
      nzMask: false, 
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child: {
          ChildEntity: this.formKey,
          COLUMN_NAME: 'ParentId',
        },
        orginalData: data.originalData,

        parentId: 0,
        flowItem: null,
        side: 'left', // برای شناسایی در کامپوننت
      },
      nzTitle: this.g[this._language.lang].originalData,
      nzWrapClassName: 'left-data-entry-modal',
      nzFooter: null,
      nzWidth: '50%',
      nzStyle: {
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100%',
        width: '50vw', // نیمی از صفحه
        margin: 0,
        padding: 0,
      },
    });

    let rightModal = this._modal.create({
      nzMask: false,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child: {
          ChildEntity: this.formKey,
          COLUMN_NAME: 'ParentId',
        },
        changedData: JSON.stringify([JSON.parse(data.changedJson)]),
        parentId: 0,
        flowItem: null,
        side: 'left', // برای شناسایی در کامپوننت
      },
      nzTitle: this.g[this._language.lang].changes,
      nzWrapClassName: 'right-audit-detail-modal',
      nzFooter: null,
      nzWidth: '50%',
      nzStyle: {
        position: 'fixed',
        top: 0,
        right: 0,
        height: '100%',
        width: '50vw', // نیمی از صفحه
        margin: 0,
        padding: 0,
      },
    });
  }
  viewDetailsGrid(data:any){
      this._modal.create({
      nzMask: false, 
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RecordHistoryGridComponent,
      nzData: {
        orginalData: data.originalData,
changedData: JSON.stringify([JSON.parse(data.changedJson)]),
      },
      nzTitle: this.g[this._language.lang].originalData,
      nzFooter: null,
      nzWidth: '100%',
      nzStyle: {
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100%',
        width: '100vw', // نیمی از صفحه
        margin: 0,
        padding: 0,
      },
    });
  }
}
