import { Component, ElementRef, inject, Renderer2 } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { UserRolesComponent } from '../user-roles/user-roles.component';
import {
  IUserListModel,
  UdtAdminService,
  UserListTitles,
} from 'shareAdminAuthDashboard';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UserManagementModalComponent } from '../user-management-modal/user-management-modal.component';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { ChangePasswordComponent } from '../change-password/change-password.component';
import { globalization } from 'common-services';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
interface User {
  name: string;
  email: string;
  registerDate: Date;
}
@Component({
  selector: 'UserManagement',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
  standalone: false,
})
export class UserManagementComponent {
  listOfData: User[] = [
    {
      name: 'علی',
      email: 'ali@example.com',
      registerDate: new Date('2024-01-15'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
    {
      name: 'ناهید',
      email: 'nahid@example.com',
      registerDate: new Date('2024-02-20'),
    },
  ];
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  //************************ */
    pageIndex: number = 1;
  pageSize: number = 10;
  dataSource: IUserListModel[] = [];
  tableTitles = UserListTitles;
  companies: any = {};
  companyList: any[] = [];
  fillSearchList: any = [];

  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    phrase: this.phrase,
  });

  userModal: import('ng-zorro-antd/modal').NzModalRef<
    UserManagementModalComponent,
    any
  >;
  g = globalization;
  constructor(
    private nzModalService: NzModalService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService,
    private _forms: UdtAdminService,
    private renderer: Renderer2,
    private elRef: ElementRef,
    private nzMessageService: NzMessageService
  ) {}
  initResize(event: MouseEvent, column: string) {
    event.preventDefault();
    this.currentCol = column;
    const th = (event.target as HTMLElement).closest('th');
    if (th) {
      let thWidth = 0;
      const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
      const index = this.getColumnIndex(this.currentCol);
      const th = thList[index] as HTMLElement;
      if (th) {
        thWidth = Number(
          th.style.width.substring(0, th.style.width.length - 2),
        );
      }
      this.startWidth = thWidth; //th.getBoundingClientRect().width;
      console.log('startWidth =' + this.startWidth);
      this.startX = event.clientX;
      this.mouseMoveListener = this.renderer.listen(
        'document',
        'mousemove',
        (e) => this.onMouseMove(e),
      );
      this.mouseUpListener = this.renderer.listen('document', 'mouseup', () =>
        this.stopResize(),
      );
    }
  }
  onMouseMove(event: MouseEvent) {
    if (!this.currentCol) return;
    const dx = event.clientX - this.startX;
    console.log('dx =' + dx);
    const index = this.getColumnIndex(this.currentCol);
    console.log('index =' + index);
    if (index < 0) return;
    const newWidth = Math.max(60, this.startWidth + dx);
    const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
    const th = thList[index] as HTMLElement;
    console.log('th =' + th);
    if (th) {
      th.style.width = `${newWidth}px`;
      let tbl = document.getElementById('tblResizable');
      //tbl.colgroup
      console.log('newWidth =' + newWidth);
    }
  }

  stopResize() {
    this.currentCol = null;
    if (this.mouseMoveListener) {
      this.mouseMoveListener();
    }
    if (this.mouseUpListener) {
      this.mouseUpListener();
    }
  }

