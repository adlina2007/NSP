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
  selector: 'AddImage',
  templateUrl: 'addImage.componet.html',
  styleUrl: 'addImage.componet.scss',
  standalone: false,
})
export class AddImageComponent implements OnInit {
  language: string = 'fa';
  readonly _modalRef?: NzModalRef;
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
  showCol4One: boolean[] = [];
  showCol4Two: boolean[] = [];
  categories: any[] = [];
  
  uploadedFiles: { [key: number]: File } = {};
  
  myForm: FormGroup = new FormGroup({
    id: new FormControl(0, []),
    colSpan: new FormControl('', [Validators.required]),
    rowSpan: new FormControl('', [Validators.required]),
    priority: new FormControl('', [Validators.required]),
    categoryId: new FormControl('', Validators.required),
    icon: new FormControl(''),
    roleName: new FormControl([], []),
    groupName: new FormControl([], []),
    caption: new FormControl(''),
    title: new FormControl('', [Validators.required]),
    exclusiveSettings: new FormArray([])
  });

  g = globalization;
  linkType = [];
  widgetGroups: any[] = [];
  dataSourceGroups: IGroupModel[] = [];
  allGroups: IGroupListModel[] = [];
  iconsName: any[];
  reportBlob: any = null;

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

  get exclusiveSettings(): FormArray {
    return this.myForm.get('exclusiveSettings') as FormArray;
  }

  onFileChange(e: any, index?: number) {
    if (e.target.files.length == 0 || e.target.files[0]?.size == 0) {
      return;
    }

    const file = e.target.files[0];
    

    if (index !== undefined) {
      this.uploadedFiles[index] = file;
      this.exclusiveSettings.at(index).patchValue({
        img: file.name
      });
      this.exclusiveSettings.at(index).get('img')?.markAsTouched();
      this.exclusiveSettings.at(index).get('img')?.markAsDirty();
    } else {
      this.reportBlob = file;
    }
  }

ngOnInit(): void {
    this.getCategories();
    this.myForm.controls['categoryId'].setValue(this.nzModalData.categoryFieldId.toString());
    this.getIcon();
    this.getDataFormName();
    
    if (this.nzModalData.data) {
      this.isEdit = true;
      this.myForm.controls['id'].setValue(this.nzModalData.data.id);
      this.myForm.controls['colSpan'].setValue(this.nzModalData.data.colSpan);
      this.myForm.controls['rowSpan'].setValue(this.nzModalData.data.rowSpan);
      this.myForm.controls['priority'].setValue(this.nzModalData.data.priority);
      this.myForm.controls['icon'].setValue(this.nzModalData.data.icon);
      this.myForm.controls['caption'].setValue(this.nzModalData.data.caption);
      this.myForm.controls['title'].setValue(this.nzModalData.data.title);
      
      // تنظیم roleName و groupName
      if (this.nzModalData.data.roleAccess) {
        this.myForm.controls['roleName'].setValue(
          this.nzModalData.data.roleAccess.split('*').filter((r: string) => r)
        );
      }
      if (this.nzModalData.data.groupAccess) {
        this.myForm.controls['groupName'].setValue(
          this.nzModalData.data.groupAccess.split('*').filter((r: string) => r)
        );
      }
      
      // پردازش imageConfig و تبدیل به exclusiveSettings
      if (this.nzModalData.data.imageConfig && this.nzModalData.data.imageConfig.length > 0) {
        // پاک کردن تنظیمات موجود
        while (this.exclusiveSettings.length) {
          this.exclusiveSettings.removeAt(0);
        }
        
        // اضافه کردن تنظیمات از imageConfig
        this.nzModalData.data.imageConfig.forEach((config: any, index: number) => {
          // تعیین نوع لینک
          let linkType = '';
          if (config.route) {
            if (config.route.startsWith('http://') || config.route.startsWith('https://')) {
              linkType = this.g[this._language.lang].externalLink;
            } else if (config.route.includes('/forms/')) {
              linkType = this.g[this._language.lang].systemForm;
            } else {
              linkType = this.g[this._language.lang].internalLink;
            }
          }
          
          // اضافه کردن تنظیمات
          this.addExclusiveSetting({
            linkType: linkType,
            route: config.route || '',
            priorityImage: config.priorityImage || 0,
            img: config.image || null,
            id: config.id // برای ویرایش
          });
          
        });
      } else {
        this.addExclusiveSetting();
      }
    } else {
      this.initExclusiveSettings();
    }
    
    this.getAllRoles();
    this.getAllGroups();
    this.applySettings();
    this.directionChanged(this.language);
  }

