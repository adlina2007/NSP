import { Component, ElementRef, Renderer2 } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { GroupRolesComponent } from '../group-roles/group-roloes.component';
import { IGroupListModel, GroupListTitles } from '../../models/system-admin-group-management.model';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';
import { GroupManagementModalComponent } from '../group-management-modal/group-management-modal.component';
import { IUserListModel } from 'shareAdminAuthDashboard';
import { GroupUsersComponent } from '../group-users/group-Users.component';
import { GroupClaimsComponent } from '../group-claims/group-claims.component';
import { NzMessageService } from 'ng-zorro-antd/message';
import { GroupClaimsSystemComponent } from '../group-claims-system/group-claims-system.component';

@Component({
  selector: 'groupManagement',
  templateUrl: './group-management.component.html',
  styleUrls: ['./group-management.component.scss'],
  standalone: false
})
export class GroupManagementComponent {
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  //************************ */
  dataSource: IGroupListModel[] = [];
  dataSource2: IUserListModel[] = [];
  tableTitles = GroupListTitles;
  modal: import('ng-zorro-antd/modal').NzModalRef<GroupManagementModalComponent, any>;
  fillSearchList: any = [];

  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    phrase: this.phrase
  });
  g = globalization;
  constructor(
    private nzModalService: NzModalService,
    private _Auth: LoginRegisterService
    , public _language: LanguageService
    //*********** */
    , private renderer: Renderer2
    , private elRef: ElementRef
    , private nzMessageService: NzMessageService
  ) { }
  //********************* */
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
      this.startWidth = thWidth;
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
  showPermissionsModal(group: IGroupListModel) {
    this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: GroupClaimsComponent,
      nzData: { group: group },
      nzTitle: this.g[this._language.lang].roleAccessbility + ' ' + group.name,
      nzWrapClassName: 'role_users_crud_modal_page',
    });
  }
   showPermissionsModalSystem(group: IGroupListModel) {
      let modal = this.nzModalService.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: GroupClaimsSystemComponent,
        nzData: { group: group },
        nzTitle: this.g[this._language.lang].systemAccessbility,
        nzWrapClassName: 'role_users_crud_modal_page',
      });
  
    }
  showModal(type: 'add' | 'edit', id: string) {
    let data: IGroupListModel = null;
    if (id == '') {
      data = {
        name: '',
        id: null,
        code: '',
        unifiCode: '',
      };
    }
    else {
      data = this.dataSource.find(u => u.id == id);
    }
    this.modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: GroupManagementModalComponent,
      nzData: {
        type,
        group: data,
        allgroups: this.dataSource
      },
      nzTitle:
        type == 'add' ? this.g[this._language.lang].addNewGroup : this.g[this._language.lang].edit + data?.name,
      nzWrapClassName: 'group_crud_modal_page',
    });

    this.modal.afterClose.subscribe((data) => {
      if (!data) {
        return;
      }
      else {
        this.getAllGroups();
      }
    });
  }
findFilter(name) {
    let filter = this.fillSearchList?.find((element) => {
      return element === name;
    });
    return !!filter ? 'svg-custom' : 'svg-custom4';
  }
  showRolesModal(role: IGroupListModel) {

    let groupRoleModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: GroupRolesComponent,
      nzData: {
        group: role
      },
      nzTitle:
        this.g[this._language.lang].assigningRoleToGroup,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });

    groupRoleModal.afterClose.subscribe((data) => {
      //..........
      this.getAllGroups();
    });
  }
  showUsersModal(user: IGroupListModel) {

    let groupRoleModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: GroupUsersComponent,
      nzData: {
        group: user
      },
      nzTitle:
        this.g[this._language.lang].assigningRoleToGroup,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });

    groupRoleModal.afterClose.subscribe((data) => {
      //..........
      this.getAllGroups();
    });
  }
  ngOnInit(): void {
    this.getAllGroups();
  }

  async getAllGroups(data?) {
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
      action: this._Auth.actions.getAllGroups,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({ phrase: this.phrase.value })
    });
    this.dataSource = resp.data;
  }

  async deleteRow(id: string, index: number) {
    let resp = await this._Auth.request({
      action: this._Auth.actions.deleteGroup,
      method: ApiMethods.delete,
      query: this._Auth.encodeQueryData({ id: id })
    }); 
    if (resp.succeed) {
      this.getAllGroups();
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
}