  private getColumnIndex(column: string): number {
    let r = -1;
    this.tableTitles.forEach((element) => {
      if (column === element.name) {
        r = element.i;
      }
    });
    return r;
  }
  //********************* */
  tableQueryChanged(e: NzTableQueryParams) {
    console.log('query params --> ', e);
    this.pageIndex = e.pageIndex;
  }
  refreshGV() {
    this.getAllUsers();
  }
  showModal(type: 'add' | 'edit', id: string) {
    let data: IUserListModel = null;
    if (id == '') {
      data = {
        firstname: '',
        lastname: '',
        password: '',
        confirmationPassword: '',
        phoneNumber: '',
        id: '',
        roles: '',
        imageUrl: '',
        userName: '',
        isActive: false,
        lockoutEnabled: false,
      };
    } else {
      data = this.dataSource.find((u) => u.id == id);
    }
    this.userModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: UserManagementModalComponent,
      nzData: {
        type,
        user: data,
      },
      nzTitle:
        type == 'add'
          ? this.g[this._language.lang].addNewUser
          : this.g[this._language.lang].edit + ' ' + data?.userName,
      nzWrapClassName: 'user_crud_modal_page',
    });
    this.userModal.componentInstance.companies = this.companyList;

    this.userModal.afterClose.subscribe((data) => {
      if (!data) {
        return;
      } else {
        this.getAllUsers();
      }
    });
  }

  showRolesModal(user: IUserListModel) {
    let userRoleModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: UserRolesComponent,
      nzData: {
        user: user,
      },
      nzTitle: this.g[this._language.lang].assigningRoleToUser,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });

    userRoleModal.afterClose.subscribe((data) => {
      //..........
      this.getAllUsers();
    });
  }

  ngOnInit(): void {
    this.getCompanies();
    this.getAllUsers();
  }
  async getCompanies() {
    let resp = await this._forms.request({
      action: this._forms.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.ORG_Company',
        pageSize: 10,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
    });
    if (resp.succeed) {
      if (resp.data.list) {
        this.companyList = JSON.parse(resp.data.list);
        for (const company of this.companyList) {
          this.companies[company.ORG_Company_Id] = company.Title;
        }
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        console.error(this.g[this._language.lang][resp.message]);
      } else {
        console.error(resp.message);
      }
    }
  }
  findFilter(name) {
    let filter = this.fillSearchList?.find((element) => {
      return element === name;
    });
    return !!filter ? 'svg-custom' : 'svg-custom4';
  }
  async getAllUsers(data?) {
    if (data) {
      if (!this.phrase.value) {
        this.fillSearchList = this.fillSearchList.filter(
          (item) => item !== data,
        );
      } else {
        this.fillSearchList.push(data);
      }
    }

    let resp = await this._Auth.request({
      action: this._Auth.actions.getAllUsers,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({
        phrase: this.phrase.value,
        RoleName: '',
        CreatorId: '',
      }),
    });

    this.dataSource = resp.data;
  }

  async deleteRow(userName: string, index: number) {
    var model={
      userName:userName
    }
    let resp = await this._Auth.request({
      action: this._Auth.actions.deleteUser,
      method: ApiMethods.post,
      body:model
     // query: this._Auth.encodeQueryData({ id: id }),
    });
    if(resp.succeed){
      this.dataSource=this.dataSource.filter(t=>t.userName!=userName);
      this.nzMessageService.success(this.g[this._language.lang][resp.message]);
    }
    else{
      this.nzMessageService.error(this.g[this._language.lang][resp.errors[0]]);
    }

   // this.getAllUsers();
  }

  resetFilter() {
    this.phrase.setValue('');
  }

  async userActiveConfirm(data: IUserListModel) {
    let action = data.isActive
      ? this._Auth.actions.verifyClientByAdmin
      : this._Auth.actions.deactivateUser;
    let resp = await this._Auth.request({
      action: action,
      method: ApiMethods.post,
      query: this._Auth.encodeQueryData({ userId: data.id }),
    });
    this.getAllUsers();
  }
  async userLockConfirm(data: IUserListModel) {
    let action = this._Auth.actions.UnLockUser;
    let resp = await this._Auth.request({
      action: action,
      method: ApiMethods.put,
      body: { userName: data.userName },
    });
    this.getAllUsers();
  }
  userActiveCancel(data: IUserListModel) {
    data.isActive = !data.isActive;
  }
  userLockCancel(data: IUserListModel) {
    data.lockoutEnabled = !data.lockoutEnabled;
  }
  changePassword(data: IUserListModel) {
    this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChangePasswordComponent,
      nzData: {
        user: data,
      },
      nzTitle:
        this.g[this._language.lang].changePassword +
        data.firstname +
        data.lastname,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });
  }
}
