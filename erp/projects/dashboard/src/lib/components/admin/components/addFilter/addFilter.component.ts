import { Component, inject, Input, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from "ng-zorro-antd/modal";
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { ResourcesService } from '../../../../services/resources.service';
import { NzMessageService } from "ng-zorro-antd/message";
import { IRoleListModel, IUserRolesModel, IGroupModel, IGroupListModel, LoginRegisterService, CategoriesService } from 'shareAdminAuthDashboard';
import { WidgetHttpService } from "shareFormsArchive";

@Component({
    selector: 'AddFilter',
    templateUrl: 'addFilter.component.html',
    standalone: false
})

export class AddFilterComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any, widgetData?: any };
    isVisible = false;
    isVisibleSecendValue = false;
    field: Array<any> = [];
    resourceData: Array<any>;
    isEdit: boolean = false;
    g = globalization;
    dataSource: IUserRolesModel[] = [];
    selectedRole: string = '';
    widgetRoles: any[] = [];
    allRoles: IRoleListModel[] = [];
    isDate: boolean = false;
    @Input() WidgetType: any;
    @Input() ConfigIdFilter: any;
    @Input() Data: any;
    description: string = '';
    widgetGroups: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    allGroups: IGroupListModel[] = [];
    
    // Today checkbox properties
    isTodayChecked: boolean = false;
    isTodayCheckedTo: boolean = false;
    originalDefultValue: any = null;
    originalDefultValueTo: any = null;
    categories: any[] = [];
    
    myForm: FormGroup = new FormGroup({
        colSpan: new FormControl('4', [Validators.required]),
        rowSpan: new FormControl('4', [Validators.required]),
        priority: new FormControl('1', [Validators.required]),
        title: new FormControl('', [Validators.required]),
        categoryId: new FormControl('', Validators.required),
        resourceId: new FormControl(''),
        dependentField: new FormControl(''),
        dependentDisplay: new FormControl(''),
        id: new FormControl(0),
        filterId: new FormControl(0),
        ConfigId: new FormControl(0),
        type: new FormControl("", Validators.required),
        name: new FormControl("", Validators.required),
        roleName: new FormControl([], []),
        groupName: new FormControl([], []),
        defultValue: new FormControl(''),
        defultValueTo: new FormControl(''),
        configIdFilter: new FormControl(0),
        widgetType: new FormControl(''),
        description: new FormControl(''),
        forceDefault: new FormControl(false),
    });
    
    constructor(private _modal: NzModalService, private resourcesService: ResourcesService
        , private nzMessageService: NzMessageService, private widgetHttpService: WidgetHttpService
        , private _Auth: LoginRegisterService
        , private _categories: CategoriesService
        , public _language: LanguageService) {

        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) {
            // is not a modal!            
        }
    }
    
    ngOnInit(): void {
        if (this.WidgetType) {
            this.myForm.controls["widgetType"].setValue(this.WidgetType);
            this.myForm.controls["configIdFilter"].setValue(this.ConfigIdFilter);
        }
        if (this.nzModalData?.widgetData && this.nzModalData.widgetData.filterConfig.length > 0) {
            this.visibleResourse(this.nzModalData.widgetData.filterConfig[0].type);
            if (this.nzModalData.widgetData.filterConfig[0].resourceId) {
                this.getResourceField(this.nzModalData.widgetData.filterConfig[0].resourceId);
            }
            this.myForm.controls["colSpan"].setValue(this.nzModalData.widgetData.colSpan);
            this.myForm.controls["rowSpan"].setValue(this.nzModalData.widgetData.rowSpan);
            this.myForm.controls["title"].setValue(this.nzModalData.widgetData.title);
            this.myForm.controls["priority"].setValue(this.nzModalData.widgetData.priority);
            this.myForm.controls["resourceId"].setValue(this.nzModalData.widgetData.filterConfig[0].resourceId);
            this.myForm.controls["id"].setValue(this.nzModalData.widgetData.id);
            this.myForm.controls["type"].setValue(this.nzModalData.widgetData.filterConfig[0].type);
            this.myForm.controls["dependentField"].setValue(this.nzModalData.widgetData.filterConfig[0].dependentField);
            this.myForm.controls["dependentDisplay"].setValue(this.nzModalData.widgetData.filterConfig[0].dependentDisplay);
            this.myForm.controls["name"].setValue(this.nzModalData.widgetData.filterConfig[0].name);
            this.myForm.controls["filterId"].setValue(this.nzModalData.widgetData.filterConfig[0].id);
            this.myForm.controls["defultValue"].setValue(this.nzModalData.widgetData.filterConfig[0].defultValue);
            this.myForm.controls["defultValueTo"].setValue(this.nzModalData.widgetData.filterConfig[0].defultValueTo);
            this.myForm.controls["description"].setValue(this.nzModalData.widgetData.description);
            this.myForm.controls["forceDefault"].setValue(this.nzModalData.widgetData.filterConfig[0].forceDefault);
            this.isEdit = true;
            this.myForm.controls["categoryId"].setValue(this.nzModalData.widgetData.categoryId.toString());
        } else {
            this.myForm.controls["categoryId"].setValue(this.nzModalData?.categoryFieldId.toString());
        }

        if (this.Data && this.Data.empty != true) {
            this.visibleResourse(this.Data.filterConfig[0].type);
            if (this.Data.filterConfig[0].resourceId) {
                this.getResourceField(this.Data.filterConfig[0].resourceId);
            }
            this.myForm.controls["colSpan"].setValue(this.Data.colSpan);
            this.myForm.controls["rowSpan"].setValue(this.Data.rowSpan);
            this.myForm.controls["title"].setValue(this.Data.title);
            this.myForm.controls["priority"].setValue(this.Data.priority);
            this.myForm.controls["resourceId"].setValue(this.Data.filterConfig[0].resourceId);
            this.myForm.controls["id"].setValue(this.Data.id);
            this.myForm.controls["type"].setValue(this.Data.filterConfig[0].type);
            this.myForm.controls["dependentField"].setValue(this.Data.filterConfig[0].dependentField);
            this.myForm.controls["dependentDisplay"].setValue(this.Data.filterConfig[0].dependentDisplay);
            this.myForm.controls["name"].setValue(this.Data.filterConfig[0].name);
            this.myForm.controls["filterId"].setValue(this.Data.filterConfig[0].id);
            this.myForm.controls["defultValue"].setValue(this.Data.filterConfig[0].defultValue);
            this.myForm.controls["defultValueTo"].setValue(this.Data.filterConfig[0].defultValueTo);
            this.isEdit = true;
            this.myForm.controls["categoryId"].setValue(this.Data.categoryId.toString());
        }
        
        // Initialize today checkboxes after setting values
        this.initializeTodayCheckboxes();
        this.getCategories();
        this.getResource();
        this.getAllRoles();
        this.getAllGroups();
    }
    
    initializeTodayCheckboxes() {
        // Check if defultValue contains @today
        const defultValue = this.myForm.get('defultValue')?.value;
        if (defultValue === '@today') {
            this.isTodayChecked = true;
            this.myForm.get('defultValue')?.setValue('');
            this.originalDefultValue = '';
        } else {
            this.originalDefultValue = defultValue;
        }

        // Check if defultValueTo contains @today
        const defultValueTo = this.myForm.get('defultValueTo')?.value;
        if (defultValueTo === '@today') {
            this.isTodayCheckedTo = true;
            this.myForm.get('defultValueTo')?.setValue('');
            this.originalDefultValueTo = '';
        } else {
            this.originalDefultValueTo = defultValueTo;
        }
    }

    onTodayCheckboxChange(checked: boolean) {
        if (checked) {
            // Save current value before disabling
            this.originalDefultValue = this.myForm.get('defultValue')?.value;
            // Clear the date picker value
            this.myForm.get('defultValue')?.setValue('');
        } else {
            // Restore previous value if exists
            if (this.originalDefultValue) {
                this.myForm.get('defultValue')?.setValue(this.originalDefultValue);
            }
        }
    }

    onTodayCheckboxToChange(checked: boolean) {
        if (checked) {
            // Save current value before disabling
            this.originalDefultValueTo = this.myForm.get('defultValueTo')?.value;
            // Clear the date picker value
            this.myForm.get('defultValueTo')?.setValue('');
        } else {
            // Restore previous value if exists
            if (this.originalDefultValueTo) {
                this.myForm.get('defultValueTo')?.setValue(this.originalDefultValueTo);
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
    
    async getWidgetGroups() {
        if (this.isEdit) {
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetGroup,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.nzModalData?.widgetData.id })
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
            this.myForm.controls['groupName'].setValue(this.widgetGroups.map(r => r.groupId));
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
    
    groupClick(role: IUserRolesModel, e: any) {
        e.preventDefault();
        e.stopPropagation();

        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');

        this.selectedRole = role.id;
    }
    
    selectRoleChange(role: IUserRolesModel, e: any) {
        let userRole = this.dataSource.find(r => r.id == role.id);
        if (userRole) {
            userRole.checked = e.target.checked;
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
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetRole,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.nzModalData?.widgetData.id })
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
            this.myForm.controls['roleName'].setValue(this.widgetRoles.map(r => r.roleId));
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
    
    roleClick(role: IUserRolesModel, e: any) {
        e.preventDefault();
        e.stopPropagation();
        
        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');
        this.selectedRole = role.id;
    }
    
    async getResource() {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.readResources,
            method: ApiMethods.get
        });
        this.resourceData = resp.data;
    }
    
    async getResourceField(e) {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.getFields,
            method: ApiMethods.post,
            body: { resourceId: e }
        });
        this.field = resp.data;
    }
    
    visibleResourse(e) {
        if (e == "Date") {
            this.isDate = true;
            // Reset checkbox states when type changes
            this.isTodayChecked = false;
            this.isTodayCheckedTo = false;
            this.originalDefultValue = null;
            this.originalDefultValueTo = null;
        }
        else {
            this.isDate = false;
            this.isTodayChecked = false;
            this.isTodayCheckedTo = false;
        }
        
        if (e == "comboBox" || e == "text" || e == "comboBoxSingle") {
            this.isVisibleSecendValue = false;
        }
        else {
            this.isVisibleSecendValue = true;
        }
        
        if (e == "comboBox" || e == "comboBoxSingle") {
            this.isVisible = true;
        }
        else {
            this.isVisible = false;
            this.myForm.controls["dependentField"].setValue(null);
            this.myForm.controls["dependentDisplay"].setValue(null);
            this.myForm.controls["resourceId"].setValue(null);
        }
    }
    
    private markFormGroupTouched(formGroup: FormGroup | FormArray) {
        Object.values(formGroup.controls).forEach(control => {
            control.markAsTouched();
            control.markAsDirty();
            if (control instanceof FormGroup || control instanceof FormArray) {
                this.markFormGroupTouched(control);
            }
        });
    }
    
    async saveOrEdit(isEdit?: boolean) {
        if (this.WidgetType && !this.ConfigIdFilter) {
            this.nzMessageService.error(this.g[this._language.lang].msg63);
            return;
        }
        
        if (!this.myForm.valid) {
            this.markFormGroupTouched(this.myForm);
            this.nzMessageService.error(this.g[this._language.lang].pleaseFillRequiredValues);
            return;
        }
        
        var model = this.myForm.value;
        
        if (this.myForm.value.colSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg62);
            return;
        }
        
        if (this.myForm.value.rowSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg61);
            return;
        }
        
        // Process defultValue - replace with @today if checkbox is checked
        let processedDefultValue = model.defultValue;
        if (this.isTodayChecked && this.isDate) {
            processedDefultValue = '@today';
        }

        // Process defultValueTo - replace with @today if checkbox is checked
        let processedDefultValueTo = model.defultValueTo;
        if (this.isTodayCheckedTo && this.isDate && this.isVisibleSecendValue) {
            processedDefultValueTo = '@today';
        }
        
        let resp = await this.widgetHttpService.request({
            action: isEdit ? this.widgetHttpService.actions.editFilter : this.widgetHttpService.actions.addFilter,
            method: ApiMethods.post,
            body: {
                id: this.myForm.value.id,
                colSpan: this.myForm.value.colSpan,
                rowSpan: this.myForm.value.rowSpan,
                priority: this.myForm.value.priority,
                title: this.myForm.value.title,
                categoryId: this.myForm.value.categoryId,
                resourceId: this.myForm.value.resourceId,
                dependentField: this.myForm.value.dependentField,
                dependentDisplay: this.myForm.value.dependentDisplay,
                filterId: this.myForm.value.filterId,
                ConfigId: this.myForm.value.ConfigId,
                type: this.myForm.value.type,
                name: this.myForm.value.name,
                defultValue: processedDefultValue,
                defultValueTo: processedDefultValueTo,
                configIdFilter: this.myForm.value.configIdFilter,
                WidgetType: this.myForm.value.widgetType,
                RoleAccess: this.myForm.value.roleName.join('*'),
                GroupAccess: this.myForm.value.groupName.join('*'),
                description: this.myForm.value.description,
                forceDefault:this.myForm.value.forceDefault
            }
        });
        
        if (resp.succeed) {
            if (!this.WidgetType) {
                this._modalRef?.close({ refresh: true });
            }
            if (resp.message?.substring(0, 3) == 'msg') {
                this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            } else if (resp.message?.substring(0, 3) == '') {
                this.nzMessageService.success(this.g[this._language.lang].SuccessMessage);
            }
            else { 
                this.nzMessageService.success(this.g[this._language.lang].msg1); 
            }
        }
        else {
            if (resp.message?.substring(0, 3) == 'msg') {
                console.error('get all error --> ', this.g[this._language.lang][resp.message]);
                this.nzMessageService.error(this.g[this._language.lang][resp.message]);
            }
            else if (resp.message?.substring(0, 3) == '') {
                console.error(this.g[this._language.lang].ErrorMessage);
                this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
            }
            else { 
                console.error(resp.message);
                this.nzMessageService.error(resp.message);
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