import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';
import { IGroupListModel, IGroupRolesModel, IRoleListModel } from '../../models/system-admin-group-management.model';

@Component({
  selector: 'app-group-roles',
  templateUrl: './group-roles.component.html',
  standalone: false,
})
export class GroupRolesComponent {
  readonly #modal = inject(NzModalRef);
  readonly nzModalData: {
    group: IGroupListModel;
  } = inject(NZ_MODAL_DATA);
  allRoles: any[] = [];
  dataSource: IGroupRolesModel[] = [];
  gropRoles: string[] = [];
  loading: boolean = false;

  isBranch: boolean = false;
  isProject: boolean = false;

  selectedRole: string = '';
  branches: any[] = [];
  projects: any[] = [];

  roles: FormControl = new FormControl([]);
  branch: FormControl = new FormControl(0);
  project: FormControl = new FormControl();

  myForm: FormGroup = new FormGroup({
    branch: this.branch,
    project: this.project,
    roles: this.roles,
  });
  g = globalization;
  constructor(
    private nzMessageService: NzMessageService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService,
  ) {}

  ngOnInit(): void {
    //
    this.getAllRoles();
  }

  async getAllRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getRoleUser,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({ phrase: '' }),
    });
    this.allRoles = resp.data;
    this.getGroupRoles();
  }

  async getGroupRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getGroupRoles,
      method: ApiMethods.post,
      body: {
        name: this.nzModalData.group.name,
      },
    });
    this.gropRoles = resp.data;
    //
    for (const role of this.allRoles) {
      this.dataSource.push({
        id: role.id,
        roleName: role.localName + ' (' + role.userFullname + ')',
        checked: this.gropRoles.findIndex((x) => x == role.name) > -1,
      });
    }
  }

  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }

  async save() {
    this.loading = true;
    let resp = await this._Auth.request({
      action: this._Auth.actions.saveGroupRoles,
      method: ApiMethods.post,
      body: {
        GroupName: this.nzModalData.group.name,
        roles: this.dataSource,
      },
    });
    this.loading = false;
    if (resp.message.substring(0, 3) == 'msg') {
      this.nzMessageService.info(this.g[this._language.lang][resp.message]);
    } else {
      this.nzMessageService.info(resp.message);
    }
    this.destroyModal(false);
  }

  selectRoleChange(role: IGroupRolesModel, e: any) {
    let userRole = this.dataSource.find((r) => r.id == role.id);
    userRole.checked = e.target.checked;
  }

  roleClick(role: IGroupRolesModel, e: any) {
    e.preventDefault();
    e.stopPropagation();
    let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
    if (!checkbox.checked) {
      checkbox.click();
    }
    document
      .querySelector('nz-form-item.selected')
      ?.classList.remove('selected');
    e.target.closest('nz-form-item').classList.add('selected');
    this.selectedRole = role.id;
  }
}
