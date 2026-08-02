import { Component, inject, OnInit } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { WidgetHttpService } from "shareFormsArchive";
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { IconstHttpService } from '../../../../services/Icons.http.service';
import {
  IRoleListModel,
  IUserRolesModel,
  LoginRegisterService,
  IGroupModel,
  IGroupListModel,
  FormAdminService,
  CategoriesService,
} from 'shareAdminAuthDashboard';
import { iconKeys } from 'common-modules';

@Component({
  selector: 'AddForm',
  templateUrl: 'addForm.componet.html',
  styleUrl: 'addForm.componet.scss',
  standalone: false,
})
export class AddFormComponent implements OnInit {
  language: string = 'fa';
  readonly _modalRef?: NzModalRef;
  //readonly nzModalData?: { WidgetId: any, data?: any };
  readonly nzModalData?: { categoryFieldId: any; data?: any };
  isVisible = false;
  Icons: Array<any>;
  icon: string[] = [];
  dataSource: IUserRolesModel[] = [];
  selectedRole: string = '';
  widgetRoles: any[] = [];
  allRoles: IRoleListModel[] = [];
  selectedValue: any;
  listTable: any;
  isEdit: boolean = false;
  showCol4One: boolean = true;
  showCol4Two: boolean = false;
  categories: any[] = [];
  myForm: FormGroup = new FormGroup({
    id: new FormControl(0, []),
    colSpan: new FormControl('', [Validators.required]),
    rowSpan: new FormControl('', [Validators.required]),
    priority: new FormControl('', [Validators.required]),
    categoryId: new FormControl('', Validators.required),
    icon: new FormControl(''),
    roleName: new FormControl([], []),
    groupName: new FormControl([], []),
    route: new FormControl('', [Validators.required]),
    title: new FormControl('', [Validators.required]),
    caption: new FormControl(''),
    linkType: new FormControl(''),
  });
  g = globalization;
  linkType = [];
  widgetGroups: any[] = [];
  dataSourceGroups: IGroupModel[] = [];
  allGroups: IGroupListModel[] = [];
  iconsName: any[];
  constructor(
    private widgetHttpService: WidgetHttpService,
    private nzMessageService: NzMessageService,
    private iconstHttpService: IconstHttpService,
    private _categories: CategoriesService,
    private _FormAdminService: FormAdminService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService,
  ) {
    try {
      this.nzModalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);
    } catch (error) { }
    //  
    for (const key in iconKeys) {
      if (!Object.hasOwn(iconKeys, key)) continue;
      this.icon.push(key);
    }

    this.selectedValue = null;