  initExclusiveSettings() {

  while (this.exclusiveSettings.length) {
    this.exclusiveSettings.removeAt(0);
  }

  if (this.isEdit && this.nzModalData.data?.imageConfig) {
    this.nzModalData.data.imageConfig.forEach((config: any) => {
      let linkType = '';
      if (config.route) {
        if (config.route.startsWith('http://') || config.route.startsWith('https://')) {
          linkType = this.g[this._language.lang].externalLink;
        } else if (config.route.includes('/forms/')) {
          linkType = this.g[this._language.lang].systemForm;
        } else {
          linkType = this.g[this._language.lang].internalLink;
        }
      }
      
      this.addExclusiveSetting({
        id: config.id,
        linkType: linkType,
        route: config.route || '',
        priorityImage: config.priorityImage || 0,
        img: config.image || null
      });
    });
  } else {
    this.addExclusiveSetting();
  }
}

createExclusiveSetting(data?: any): FormGroup {
  return new FormGroup({
    id: new FormControl(data?.id || 0, []),
    linkType: new FormControl(data?.linkType || '', []),
    route: new FormControl(data?.route || '', []),
    priorityImage: new FormControl(data?.priorityImage || 0),
    img: new FormControl(data?.img || null, [Validators.required])
  });
}

addExclusiveSetting(data?: any) {
  const index = this.exclusiveSettings.length;

  const setting = new FormGroup({
    id: new FormControl(data?.id || 0, []), 
    linkType: new FormControl(data?.linkType || '', []),
    route: new FormControl(data?.route || '', []),
    priorityImage: new FormControl(data?.priorityImage || 0),
    img: new FormControl(data?.img || null, [Validators.required])
  });
  
  this.exclusiveSettings.push(setting);
  this.showCol4One[index] = true;
  this.showCol4Two[index] = false;

  if (data?.linkType === this.g[this._language.lang].systemForm) {
    this.showCol4One[index] = false;
    this.showCol4Two[index] = true;
  }
}

  removeExclusiveSetting(index: number) {
     ;
    if (this.exclusiveSettings.length > 1) {
    const setting = this.exclusiveSettings.at(index);
    const settingId = setting.get('id')?.value;
    
    // اگر در حالت ویرایش هستیم و آیتم دارای id است
    if (this.isEdit && settingId && settingId > 0) {
      // حذف از دیتابیس
      this.deleteSingleImageConfig(settingId,index);
    } else {
      // حذف از FormArray (آیتم جدید بدون id)
      this.exclusiveSettings.removeAt(index);
      this.showCol4One.splice(index, 1);
      this.showCol4Two.splice(index, 1);
      delete this.uploadedFiles[index];
      
      this.nzMessageService.success(
        this.g[this._language.lang].successfullyDeleted || 'Setting removed successfully'
      );
    }
  } else {
    this.nzMessageService.warning(
      this.g[this._language.lang].atLeastOneSettingRequired || 
      'At least one setting is required'
    );
  }
  }

  toggleCol4Visibility(event: any, index: number) {
    if (
      (this._language.lang == 'fa' && event == 'فرم سامانه') ||
      (this._language.lang == 'en' && event == 'systemForm')
    ) {
      this.showCol4One[index] = false;
      this.showCol4Two[index] = true;
    } else {
      this.showCol4One[index] = true;
      this.showCol4Two[index] = false;
    }
    this.exclusiveSettings.at(index).get('route')?.setValue(null);
  }

