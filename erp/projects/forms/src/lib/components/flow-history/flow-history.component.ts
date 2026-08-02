import {
  AfterContentInit,
  AfterViewInit,
  Component,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { FlowHistoryHeaders } from '../../models/data.models';
import { iconKeys } from 'common-modules';

@Component({
  selector: 'flow-history',
  templateUrl: 'flow-history.component.html',
  styleUrl: 'flow-history.component.scss',
  standalone: false,
})
export class FlowHistoryComponent implements AfterViewInit {
  readonly _modalRef: any = null;
  readonly modalData: {
    processId?: number;
    referenceCode: string;
    isCamundaTask: boolean;
  } = null;
  @Input() processId: string;
  @Input() referenceCode: string;
  @Input() isCamundaTask: boolean;

  historyData: any[] = [];
  tableTitles = FlowHistoryHeaders;
  g = globalization;
  iconKeys = iconKeys;
  constructor(
    private _flowService: FlowsService,
    public _language: LanguageService,
  ) {
    try {
      this._modalRef = inject(NzModalRef);
      this.modalData = inject(NZ_MODAL_DATA);

      this.processId = this.modalData.processId.toString();
      this.referenceCode = this.modalData.referenceCode;
      this.isCamundaTask = this.modalData.isCamundaTask;
    } catch (error) {}
  }
  ngAfterViewInit() {
    if (!!this.processId) {
      window.setTimeout(() => {
        this.getFlowHistory();
      }, 500);
    }
  }
  async getFlowHistory() {
    let model = {
      processId: this.processId,
      referenceNumber: this.referenceCode,
      isHistory: true,
      isCamundaTask: this.isCamundaTask,
    };
    let resp = await this._flowService.request({
      action: this._flowService.actions.GetFlowHistory,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      this.historyData = resp.data;
    } else {
      console.log('flow history error --> ', resp.message);
    }
  }
}
