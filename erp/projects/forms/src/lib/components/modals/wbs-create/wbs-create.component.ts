import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { WbsService } from '../../../services/wbs.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ToGregorianPipe } from 'common-modules';
import { IWbs, globalization, ApiMethods, LanguageService } from 'common-services';

@Component({
  selector: 'app-wbs-create',
  templateUrl: './wbs-create.component.html',
  standalone: false
})
export class WbsCreateComponent implements OnInit {
  @Input() parentOptions: { key: string; value: string }[];
  myForm: FormGroup;
  g = globalization;
  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private _wbsService: WbsService,
    private _toGregorianPipe: ToGregorianPipe,
    private _messageBox: NzMessageService
    , public _language: LanguageService
  ) { }

  ngOnInit(): void {
    this.myForm = this.fb.group({
      title: ['', Validators.required],
      parentId: [''],
      icon: [''], // Removed Validators.required
      weight: [''],
      nodeValue: [''],
      planedStartDate: [''],
      planedEndDate: [''],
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
          action: this._wbsService.actions.createWBS,
          method: ApiMethods.post,
          body: {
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
        this._messageBox.success(this.g[this._language.lang].newBranchcreatedSuccessfully);
        this.modal.closeAll();
      } else {
        this._messageBox.error(this.g[this._language.lang].errorOperation);
      }
    } else {
      Object.values(this.myForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
      this._messageBox.error(this.g[this._language.lang].fillAllRequiredFields);
    }
  }
  closeModal(): void {
    this.modal.closeAll();
  }
}