  validateExclusiveSettings(): boolean {
    let allValid = true;
    for (let i = 0; i < this.exclusiveSettings.length; i++) {
      const setting = this.exclusiveSettings.at(i);
      const imgControl = setting.get('img');
      
      if (imgControl?.invalid) {
        imgControl.markAsTouched();
        imgControl.markAsDirty();
        allValid = false;
      }
    }
    return allValid;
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
      control.markAsTouched();
      control.markAsDirty();
      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }

async save(isEdit?: boolean) {
  // اعتبارسنجی‌ها
  if (!this.myForm.valid) {
    this.markFormGroupTouched(this.myForm);
    this.nzMessageService.error(this.g[this._language.lang].completeRequiredValues);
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

  if (!this.validateExclusiveSettings()) {
    this.nzMessageService.error(
      this.g[this._language.lang].completeAllExclusiveSettings || 
      'Please complete all exclusive settings'
    );
    return;
  }

  // بررسی اولویت‌ها
  for (let i = 0; i < this.exclusiveSettings.length; i++) {
    const setting = this.exclusiveSettings.at(i);
    const priority = setting.get('priorityImage')?.value;
    if (priority && (priority > 32766 || priority < -32766)) {
      this.nzMessageService.error(`اولویت عکس در تنظیمات اختصاصی ${i + 1} نامعتبر است`);
      return;
    }
  }

  if (this.myForm.value.priority > 32766 || this.myForm.value.priority < -32766) {
    this.nzMessageService.error(this.g[this._language.lang].PleaseEnterAppropriatePriority);
    return;
  }

  // ساخت داده‌های تنظیمات اختصاصی
  const exclusiveSettingsData = this.exclusiveSettings.value.map((setting: any, index: number) => {
    let route = setting.route || '';
    
    if (setting.linkType == this.g[this._language.lang].externalLink && 
        route.substring(0, 4) != 'http' && route.length > 0) {
      route = 'http://' + route;
    }
    
    if ((setting.linkType == this.g[this._language.lang].internalLink || setting.linkType == '') && 
        route.split('/').length <= 2 && route.length > 0) {
      route = route + '/' + (this.myForm.value.title || '');
    }

    const hasNewFile = this.uploadedFiles[index] !== undefined;
    
    return {
      id: setting.id || 0,
      linkType: setting.linkType,
      route: route,
      priorityImage: setting.priorityImage,
      image: hasNewFile ? this.uploadedFiles[index].name : setting.img,
      isDeleted: false
    };
  });
  // ساخت FormData
  const formData = new FormData();
  formData.append('id', this.myForm.value.id?.toString() || '0');
  formData.append('colSpan', this.myForm.value.colSpan?.toString() || '');
  formData.append('rowSpan', this.myForm.value.rowSpan?.toString() || '');
  formData.append('priority', this.myForm.value.priority?.toString() || '');
  formData.append('categoryId', this.myForm.value.categoryId?.toString() || '');
  formData.append('icon', this.myForm.value.icon || '');
  formData.append('caption', this.myForm.value.caption || '');
  formData.append('title', this.myForm.value.title || '');
  formData.append('RoleAccess', this.myForm.value.roleName?.join('*') || '');
  formData.append('GroupAccess', this.myForm.value.groupName?.join('*') || '');
  formData.append('exclusiveSettings', JSON.stringify(exclusiveSettingsData));

  // اضافه کردن فایل‌ها
  for (const [index, file] of Object.entries(this.uploadedFiles)) {
    formData.append(`exclusiveImage_${index}`, file, file.name);
  }

  // ارسال درخواست
  const action = isEdit 
    ? this.widgetHttpService.actions.editImage 
    : this.widgetHttpService.actions.addImage;

  const resp = await this.widgetHttpService.request({
    action: action,
    method: ApiMethods.post,
    body: formData,
    contentType: 'multipart/form-data'
  });

  // پردازش پاسخ
  if (resp.succeed) {
    this._modalRef.close({ refresh: true });
    const message = resp.message?.substring(0, 3) == 'msg' 
      ? this.g[this._language.lang][resp.message] 
      : resp.message || this.g[this._language.lang].SuccessMessage;
    this.nzMessageService.success(message || 'عملیات با موفقیت انجام شد');
  } else {
    console.error('Error --> ', resp.message);
    this.nzMessageService.error(
      this.g[this._language.lang][resp.message] || 'An error occurred'
    );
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
async deleteSingleImageConfig(id: number,index) {
    try {
        const resp = await this.widgetHttpService.request({
            action: this.widgetHttpService.actions.deleteImageConfig,
            method: ApiMethods.get,
             query: this._Auth.encodeQueryData({
          id: id,
        }),
        });
        
        if (resp.succeed) {
             this.exclusiveSettings.removeAt(index);
      this.showCol4One.splice(index, 1);
      this.showCol4Two.splice(index, 1);
      delete this.uploadedFiles[index];
            this.nzMessageService.success(this.g[this._language.lang].successfullyDeleted);
        
        }
    } catch (error) {
        this.nzMessageService.error(this.g[this._language.lang].errorOccurred);
    }
}
  async getAllRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getRoleListOnly,
      method: ApiMethods.get,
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
    if (userRole) {
      userRole.checked = e.target.checked;
    }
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
    this._categories.request({
      action: this._categories.actions.GetAllWithoutIcon,
      method: ApiMethods.post
    }).then(resp => {
      this.categories = resp.data;
    });
  }

}