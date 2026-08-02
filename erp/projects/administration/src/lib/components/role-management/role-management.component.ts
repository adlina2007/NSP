import {
  Component,
  TemplateRef,
  ViewChild,
  OnInit,
  OnDestroy,
  ElementRef,
  Renderer2,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { RoleUsersComponent } from '../role-users/role-users.component';
import { RoleClaimsComponent } from '../role-claims/role-claims.component';
import { IRoleListModel, RoleListTitles } from 'shareAdminAuthDashboard';
import { RoleManagementModalComponent } from '../role-management-modal/role-management-modal.component';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';
import { OrganizationalChartModalComponent } from '../organizationalChartModal/OrganizationalChartModal.component';
import { RoleClaimsSystemComponent } from '../role-claims-System/role-claims-System.component';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTableQueryParams } from 'ng-zorro-antd/table';

@Component({
  selector: 'roleManagement',
  templateUrl: './role-management.component.html',
  styleUrls: ['./role-management.component.scss'],
  standalone: false
})
export class RoleManagementComponent implements OnInit, OnDestroy {
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  //************************ */
  @ViewChild('organizationalChartTemplate')
  organizationalChartTemplate: TemplateRef<any>;

  dataSource: IRoleListModel[] = [];
  allDataSource: IRoleListModel[] = [];
  tableTitles = RoleListTitles;
  modal: any;
  fillSearchList: any = [];
  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    phrase: this.phrase,
  });
  g = globalization;
    pageIndex: number = 1;
  constructor(
    private nzModalService: NzModalService,
    private _Auth: LoginRegisterService
    , public _language: LanguageService
    //*********** */
    , private renderer: Renderer2, private elRef: ElementRef
    , private nzMessageService: NzMessageService
  ) { }
  //********* resize ************ */
  initResize(event: MouseEvent, column: string) {
    //setTimeout(() => {
    event.preventDefault();
    this.currentCol = column;
    const th = (event.target as HTMLElement).closest('th');
    if (th) {
      let thWidth = 0;
      const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
      const index = this.getColumnIndex(this.currentCol);
      const th = thList[index] as HTMLElement;
      if (th) {
        thWidth = Number(th.style.width.substring(0, th.style.width.length - 2));
      }
      this.startWidth = thWidth;//th.getBoundingClientRect().width;
      console.log('startWidth =' + this.startWidth);
      this.startX = event.clientX;
      this.mouseMoveListener = this.renderer.listen('document', 'mousemove', (e) => this.onMouseMove(e));
      this.mouseUpListener = this.renderer.listen('document', 'mouseup', () => this.stopResize());
    }
    //}, 300);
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
    if (this.mouseMoveListener) { this.mouseMoveListener(); }
    if (this.mouseUpListener) { this.mouseUpListener(); }
  }
  private getColumnIndex(column: string): number {
    let r = -1
    this.tableTitles.forEach(element => {
      if (column === element.name) {
        r = element.i;
      }
    });
    return r;
  }
  //********************* */
  showModalOrganizational() {
    const buildTreeData = (roles: IRoleListModel[]) => {
      const roleMap = new Map();
      // ایجاد مپ برای دسترسی سریع
      roles.forEach(role => {
        roleMap.set(role.id, {
          name: `${role.roleName} (${role.userFullName ? role.userFullName : '-'})`,
          value: 0.5, // می‌توانید مقدار دیگری قرار دهید
          children: []
        });
      });
      // ساختار درختی
      const tree = [];
      roles.forEach(role => {
        const node = roleMap.get(role.id);
        if (role.parentId && roleMap.has(role.parentId)) {
          roleMap.get(role.parentId).children.push(node);
        } else {
          tree.push(node);
        }
      });
      return [{
        name: "سازمان",
        children: tree.length > 0 ? tree : [{
          name: "هیچ نقشی یافت نشد",
          value: 1
        }]
      }];
    };

    const treeData = buildTreeData(this.dataSource);

    const modal = this.nzModalService.create({
      nzTitle: this.g[this._language.lang].organizationalChart,
      nzContent: OrganizationalChartModalComponent,
      nzWidth: '100%',
      nzStyle: { top: '10px' },
      nzBodyStyle: { height: '90vh', padding: '0', overflow: 'scroll' },
      nzFooter: '  ',
      nzData: {
        treeData: treeData
      }
    });
  }
  findFilter(name) {
    let filter = this.fillSearchList?.find((element) => {
      return element === name;
    });
    return !!filter ? 'svg-custom' : 'svg-custom4';
  }
  showModal(type: 'add' | 'edit', id: string) {
    let data: IRoleListModel = null;
    if (id == '') {
      data = {
        localizedName: '',
        parentId: '',
        roleName: '',
        id: null,
      };
    } else {
      data = this.dataSource.find((u) => u.id == id);
    }
    this.modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzWidth: '60%',
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RoleManagementModalComponent,
      nzData: {
        type,
        role: data,
        allRoles: this.allDataSource,
      },
      nzTitle:
        type == 'add'
          ? this.g[this._language.lang].addNewRole
          : this.g[this._language.lang].edit + data?.roleName,
      nzWrapClassName: 'role_crud_modal_page',
    });

    this.modal.afterClose.subscribe((data) => {
      if (!data) {
        return;
      } else {
        this.getAllRoles();
      }
    });
  }
  showUsersModal(role: IRoleListModel) {
    let modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RoleUsersComponent,
      nzData: { role: role },
      nzTitle: this.g[this._language.lang].userRole,
      nzWrapClassName: 'role_users_crud_modal_page',
    });
  }
  showPermissionsModal(role: IRoleListModel) {
    let modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RoleClaimsComponent,
      nzData: { role: role },
      nzTitle: this.g[this._language.lang].roleAccessbility + ' ' + role.roleName,
      nzWrapClassName: 'role_users_crud_modal_page',
    });
  }
  showPermissionsModalSystem(role: IRoleListModel) {
    let modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RoleClaimsSystemComponent,
      nzData: { role: role },
      nzTitle: this.g[this._language.lang].systemAccessbility,
      nzWrapClassName: 'role_users_crud_modal_page',
    });

  }
  ngOnInit(): void {
    this.getAllRoles();
  }
  enrichWithFatherName(data) {
    return data.map((item) => {
      if (item.parentId) {
        const parent = data.find((p) => p.id === item.parentId);
        if (parent) {
          return { ...item, fatherName: parent.localizedName };
        }
      }
      return item;
    });
  }
  searchRoles(data) {
    if (!this.phrase.value) {
      this.fillSearchList = this.fillSearchList.filter(item => item !== data);
    }
    else {
      this.fillSearchList.push(data);
    }
    this.dataSource = this.allDataSource.filter(item =>
      item[data]?.toString().includes(this.phrase.value)
    );
  }
    tableQueryChanged(e: NzTableQueryParams) {
      console.log('query params --> ', e);
      this.pageIndex = e.pageIndex;
    }
  async getAllRoles() {
    let resp = await this._Auth
      .request({
        action: this._Auth.actions.getRoleListOnly,
        method: ApiMethods.get,
        query: this._Auth.encodeQueryData({ phrase: this.phrase.value }),
      });
    this.allDataSource = this.enrichWithFatherName(resp.data)
    this.dataSource = this.allDataSource;
  }
  async deleteRow(id: string, index: number) {
    let resp = await this._Auth
      .request({
        action: this._Auth.actions.deleteRole,
        method: ApiMethods.delete,
        query: this._Auth.encodeQueryData({ id: id }),
      });
    if (resp.succeed) {
      this.getAllRoles();
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      }
      else if (resp.message.substring(0, 3) == '') {
        this.nzMessageService.success(this.g[this._language.lang].ErrorMessage);
      }
      else {
        this.nzMessageService.info(resp.message);
      }
    }
  }
  resetFilter() {
    this.phrase.setValue('');
  }
  ngOnDestroy() {

  }
}
