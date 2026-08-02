import { Component, inject, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from "ng-zorro-antd/modal";
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { ResourcesService } from "../../../../services/resources.service";
import { NzMessageService } from "ng-zorro-antd/message";
import { IRoleListModel, IUserRolesModel, IGroupModel, IGroupListModel, LoginRegisterService, CategoriesService } from 'shareAdminAuthDashboard';
import { WidgetHttpService } from "shareFormsArchive";

@Component({
    selector: 'AddGrid',
    templateUrl: 'addGrid.component.html',
    standalone: false
})
//nzModalData.widgetFilter
export class AddGridComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    tabIndex: number = 1

    readonly nzModalData?: { categoryFieldId: any, widgetData?: any, widgetFilter?: any, isMap?: boolean };
    filterList: Array<any> = [];
    filter: any;
    isVisible = false;
    dataSource: IUserRolesModel[] = [];
    selectedRole: string = '';
    widgetRoles: any[] = [];
    allRoles: IRoleListModel[] = [];
    field: Array<any> = [];
    resourceData: Array<any>;
    column: Array<any> = [];
    isEdit: boolean = false;
    fields: Array<any>;
    privateFilter: any = [];
    description: string = '';
    widgetPrompt: string = '';
    categories: any[] = [];
    myForm: FormGroup = new FormGroup({
        colSpan: new FormControl('4', [Validators.required]),
        rowSpan: new FormControl('2', [Validators.required]),
        priority: new FormControl('', [Validators.required]),
        title: new FormControl(null, [Validators.required]),
        categoryId: new FormControl('', Validators.required),
        resourceId: new FormControl('', Validators.required),
        maxRecords: new FormControl(10, Validators.required),
        filterListJson: new FormControl(),
        actionName: new FormControl(''),
        actionType: new FormControl(''),
        JsonConfig: new FormControl(),
        configLevel: new FormControl(0),
        id: new FormControl(0),
        ConfigId: new FormControl(0),
        roleName: new FormControl([], []),
        groupName: new FormControl([], []),
        description: new FormControl(''),
        widgetPrompt: new FormControl(''),
    });
    g = globalization;
    tabs: Array<any> = [];
    widgetGroups: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    allGroups: IGroupListModel[] = [];
    constructor(private _modal: NzModalService
        , private resourcesService: ResourcesService
        , private nzMessageService: NzMessageService
        , private widgetHttpService: WidgetHttpService
        , private _categories: CategoriesService
        , private _Auth: LoginRegisterService
        , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
            this.tabs.push({ name: this.g[this._language.lang].publicFilter, index: 1 }, { name: this.g[this._language.lang].privateFilter, index: 2 });
        } catch (error) {
        }
    }
    ngOnInit(): void {
        if (this.nzModalData.widgetFilter) {
            this.filter = this.nzModalData.widgetFilter.filter(t => (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == null)
                || (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.nzModalData.widgetData?.gridConfig[0].id));
            if (this.nzModalData.widgetData) {
                this.privateFilter = this.nzModalData.widgetFilter.filter(t => t.cartType == "Filter"
                    && t.filterConfig[0]?.configIdFilter == this.nzModalData.widgetData?.gridConfig[0].id);
            }
        }
        if (this.nzModalData.widgetData) {
            var filterControl = JSON.parse(this.nzModalData.widgetData.gridConfig[0].filterListJson);
            this.filterList = filterControl ? filterControl : [];
            this.myForm.controls["colSpan"].setValue(this.nzModalData.widgetData.colSpan);
            this.myForm.controls["rowSpan"].setValue(this.nzModalData.widgetData.rowSpan);
            this.myForm.controls["title"].setValue(this.nzModalData.widgetData.title);
            this.myForm.controls["priority"].setValue(this.nzModalData.widgetData.priority);
            this.myForm.controls["resourceId"].setValue(this.nzModalData.widgetData.gridConfig[0].resourceId);
            this.myForm.controls["maxRecords"].setValue(this.nzModalData.widgetData.gridConfig[0].maxRecords);
            this.myForm.controls["id"].setValue(this.nzModalData.widgetData.id);
            this.myForm.controls["ConfigId"].setValue(this.nzModalData.widgetData.gridConfig[0].id);
            this.myForm.controls["JsonConfig"].setValue(this.nzModalData.widgetData.gridConfig[0].jsonConfig);
            this.myForm.controls["description"].setValue(this.nzModalData.widgetData.description);
            this.myForm.controls["widgetPrompt"].setValue(this.nzModalData.widgetData.widgetPrompt);
            this.getResourceField(this.nzModalData.widgetData.gridConfig[0].resourceId, true);
            this.isEdit = true;
        }
        else {
            this.myForm.controls['colSpan'].setValue(12);
            this.myForm.controls['rowSpan'].setValue(6);
        }
        this.myForm.controls["categoryId"].setValue(this.nzModalData.categoryFieldId.toString());
        this.getCategories();
        this.getResource();
        this.getAllRoles();
        this.getAllGroups();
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
    changeTab(tab) {
        this.tabIndex = tab.index;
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
        userRole.checked = e.target.checked;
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
        //  
        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');

        this.selectedRole = role.id;
        //this.getGroups();
    }
    async getResource() {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.readResources,
            method: ApiMethods.get
        });
        this.resourceData = resp.data;
    }
    async getResourceField(e, isEdit?) {
        this.column = [];
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.getFields,
            method: ApiMethods.post,
            body: { resourceId: e }
        });
        this.field = resp.data;
        if (isEdit) {
            setTimeout(() => {
                let config = JSON.parse(this.nzModalData.widgetData.gridConfig[0].jsonConfig);
                config.columns.forEach(el => {
                    let nameWithoutBrackets = el.name.replaceAll(/[\[\]]/g, '');
                    let titleWithoutBrackets = el.title.replaceAll(/[\[\]]/g, '');
                    let index = el.index;
                    let formula = el.formula;
                    let formName = el.formName;
                    let filterForm = el.filterForm;
                    let checkbox = document.getElementById(`checkbox_${nameWithoutBrackets}`) as any;
                    var show = document.getElementById(`${nameWithoutBrackets}`) as any;
                    var showNumber = document.getElementById(`${nameWithoutBrackets}number`) as any;
                    var showFormula = document.getElementById(`${nameWithoutBrackets}formula`) as any;
                    var showFormName = document.getElementById(`${nameWithoutBrackets}formName`) as any;
                    var showFilterForm = document.getElementById(`${nameWithoutBrackets}filterForm`) as any;
                    show.classList.remove("d-none");
                    showNumber.classList.remove("d-none");
                    showFormula.classList.remove("d-none");
                    showFormName.classList.remove("d-none");
                    showFilterForm.classList.remove("d-none");
                    show.value = titleWithoutBrackets;
                    showNumber.value = index;
                    showFormula.value = formula || '';
                    showFormName.value = formName || '';
                    showFilterForm.value = filterForm || '';
                    checkbox.checked = true;
                    this.column.push(el);
                });
            }, 1000);
        }
    }
    changeCheckbox(e, columnName, index) {
        if (e.target.checked) {

            var obj = {
                name: `${columnName}`,
                title: `${columnName}`,
                index: `${index}`,
                formula: ``,
                formName: ``,
                filterForm: ``,
            }
            this.column.push(obj);
            document.getElementById(`${columnName}`).classList.remove("d-none");
            document.getElementById(`${columnName + 'number'}`).classList.remove("d-none");
            document.getElementById(`${columnName + 'formula'}`).classList.remove("d-none");
            document.getElementById(`${columnName + 'formName'}`).classList.remove("d-none");
            document.getElementById(`${columnName + 'filterForm'}`).classList.remove("d-none");

        }
        else {
            //   

            this.column = this.column.filter(f => f.name !== columnName);
            this.column = this.column.filter(f => f.name !== `[${columnName}]`);
            document.getElementById(`${columnName}`).classList.add("d-none");
            document.getElementById(`${columnName + 'number'}`).classList.add("d-none");
            document.getElementById(`${columnName + 'formula'}`).classList.add("d-none");
            document.getElementById(`${columnName + 'formName'}`).classList.add("d-none");
            document.getElementById(`${columnName + 'filterForm'}`).classList.add("d-none");


        }
    }
    private markFormGroupTouched(formGroup: FormGroup | FormArray) {
        Object.values(formGroup.controls).forEach(control => {
            control.markAsTouched(); // Mark control as touched
            control.markAsDirty();
            // Recursively mark nested FormGroups/FormArrays as touched
            if (control instanceof FormGroup || control instanceof FormArray) {
                this.markFormGroupTouched(control);
            }
        });
    }
    async saveOrEdit(isEdit?: boolean, isSaveNew?) {
        if (this.column.length == 0) {
            this.nzMessageService.success(this.g[this._language.lang].pleaseSelectAtLeastOneField);
        }
        if (this.myForm.value.colSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg62);
            return;

        }
        if (this.myForm.value.rowSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg61);
            return;

        }
        if (!this.myForm.valid) {
            this.markFormGroupTouched(this.myForm);
            this.nzMessageService.error(this.g[this._language.lang].pleaseFillRequiredValues);
            return;
        }
        if (this.column.length == 0) {
            this.nzMessageService.error(this.g[this._language.lang].pleaseSelectAtLeastOneField);

            return;
        }
        // if (this.myForm.value.roleName.length < 1) {
        //     this.nzMessageService.error(this.g[this._language.lang].PleaseSelectAtLeastOneRole);
        //     return;
        // }

        this.myForm.controls['filterListJson'].setValue(JSON.stringify(this.filterList));
        var model = this.myForm.value;

        this.column.forEach(el => {
            let nameWithoutBrackets = el.name.replaceAll(/[\[\]]/g, '');
            var data = document.getElementById(nameWithoutBrackets) as any;
            var dataIndex = document.getElementById(nameWithoutBrackets + 'number') as any;
            var dataFormula = document.getElementById(nameWithoutBrackets + 'formula') as any;
            var dataFormName = document.getElementById(nameWithoutBrackets + 'formName') as any;
            var dataFilterForm = document.getElementById(nameWithoutBrackets + 'filterForm') as any;
            el.title = data.value ? `[${data.value}]` : `[${nameWithoutBrackets}]`;
            el.name = `[${nameWithoutBrackets}]`;
            el.index = `${dataIndex.value}`;
            el.formula = `${dataFormula.value}`;
            el.formName = `${dataFormName.value}`;
            el.filterForm = `${dataFilterForm.value}`;
        });
        var obj = {
            columns: this.column
        }
        model.JsonConfig = JSON.stringify(obj);

        let resp = await this.widgetHttpService.request({
            action: isEdit ? this.widgetHttpService.actions.editGrid : this.widgetHttpService.actions.addGrid,
            method: ApiMethods.post,
            //body: model
            body: {
                id: isSaveNew ? 0 : this.myForm.value.id,
                colSpan: this.myForm.value.colSpan,
                rowSpan: this.myForm.value.rowSpan,
                priority: this.myForm.value.priority,
                categoryId: this.myForm.value.categoryId,
                title: this.myForm.value.title,
                filterListJson: this.myForm.value.filterListJson,
                resourceId: this.myForm.value.resourceId,
                actionName: this.myForm.value.actionName,
                actionType: this.myForm.value.actionType,
                JsonConfig: this.myForm.value.JsonConfig,
                configLevel: this.myForm.value.configLevel,
                cartType: this.nzModalData.isMap ? 'Map' : 'Grid',
                ConfigId: this.nzModalData.widgetData?.gridConfig[0].id,
                maxRecords: this.myForm.value.maxRecords,
                RoleAccess: this.myForm.value.roleName.join('*'),
                GroupAccess: this.myForm.value.groupName.join('*'),
                description: this.myForm.value.description,
                widgetPrompt: this.myForm.value.widgetPrompt,
            }
        });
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
    addFilter() {
        this.filterList.push({
            field: null,
            name: null,
            shamsi: false
        });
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
    removeIndexFilter(e) {
        this.filterList.splice(e, 1);
    }
    addFilterPrivate() {
        this.privateFilter.push({
            empty: true,
        });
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
