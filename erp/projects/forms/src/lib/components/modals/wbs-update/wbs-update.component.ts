import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { WbsService } from '../../../services/wbs.service';
import { ApiMethods, IWbs, LanguageService, globalization } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ITreeNodeInterface } from '../../wbs/wbs.component';
import { ToGregorianPipe, toJalaliPipe } from 'common-modules';

@Component({
  selector: 'app-wbs-update',
  templateUrl: './wbs-update.component.html',
  standalone:false
})
export class WbsUpdateComponent implements OnInit {
  @Input() input: ITreeNodeInterface;
  @Input() parentOptions: { key: string; value: string }[];
  @Output() updatedRecord: EventEmitter<IWbs> = new EventEmitter<IWbs>(); // Event emitter for updated record
  myForm: FormGroup;
  g = globalization;
  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private _wbsService: WbsService,
    private _toGregorianPipe: ToGregorianPipe,
    private _toJalaliPipe: toJalaliPipe,
    private _messageBox: NzMessageService
    , public _language: LanguageService
  ) { }

  ngOnInit(): void {
    //   
    this.myForm = this.fb.group({
      title: [this.input?.title || '', Validators.required],
      parentId: [this.input?.parent?.key || ''],
      icon: [this.input?.icon || ''], // Removed Validators.required
      weight: [this.input?.weight || ''],
      nodeValue: [this.input?.nodeValue || ''],
      planedStartDate: [this._toJalaliPipe.transform(this.input?.planedStartDate)],
      planedEndDate: [this._toJalaliPipe.transform(this.input?.planedEndDate)],
      planedCost: ['']
    });
  }

  async save(): Promise<void> {
    if (this.myForm.valid) {
      const parentIdValue = this.myForm.value.parentId
        ? this.myForm.value.parentId
        : null;

      let resp = await this._wbsService
        .request({
          action: this._wbsService.actions.updateWBS,
          method: ApiMethods.put,
          body: {
            Id: this.input.id,
            Title: this.myForm.value.title,
            Icon: this.myForm.value.icon,
            SelfId: parentIdValue,
            Weight: this.myForm.value.weight,
            planedStartDate: this._toGregorianPipe.transform(this.myForm.value.planedStartDate, 'hasTime'),
            planedEndDate: this._toGregorianPipe.transform(this.myForm.value.planedEndDate, 'hasTime'),
            planedCost: this.myForm.value.planedCost.replaceAll(',', '')
          },
        });
      if (resp.succeed) {
        this._messageBox.success('msg11');
        this.modal.closeAll();
        this.updatedRecord.emit({ // Emit updated record
          id: this.input.id,
          selfId: parentIdValue,
          title: this.myForm.value.title,
          createDate: this.input.createDate,
          hasChild: this.input.hasChild,
          expand: this.input.expand,
          levelLink: this.input.levelLink,
          icon: this.myForm.value.icon,
          nodeValue: this.myForm.value.nodeValue,
          weight: this.myForm.value.weight,
        });
      } else {
        this._messageBox.error('errorOperation');
      }
    } else {
      Object.values(this.myForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
      this._messageBox.error('fillAllRequiredFields');
    }
  }

  closeModal(): void {
    this.modal.closeAll();
  }
}
