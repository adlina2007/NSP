import {
  AfterContentInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  SimpleChanges,
  EventEmitter,
  inject,
} from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods } from 'common-services';
import { array } from '@amcharts/amcharts5';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { boolean } from 'mathjs';

@Component({
  selector: 'flow-designer-input-camunda',
  templateUrl: 'designer_input-camunda.component.html',
  styleUrl: 'designer_input-camunda.component.scss',
  standalone: false,
})
export class FlowDesignerInputCamundaComponent implements OnDestroy, OnInit {
  @Input() DataForm?: any;
  isEditModal?: boolean = false;
  xml?: string = '';
  processKey: string = '';
  @Input() componentName: string= "NewInstance" +this.randomInt(1, 100).toString();;
  processId: string = '0';
  readonly _modalRef: any = null;
  modalData: {
    xml?: any;
    isEditModal: boolean;
    processId: string;
    processKey: string;
  } = null;
  constructor(private _flows: FlowsService) {
    try {
      this._modalRef = inject(NzModalRef);
      this.modalData = inject(NZ_MODAL_DATA);
    } catch (error) {}
  }

  title = 'bpmn-js-angular';
  //diagramUrl = 'https://cdn.statically.io/gh/bpmn-io/bpmn-js-examples/dfceecba/starter/diagram.bpmn';
  diagramUrl = `${window.origin}../../../assets/bpmn/workflow.bpmn`;
  importError?: Error;

  ngOnInit(): void {
    console.log(this.componentName);
    if (!!this.processKey) {
      this.getFlowHistory();
    }

    let dataForm = this.DataForm;
    if (this.modalData?.isEditModal) {
      this.isEditModal = true;
      this.xml = this.modalData.xml;
      this.processId = this.modalData.processId;
      this.processKey = this.modalData.processKey;
    }
    document.body.attributes['dir'].nodeValue = 'ltr';
    let el = document.getElementsByTagName('nz-layout');
    el[1].classList.remove('ant-layout-rtl');
    el[1].classList.add('direction-ltr');
  }
  handleImported(event) {
    const { type, error, warnings } = event;

    if (type === 'success') {
      console.log(`Rendered diagram (%s warnings)`, warnings.length);
    }

    if (type === 'error') {
      console.error('Failed to render diagram', error);
    }
    this.importError = error;
  }
  async getFlowHistory() {
    let resp = await this._flows.request({
      action: this._flows.actions.GetProcessByProcessKey,
      method: ApiMethods.get,
      query: this._flows.encodeQueryData({
        ProccessKey: this.processKey,
      }),
    });
    if (resp.succeed) {
      this.xml = resp.data.process.content;
      this.processId = resp.data.processId;
    } else {
      console.log('flow history error --> ', resp.message);
    }
  }
   randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

  ngOnDestroy(): void {
    document.body.attributes['dir'].nodeValue = 'rtl';
    let el = document.getElementsByTagName('nz-layout');
    el[1].classList.remove('direction-ltr');
    el[1].classList.add('ant-layout-rtl');
  }
}
