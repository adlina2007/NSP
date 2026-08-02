
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { WidgetHttpService } from "shareFormsArchive";
import { CategoriesService, IGroupModel, IUserRolesModel, LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, globalization, IGroupListModel, IRoleListModel, LanguageService } from 'common-services';

@Component({
    selector: 'add-report.component',
    templateUrl: 'add-report.component.html',
    styleUrl: 'add-report.component.scss',
    standalone: false
})
export class AddReportComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any, widgetData?: any, widgetFilter?: any, isMap?: boolean };
    //...............................................................................................................................
    isEdit: boolean = false;
    g = globalization;
    tabs: Array<any> = [];
    loading: boolean = false;
    filterList: Array<any> = [];
    privateFilter: any = [];
    filter: any;
    //...............................................................................................................................
    allGroups: IGroupListModel[] = [];
    widgetGroups: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    //...............................................................................................................................
    dataSource: IUserRolesModel[] = [];
    selectedRole: string = '';
    widgetRoles: any[] = [];
    allRoles: IRoleListModel[] = [];
    categories: any[] = [];
    //...............................................................................................................................
    reportBlob: any = null;
    //...............................................................................................................................
    id = new FormControl(0, []);
    colSpan = new FormControl(0, [Validators.required]);
    rowSpan = new FormControl(0, [Validators.required]);
    priority = new FormControl(0, [Validators.required]);
    categoryId = new FormControl(0, Validators.required);
    roleAccess = new FormControl([], []);
    groupAccess = new FormControl([], []);
    description = new FormControl('', []);
    widgetId = new FormControl(0, []);
    jsonConfig = new FormControl('', []);
    title = new FormControl('', Validators.required);
    reportFile = new FormControl(null, Validators.required);
    filterListJson = new FormControl();

    myForm: FormGroup = new FormGroup({
        id: this.id,
        colSpan: this.colSpan,
        rowSpan: this.rowSpan,
        priority: this.priority,
        categoryId: this.categoryId,
        roleAccess: this.roleAccess,
        groupAccess: this.groupAccess,
        description: this.description,
        widgetId: this.widgetId,
        jsonConfig: this.jsonConfig,
        title: this.title,
        reportFile: this.reportFile,
        filterListJson: this.filterListJson
    });
    //...............................................................................................................................
    constructor(private nzMessageService: NzMessageService
        , private widgetHttpService: WidgetHttpService
        , private _Auth: LoginRegisterService
        , private _categories: CategoriesService
        , public _language: LanguageService) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
            this.tabs.push({ name: this.g[this._language.lang].publicFilter, index: 1 }, { name: this.g[this._language.lang].privateFilter, index: 2 });
        } catch (error) {}
    }
    //...............................................................................................................................
    ngOnInit() {
        if (this.nzModalData.widgetFilter) {
             
            this.filter = this.nzModalData.widgetFilter.filter(t => (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == null)
                || (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.nzModalData.widgetData?.gridConfig[0].id));

        }
        if (this.nzModalData.widgetData) {
            this.myForm.patchValue(this.nzModalData.widgetData);
            var filterControl = JSON.parse(this.nzModalData.widgetData.reportConfig[0]?.filterListJson || '[]');
            this.filterList = filterControl ? filterControl : [];
            this.isEdit = true;
            this.reportFile.clearValidators();
        }
        else {
            this.colSpan.setValue(12);
            this.rowSpan.setValue(6);
        }
        this.categoryId.setValue(this.nzModalData.categoryFieldId.toString());

        this.getCategories();
        this.getAllRoles();
        this.getAllGroups();
    }
    //...............................................................................................................................
    async getWidgetGroups() {
        if (this.isEdit) {
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetGroup,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.nzModalData.widgetData.id })
                });
            if (resp.succeed) {
                this.widgetGroups = resp.data;
                for (const Group of this.allGroups) {
                    this.dataSourceGroups.push({
                        id: Group.id,
                        name: this.allGroups.find(r => r.id == Group.id)?.name,
                        checked: this.widgetGroups.findIndex(x => x.roleId == Group.id) > -1
                    });
                }
            } else {

                for (const Group of this.allGroups) {
                    this.dataSourceGroups.push({
                        id: Group.id,
                        name: this.allGroups.find(r => r.id == Group.id)?.name,
                        checked: false
                    });
                }
            }
            this.groupAccess.setValue(this.widgetGroups.map(r => r.groupId));
        }
        else {
            for (const role of this.allGroups) {
                this.dataSourceGroups.push({
                    id: role.id,
                    name: this.allGroups.find(r => r.id == role.id)?.name,
                    checked: false
                });
            }
        }
    }
    async getAllGroups() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllGroups,
            method: ApiMethods.get,
        });
        this.allGroups = resp.data;
        this.getWidgetGroups();
    }
    //...............................................................................................................................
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
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetRole,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.nzModalData.widgetData.id })
                });
            if (resp.succeed) {
                this.widgetRoles = resp.data;
                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: this.widgetRoles.findIndex(x => x.roleId == role.id) > -1
                    });
                }
            } else {
                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: false
                    });
                }
            }
            this.roleAccess.setValue(this.widgetRoles.map(r => r.roleId));
        }
        else {
            for (const role of this.allRoles) {
                this.dataSource.push({
                    id: role.id,
                    roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                    checked: false
                });
            }
        }
    }
    selectRoleChange(role: IUserRolesModel, e: any) {
        let userRole = this.dataSource.find(r => r.id == role.id);
        userRole.checked = e.target.checked;
    }
    roleClick(role: IUserRolesModel, e: any) {
        e.preventDefault();
        e.stopPropagation();
        //  
        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');

        this.selectedRole = role.id;
    }
    //...............................................................................................................................
    onFileChange(e: any) {
        if (e.target.files.length == 0 || e.target.files[0]?.size == 0) {
            return;
        }

        if (!(/\w*\.mrt/.test(this.reportFile.value))) {
            this.nzMessageService.error(this.g[this._language.lang].InvalidExtension);
            this.reportFile.setValue(null);
            return;
        }

        this.reportBlob = e.target.files[0];
    }
    addFilter() {
        this.filterList.push({
            field: null,
            name: null,
            shamsi: false
        });
    }
    removeIndexFilter(e) {
        this.filterList.splice(e, 1);
    }
    filterNameChange(e) {
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].name = txt[0]
        }
        else {
            this.filterList.push({
                field: null,
                name: txt[0],
                shamsi: false
            })
        }

    }
    filterFiledChange(e) {
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].field = txt[0];
        }
        else {
            this.filterList.push({
                field: txt[0],
                name: null,
                shamsi: false
            });
        }
    }
    filterCultureChange(e) {
        var txt = e.split('θ');
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].shamsi = txt[0];
        }
        else {
            this.filterList.push({
                field: txt[0],
                name: null,
                shamsi: false
            });
        }
    }
    addFilterPrivate() {
        this.privateFilter.push({
            empty: true,
        });
    }
    //...............................................................................................................................
    private markFormGroupTouched() {
        Object.values(this.myForm.controls).forEach(control => {
            control.markAsTouched(); // Mark control as touched
            control.markAsDirty();
        });
    }
    async saveOrEdit(isEdit?: boolean) {
          this.myForm.controls['filterListJson'].setValue(JSON.stringify(this.filterList));
   
        if (this.myForm.value.colSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg62);
            return;
        }
        if (this.myForm.value.rowSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg61);
            return;
        }
        if (!this.myForm.valid) {
            this.markFormGroupTouched();
            this.nzMessageService.error(this.g[this._language.lang].pleaseFillRequiredValues);
            return;
        }
        // if (this.roleAccess.value.length < 1) {
        //     this.nzMessageService.error(this.g[this._language.lang].PleaseSelectAtLeastOneRole);
        //     return;
        // }

        let preparedValue = this.myForm.getRawValue();

        let dataToSave = new FormData();
        dataToSave.append('reportFile', this.reportBlob);

        for (const key in preparedValue) {
            if (!Object.hasOwn(preparedValue, key)) continue;
            if (key == 'reportFile') {
                continue;
            }
            const value = preparedValue[key];
            dataToSave.append(key, value);
        }

        this.loading = true;
        let resp = await this.widgetHttpService.request({
            action: isEdit ? this.widgetHttpService.actions.editReport : this.widgetHttpService.actions.addReport,
            method:  ApiMethods.post,
            body: dataToSave,
            contentType: 'multipart/form-data'
        });
        this.loading = false;

        if (resp.succeed) {
            this._modalRef.close({ refresh: true });
            if (resp.message.substring(0, 3) == 'msg') {
                this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            } else if (resp.message.substring(0, 3) == '') {
                this.nzMessageService.success(this.g[this._language.lang].SuccessMessage);
            }
            else {
                this.nzMessageService.success(resp.message);
            }
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                console.error('get all error --> ', this.g[this._language.lang][resp.message]);
            } else if (resp.message.substring(0, 3) == '') {
                this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
            }
            else {
                console.error('get all error --> ', resp.message);
            }
        }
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