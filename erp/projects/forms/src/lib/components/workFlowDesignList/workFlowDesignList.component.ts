import {
  AfterContentInit,
  AfterViewInit,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { FlowHistoryHeaders } from '../../models/data.models';
import { iconKeys } from 'common-modules';
import {
  FlowDesignerInputComponent,
  FlowDesignerInputCamundaComponent,
} from '../../../public-api';

@Component({
  selector: 'workFlowDesignList',
  templateUrl: 'workFlowDesignList.component.html',
  styleUrl: 'workFlowDesignList.component.scss',
  standalone: false,
})
export class WorkFlowDesignListComponent implements AfterViewInit {
  readonly _modalRef: any = null;
  readonly modalData: { processId?: number; referenceCode: string;processKey: string; xml?: any } =
    null;
  @Input() processId: string;
  @Input() processKey: string;
  @Input() referenceCode: string;
  @Output() tabTitleW: EventEmitter<string>;
  historyData: any[] = [];
  allHistoryData: any[] = [];
  tableTitles = FlowHistoryHeaders;
  g = globalization;
  iconKeys = iconKeys;
  pageIndex = 1;
  pageSize = 20;

  modal: import('ng-zorro-antd/modal').NzModalRef<
    FlowDesignerInputComponent,
    any
  >;
  modalCamunda: import('ng-zorro-antd/modal').NzModalRef<
    FlowDesignerInputCamundaComponent,
    any
  >;
  constructor(
    private _flowService: FlowsService,
    public _language: LanguageService,
    private nzModalService: NzModalService,
  ) {
    this.tabTitleW = new EventEmitter<string>();
    try {
      this._modalRef = inject(NzModalRef);
      this.modalData = inject(NZ_MODAL_DATA);

      this.processId = this.modalData.processId.toString();
      this.referenceCode = this.modalData.referenceCode;
      this.processKey = this.modalData.processKey;
    } catch (error) {}
  }
  editWorkFlow(item) {
    this.modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzWidth: '100vw',
      nzContent: FlowDesignerInputComponent,
      nzData: {
        xml:"", //item.content,
        isEditModal: true,
        processId: item.id,
        processKey: item.processKey,
      },
      nzTitle: 'Edit Work Flow',
    });
    this.modal.afterClose.subscribe(() => {
      this.getFlowHistory();
    });
  }
  formRoute(route: string) {
     
   this.tabTitleW.emit(route);
  }
  editWorkFlowCamunda(item) {
   // this.tabTitleW.emit('forms/designerInputCamunda/Edit Work Flow');
    this.modalCamunda = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzWidth: '100vw',
      nzContent: FlowDesignerInputCamundaComponent,
      nzData: {
        xml:"", //item.content,
        isEditModal: true,
        processId: item.id,
        processKey: item.processKey,
      },
      nzTitle: 'Edit Work Flow',
    });
    this.modalCamunda.afterClose.subscribe(() => {
      this.getFlowHistory();
    });
  }

  ngAfterViewInit() {
    window.setTimeout(() => {
      this.getFlowHistory();
    }, 500);
  }
  onPageIndexChange(index: number): void {
    this.pageIndex = index;
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
  }
  async getFlowHistory() {   
    this.historyData = [];
    let resp = await this._flowService.request({
      action: this._flowService.actions.GetProcesses,
      method: ApiMethods.get,
      query: this._flowService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.historyData = resp.data;
      this.allHistoryData = resp.data;
    } else {
      console.log('flow history error --> ', resp.message);
    }
  }
  search(e) {
    if (e.target.value) {
      this.historyData = this.allHistoryData.filter(
        (t) =>
          t.name.toLowerCase().includes(e.target.value) ||
          t.processKey.toLowerCase().includes(e.target.value),
      );
    } else {
      this.historyData = this.allHistoryData;
    }
  }
}
