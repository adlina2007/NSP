import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IGroupListModel } from '../../models/system-admin-group-management.model';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
  selector: 'app-group-management-modal',
  templateUrl: './group-management-modal.component.html',
  standalone: false,
})
export class GroupManagementModalComponent {
  readonly #modal = inject(NzModalRef);
  readonly nzModalData: { type: string; group: IGroupListModel } =
    inject(NZ_MODAL_DATA);
  //modalData: IUserListModel = JSON.parse(this.nzModalData);
  indeterminate = true;

  name: FormControl = new FormControl(this.nzModalData.group.name, [
    Validators.required,
  ]);
  id: FormControl = new FormControl(this.nzModalData.group.id, []);
  code: FormControl = new FormControl(this.nzModalData.group.code, [
    Validators.required,
  ]);

  myForm: FormGroup = new FormGroup({
    name: this.name,
    code: this.code,
    id: this.id,
  });

  g = globalization;
  constructor(
    private nzMessageService: NzMessageService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService
  ) {}

  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }

  save() {
    this.register();
  }
  omit_char(event) {
    var k;
    k = event.charCode;
    return (
      (k > 64 && k < 91) ||
      (k > 96 && k < 123) ||
      k == 8 ||
      k == 32 ||
      (k >= 48 && k <= 57)
    );
  }
  async register() {
    if (this.myForm.invalid) {
      return;
    }
    var model = this.myForm.value;
    model.code = model.code.replace(/\s+/g, '_').trim();
    if (
      model.code == 'Admin' ||
      model.code == 'Root' ||
      model.code == 'Administrator'
    ) {
      this.nzMessageService.error(this.g[this._language.lang].msg67);
      return;
    }
    let action =
      this.id.value == null
        ? this._Auth.actions.addGroup
        : this._Auth.actions.editGroup;
    let resp = await this._Auth.request({
      action: action,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      this.destroyModal(false);
    } else {
      if (
        resp.message.substring(0, 3) == 'msg' ||
        resp.message == 'duplicateError'
      ) {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.info(resp.message);
      }
    }
  }
}