    this.linkType.push(
      this.g[this._language.lang].internalLink,
      this.g[this._language.lang].externalLink,
      this.g[this._language.lang].systemForm,
    );
  }
  async ngOnInit() {
    let _ = await this.getCategories();
    this.myForm.controls['categoryId'].setValue(this.nzModalData.categoryFieldId.toString());
    this.getIcon();
    //this.getItemAccesses();
    this.getDataFormName();
    if (this.nzModalData.data) {
      this.isEdit = true;
      this.myForm.controls['colSpan'].setValue(this.nzModalData.data.colSpan);
      this.myForm.controls['rowSpan'].setValue(this.nzModalData.data.rowSpan);
      this.myForm.controls['priority'].setValue(this.nzModalData.data.priority);
      this.myForm.controls['icon'].setValue(this.nzModalData.data.icon);
      this.myForm.controls['title'].setValue(this.nzModalData.data.title);
      this.myForm.controls['caption'].setValue(this.nzModalData.data.caption);
      if (
        this.nzModalData.data.route.substring(0, 4) == 'http' ||
        this.nzModalData.data.route.substring(0, 4) == 'https'
      ) {
        this.myForm.controls['linkType'].setValue(
          this.g[this._language.lang].externalLink,
        );
      }

      if (this.nzModalData.data.route.includes('/panel/forms/')) {
        this.showCol4One = false;
        this.showCol4Two = true;
      } else {
        this.showCol4One = true;
        this.showCol4Two = false;
      }
      this.myForm.controls['route'].setValue(this.nzModalData.data.route);
      this.myForm.controls['id'].setValue(this.nzModalData.data.id);
    }
    this.getAllRoles();
    this.getAllGroups();
    this.applySettings();
    this.directionChanged(this.language);
  }
  async getAllGroups() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getAllGroups,
      method: ApiMethods.get,
    });
    this.allGroups = resp.data;
    this.getWidgetGroups();
  }
  async getWidgetGroups() {
    if (this.isEdit) {
      let resp = await this.widgetHttpService.request({
        action: this.widgetHttpService.actions.getWidgetGroup,
        method: ApiMethods.get,
        query: this._Auth.encodeQueryData({
          WidgetId: this.nzModalData.data.id,
        }),
      });
      if (resp.succeed) {
        this.widgetGroups = resp.data;
        for (const Group of this.allGroups) {
          this.dataSourceGroups.push({
            id: Group.id,
            name: this.allGroups.find((r) => r.id == Group.id)?.name,
            checked:
              this.widgetGroups.findIndex((x) => x.roleId == Group.id) > -1,
          });
        }
      } else {
        for (const Group of this.allGroups) {
          this.dataSourceGroups.push({
            id: Group.id,
            name: this.allGroups.find((r) => r.id == Group.id)?.name,
            checked: false,
          });
        }
      }
      this.myForm.controls['groupName'].setValue(
        this.widgetGroups.map((r) => r.groupId),
      );
    } else {
      for (const role of this.allGroups) {
        this.dataSourceGroups.push({
          id: role.id,
          name: this.allGroups.find((r) => r.id == role.id)?.name,
          checked: false,
        });
      }
    }
  }
  groupClick(role: IUserRolesModel, e: any) {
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
  applySettings() {
    let appSettings = window.localStorage.getItem('settings');
    if (appSettings) {
      let appSettingsObject = JSON.parse(appSettings);

      if (appSettingsObject.defaultLang) {
        this.language = appSettingsObject.defaultLang;
      }
    }

    this.language = window.localStorage.getItem('language');
  }
  directionChanged(lang: string) {
    let dirRtl: boolean = true;
    if (!(lang == 'fa' || lang == 'ar')) {
      dirRtl = false;
    } else {
      dirRtl = true;
    }
    let e2 = document.getElementsByTagName('nz-select');
    //let nzcollapse = document.getElementsByTagName("nz-collapse");

    if (!dirRtl) {
      for (let i = 0; i < e2.length; i++) {
        e2[i].classList.remove('ant-select-rtl');
        e2[i].classList.add('ant-select-ltr');
      }
    } else {
      for (let i = 0; i < e2.length; i++) {
        e2[i].classList.remove('ant-select-ltr');
        e2[i].classList.add('ant-select-rtl');
      }
    }
  }
  private markFormGroupTouched(formGroup: FormGroup | FormArray) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched(); // Mark control as touched
      control.markAsDirty();
      // Recursively mark nested FormGroups/FormArrays as touched
      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }
  async save(isEdit?: boolean) {

    if (!this.myForm.valid) {
      this.markFormGroupTouched(this.myForm);
      this.nzMessageService.error(
        this.g[this._language.lang].completeRequiredValues,
      );
      return;
    }
    if (this.myForm.value.colSpan > 12) {
      this.nzMessageService.error(this.g[this._language.lang].msg62);
      return;
    }
    if (this.myForm.value.rowSpan > 12) {
      this.nzMessageService.error(this.g[this._language.lang].msg61);
      return;
    }
    // if (this.myForm.value.roleName.length < 1) {
    //   this.nzMessageService.error(
    //     this.g[this._language.lang].PleaseSelectAtLeastOneRole,
    //   );
    // }
    if (
      this.myForm.value.linkType == this.g[this._language.lang].externalLink && this.myForm.value.route.substring(0, 4) != 'http'
    ) {
      this.myForm.controls['route'].setValue(
        'http://' + this.myForm.value.route
      );
    }
    if (
      this.myForm.value.priority > 32766 ||
      this.myForm.value.priority < -32766
    ) {
      this.nzMessageService.error(
        this.g[this._language.lang].PleaseEnterAppropriatePriority,
      );
    } else {
      //set route
      let route = this.myForm.value.route;
      let routSplit = route.split('/');
      if ((this.myForm.value.linkType == this.g[this._language.lang].internalLink || this.myForm.value.linkType == '') && (routSplit.length <= 2)) {
        route = route + '/' + this.myForm.value.title;
      }

      let resp = await this.widgetHttpService.request({
        action: isEdit
          ? this.widgetHttpService.actions.editForm
          : this.widgetHttpService.actions.addForm,
        method: ApiMethods.post,

        //body: model
        body: {
          id: this.myForm.value.id,
          colSpan: this.myForm.value.colSpan,
          rowSpan: this.myForm.value.rowSpan,
          priority: this.myForm.value.priority,
          categoryId: this.myForm.value.categoryId,
          icon: this.myForm.value.icon,
          route: route,
          title: this.myForm.value.title,
          caption: this.myForm.value.caption,
          RoleAccess: this.myForm.value.roleName.join('*'),
          GroupAccess: this.myForm.value.groupName.join('*'),
        },
      });
      if (resp.succeed) {
        this._modalRef.close({ refresh: true });
        if (resp.message.substring(0, 3) == 'msg') {
          this.nzMessageService.success(
            this.g[this._language.lang][resp.message],
          );
        } else if (resp.message.substring(0, 3) == '') {
          this.nzMessageService.success(
            this.g[this._language.lang].SuccessMessage,
          );
        } else {
          this.nzMessageService.success(resp.message);
        }
      } else {
        console.error(
          'get all error --> ',
          this.g[this._language.lang][resp.message],
        );
      }
    }
  }
  async getIcon() {
    let resp = await this.iconstHttpService.request({
      action: this.iconstHttpService.actions.get,
      method: ApiMethods.get,
    });
    if (resp.succeed) {
      this.Icons = resp.data;
    } else {
      console.error('get all error --> ', resp.message);
    }
  }
  async getAllRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getRoleListOnly,
      method: ApiMethods.get,
      //query: this._Auth.encodeQueryData({ phrase: '' })
    });
    this.allRoles = resp.data;
    this.getWidgetRoles();
  }
  async getWidgetRoles() {
    if (this.isEdit) {
      let resp = await this.widgetHttpService.request({
        action: this.widgetHttpService.actions.getWidgetRole,
        method: ApiMethods.get,
        query: this._Auth.encodeQueryData({
          WidgetId: this.nzModalData.data.id,
        }),
      });
      if (resp.succeed) {
        this.widgetRoles = resp.data;
        //
        for (const role of this.allRoles) {
          this.dataSource.push({
            id: role.id,
            roleName: this.allRoles.find((r) => r.id == role.id)?.roleName,
            checked:
              this.widgetRoles.findIndex((x) => x.roleId == role.id) > -1,
          });
        }
      } else {
        for (const role of this.allRoles) {
          this.dataSource.push({
            id: role.id,
            roleName: this.allRoles.find((r) => r.id == role.id)?.roleName,
            checked: false,
          });
        }
      }

      this.myForm.controls['roleName'].setValue(
        this.widgetRoles.map((r) => r.roleId),
      );
    } else {
      for (const role of this.allRoles) {
        this.dataSource.push({
          id: role.id,
          roleName: this.allRoles.find((r) => r.id == role.id)?.roleName,
          checked: false,
        });
      }
    }
  }
  toggleCol4Visibility(event: any) {
    if (
      (this._language.lang == 'fa' && event == 'فرم سامانه') ||
      (this._language.lang == 'en' && event == 'systemForm')
    ) {
      this.showCol4One = false;
      this.showCol4Two = true;
    } else {
      this.showCol4One = true;
      this.showCol4Two = false;
    }
    this.myForm.controls['route'].setValue(null);
  }
  async getDataFormName() {
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getUdtTable,
      method: ApiMethods.get,
      query: this._FormAdminService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.listTable = resp.data;
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  selectRoleChange(role: IUserRolesModel, e: any) {
    let userRole = this.dataSource.find((r) => r.id == role.id);
    userRole.checked = e.target.checked;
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
    this.selectedRole = role.id;
  }
  getCategories() {
    return this._categories.request({
      action: this._categories.actions.GetAllWithoutIcon,
      method: ApiMethods.post
    }).then(resp => {
      this.categories = resp.data;
    });
  }
}
