import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { IUserListModel } from 'shareAdminAuthDashboard';
import { IRoleListModel, IUserRolesModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
  selector: 'user-roles',
  templateUrl: 'user-roles.component.html',
  styleUrls: ['user-roles.component.scss'],
  standalone: false,
})
export class UserRolesComponent implements OnInit {
  readonly #modal = inject(NzModalRef);
  readonly nzModalData: { user: IUserListModel } = inject(NZ_MODAL_DATA);
  allRoles: IRoleListModel[] = [];
  dataSource: IUserRolesModel[] = [];
  userRoles: string[] = [];
  loading: boolean = false;
searchText: string = '';
filteredDataSource: any[] = [];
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
  //ValueHasClient: boolean = false;
  constructor(
    private nzMessageService: NzMessageService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService,
  ) {}

  ngOnInit(): void {
    this.getAllRoles();

  }

  async getAllRoles() {
    let resp = await this._Auth.request({
      //action: this._Auth.actions.getAllRoles,
      action: this._Auth.actions.GetUnAssignRoles,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({ phrase: '' }),
    });
    this.allRoles = resp.data;

    for (const role of this.allRoles) {
      // if (role.roleName.includes('Client')) {
      //   this.ValueHasClient = true;
      // } else {
      //   this.ValueHasClient = false;
      // }
      this.dataSource.push({
        id: role.id,
        roleName: role.roleName,
        checked: false,
        localizedName: role.localizedName,
      });
    }
        this.filteredDataSource = [...this.dataSource];
    //this.getUserRoles();
  }
  filterRoles(): void {
    if (!this.searchText || this.searchText.trim() === '') {
        this.filteredDataSource = [...this.dataSource];
    } else {
        const searchTerm = this.searchText.toLowerCase().trim();
        this.filteredDataSource = this.dataSource.filter(role => 
            role.localizedName.toLowerCase().includes(searchTerm) ||
            (role.roleName && role.roleName.toLowerCase().includes(searchTerm))
        );
    }
}
clearSearch(): void {
    this.searchText = '';
    this.filterRoles();
}
  async getUserRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getUserRoles,
      method: ApiMethods.post,
      body: {
        userName: this.nzModalData.user.userName,
      },
    });
    this.userRoles = resp.data;
    for (const role of this.allRoles) {
      // if (role.roleName.includes('Client')) {
      //   this.ValueHasClient = true;
      // } else {
      //   this.ValueHasClient = false;
      // }
      this.dataSource.push({
        id: role.id,
        roleName: role.roleName,
        checked: this.userRoles.findIndex((x) => x == role.roleName) > -1,
        localizedName: role.localizedName,
      });
    }
  }
  onDefaultRoleChange(selectedRole: any) {
    this.selectedRole = selectedRole.id;
    console.log(this.selectedRole);
  }
  roleClick(role: IUserRolesModel, e: any) {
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
  }
  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }

  async save() {
    //create a list of selected role guids
    let roles: string[] = [];
    for (const role of this.dataSource) {
      if (role.checked) roles.push(role.id);
    }
    this.loading = true;
    let resp = await this._Auth.request({
      action: this._Auth.actions.AssignUserToRole,
      method: ApiMethods.post,
      body: {
        username: this.nzModalData.user.userName,
        roles: roles,
        defaultRole: this.selectedRole,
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

  selectRoleChange(role: IUserRolesModel, e: any) {
    let userRole = this.dataSource.find((r) => r.id == role.id);
    userRole.checked = e.target.checked;
    if (!e.target.checked && this.selectedRole == userRole.id) {
      console.log(this.selectedRole);
      this.selectedRole = null;
    }
  }

  // getGroups() {
  //     let resp = await this._Auth.request({
  //         action: this._Auth.actions.getGroups,
  //         method: ApiMethods.get,
  //         query: this._Auth.encodeQueryData({ roleId: this.selectedRole })
  //     });
  //         if (resp.succeed) {
  //             this.isBranch = resp.data.find(r => r.id == 1).checked;
  //             this.isProject = resp.data.find(r => r.id == 2).checked;

  //         }
  //     });
  // }
}
