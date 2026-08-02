import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import {
  ApiMethods,
  BridgeService,
  FormsHttpService,
  globalization,
  LanguageService,
} from 'common-services';
import { DataEntryComponent } from '../data-entry/data-entry.component';

@Component({
    selector: 'sub-form',
    templateUrl: 'sub-form.component.html',
    standalone:false
})
export class SubFormComponent implements OnDestroy, OnInit, OnChanges {
  dependentBatchGrid: any;
  @Input() formKey: string;
  @Input() parentId: number;
  @Input() parentEntityName: string = '';
  @Input() readonly: boolean = false;
  @Input() specialAccesses: any[] = [];
  @Input() tempStatus?: number = null;
  isVisible: boolean = false;
  @Output() closeSubForm: EventEmitter<any> = new EventEmitter();
  @Output() openSubForm: EventEmitter<any> = new EventEmitter();
  formMetadataInput: any;
  @ViewChild('dataEntry') dataEntry!: DataEntryComponent;
  columns: any[];
  // data: any[];
  totalRecords: number = 0;
  loading: boolean = false;
  refresh: number = 0;
  g = globalization;
  modalOpened: boolean = false;
  formMode: string = '';
  IsSys: boolean = true;

  constructor(
    private _bridge: BridgeService,
    private _modal: NzModalService,
    private _formsService: FormsHttpService,

    public _language: LanguageService
  ) {}
  ngOnDestroy(): void {
    console.log('destroy sub form');
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parentId']?.currentValue > -1) {
      this.refresh++;
    }
  }

  ngOnInit() {
    this.getFormMetadata();
  }
  async getFormMetadata() {
    if (
      this.formKey != null &&
      this.formKey != '' &&
      this.formKey != undefined
    ) {
      let resp = await this._formsService.request({
        action: this._formsService.actions.getFormMetaData,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({
          FormKey: this.formKey,
        }),
      });
      if (resp.succeed) {
        this.formMetadataInput = resp.data;
        this.formMode = resp.data.formMode;
        this.IsSys = resp.data.isSys;
      }
    }
  }
  dependentBatch(e: any) {
    this.dependentBatchGrid = e;
  }
  setForm(data: any) {
    this.isVisible = true;
    this.beforeOpenModal();
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child: {
          ChildEntity: this.formKey,
          COLUMN_NAME: 'ParentId',
        },
        parentId: this.parentId,
      },

      nzTitle: this.g[this._language.lang].AddRecord,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: null,
    });

    modal.componentInstance.onFormLoad.subscribe(() => {
      
      modal.componentInstance.setForm(data);
    });
    modal.componentInstance.afterEdit.subscribe(() => {
      modal.destroy(null);
      this.refresh++;
    });

    modal.afterClose.subscribe(() => {
      this.afterCloseModal();
      this.isVisible = false;
      modal.componentInstance.ngOnDestroy();
      modal.componentInstance = null;
      modal.destroy();
      modal = null;
    });
  }
  afterOpenModal(e: any) {}
  getForm(data: any) {
    this._bridge.eventCall.next({
      key: 'getForm',
      data: data,
    });
  }
  synchByServer() {
     
    this._bridge.eventCall.next({
      key: 'syncChild',
      data: this.parentId,
    });
  }

  toggle(change: boolean) {
    this.refresh++;
  }

  beforeOpenModal(e?) {
     
    if(e===true){
      this.modalOpened = true;
    }
    this.openSubForm.emit(true);

  }
  afterCloseModal() {
    this.modalOpened = false;
    this.closeSubForm.emit(true);
  }
}
