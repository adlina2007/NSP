import { Component, OnInit, inject } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IGroups, IRoleListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
  selector: 'app-modal',
  templateUrl: './role-management-modal.component.html',
  styleUrls: ['./role-management-modal.component.scss'],
  standalone: false,
})
export class RoleManagementModalComponent implements OnInit {
  readonly #modal = inject(NzModalRef);
  readonly nzModalData: {
    type: string;
    role: IRoleListModel;
    allRoles: IRoleListModel[];
  } = inject(NZ_MODAL_DATA);
  //modalData: IUserListModel = JSON.parse(this.nzModalData);
  indeterminate = true;

  roleName: FormControl = new FormControl(this.nzModalData.role.roleName, [
    Validators.required,
  ]);
  localizedName: FormControl = new FormControl(
    this.nzModalData.role.localizedName,
    [Validators.required]
  );
  parentId: FormControl = new FormControl(this.nzModalData.role.parentId, []);
  id: FormControl = new FormControl(this.nzModalData.role.id, []);
  groups: IGroups[] = [];
  groupsControl: FormArray = new FormArray([]);
  allRoles: IRoleListModel[] = this.nzModalData.allRoles;

  myForm: FormGroup = new FormGroup({
    name: this.roleName,
    id: this.id,
    localizedName: this.localizedName,
    parentId: this.parentId,
    groupsControl: this.groupsControl,
  });
  g = globalization;
  constructor(
    private nzMessageService: NzMessageService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService
  ) {}

  ngOnInit(): void {
    this.getGroups();
    this.allRoles=this.allRoles.filter(t=>t.id!==this.nzModalData.role.id);
  }

  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }

  save() {
    //
    if (this.myForm.valid) {
      this.register();
    }

    //this.saveGroups();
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
    model.name = model.name.replace(/\s+/g, '_').trim();
    if (
      model.name.toUpperCase() == 'ADMIN' ||
      model.name.toUpperCase() == 'ROOT' ||
      model.name.toUpperCase() == 'AMINISTRATOR'
    ) {
      this.nzMessageService.error(this.g[this._language.lang].msg66);
      return;
    }
    let action =
      this.id.value == null
        ? this._Auth.actions.addRole
        : this._Auth.actions.editRole;
    let resp = await this._Auth.request({
      action: action,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      this.destroyModal(false);
      if (
        resp.message.substring(0, 3) == 'msg' 
      ) {
        this.nzMessageService.success(this.g[this._language.lang][resp.message]);
      }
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

  async getGroups() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getGroups,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({ roleId: this.id.value }),
    });
    if (resp.succeed) {
      this.groups = resp.data;
      let index = 0;
      for (const g of this.groups) {
        let control = new FormControl(g.checked, []);
        this.groupsControl.setControl(index, control);
        index++;
      }
    }
  }

  async saveGroups() {
    let data = this.groups
      .filter((g, index) => this.groupsControl.at(index).value)
      .map((g) => g.id);
    let resp = await this._Auth.request({
      action: this._Auth.actions.addRoleGroups,
      method: ApiMethods.post,
      body: {
        roleId: this.id.value,
        groups: data,
      },
    });
  }
}
