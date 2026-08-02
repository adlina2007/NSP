import { Component, inject, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from "ng-zorro-antd/modal";
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { ResourcesService } from "../../../../services/resources.service";
import { NzMessageService } from "ng-zorro-antd/message";
import { IconstHttpService } from '../../../../services/Icons.http.service';
import { IRoleListModel, IUserRolesModel, IGroupModel, IGroupListModel, LoginRegisterService, CategoriesService } from 'shareAdminAuthDashboard';
import { iconKeys } from 'common-modules';
import { WidgetHttpService } from "shareFormsArchive";
@Component({
    selector: 'AddNumber',
    templateUrl: 'addNumber.component.html',
    standalone: false
})

export class AddNumberComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any, widgetData?: any, widgetFilter: any };
    filterList: Array<any> = [];
    tabIndex:number=1
    icon: string[] = [];
    from1: FormControl = new FormControl(0);
    from2: FormControl = new FormControl(0);
    from3: FormControl = new FormControl(0);
    from4: FormControl = new FormControl(0);
    from5: FormControl = new FormControl(0);
    from6: FormControl = new FormControl(0);
    to1: FormControl = new FormControl(0);
    to2: FormControl = new FormControl(0);
    to3: FormControl = new FormControl(0);
    to4: FormControl = new FormControl(0);
    to5: FormControl = new FormControl(0);
    to6: FormControl = new FormControl(0);
    backGroundColor: FormControl = new FormControl("#FCFCFC");
    color1: FormControl = new FormControl("#000");
    color2: FormControl = new FormControl("#000");
    color3: FormControl = new FormControl("#000");
    color4: FormControl = new FormControl("#000");
    color5: FormControl = new FormControl("#000");
    color6: FormControl = new FormControl("#000");
    description: FormControl = new FormControl("#000");
    g = globalization;
    tabs: Array<any> = [];
    categories: any[] = [];

    myForm: FormGroup = new FormGroup({
        colSpan: new FormControl('4', [Validators.required]),
        rowSpan: new FormControl('2', [Validators.required]),
        priority: new FormControl('', [Validators.required]),
        title: new FormControl(null, [Validators.required]),
        categoryId: new FormControl('', Validators.required),
        resourceId: new FormControl('', Validators.required),
        actionName: new FormControl(''),
        fontSize: new FormControl(1),
        actionType: new FormControl('agg'),
        icon: new FormControl(),
        filterListJson: new FormControl(),
        configJson: new FormControl(0),
        id: new FormControl(0),
        field: new FormControl('', Validators.required),
        format: new FormControl(""),
        formula: new FormControl(""),
        postFix: new FormControl(""),
        localFormula: new FormControl(""),
        floatingPoint: new FormControl(),
        configId: new FormControl(0),
        roleName: new FormControl([], []),
        groupName: new FormControl([], []),
        hidden: new FormControl(false),
        description: new FormControl(""),
        subFilterId: new FormControl(),
        subCategoryId: new FormControl(),
    });
    // form
    isEdit: boolean = false;
    resourceData: Array<any>;
    fields: Array<any>;
    dataSource: IUserRolesModel[] = [];
widgetFilter:any;
    selectedRole: string = '';
    widgetRoles: any[] = [];

    widgetGroups: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    allGroups: IGroupListModel[] = [];

    allRoles: IRoleListModel[] = [];

    filter: any;
    privateFilter: any = [];
    constructor(private _modal: NzModalService
        , private resourcesService: ResourcesService
        , private nzMessageService: NzMessageService
        , private widgetHttpService: WidgetHttpService
        , private _Auth: LoginRegisterService
        , private _categories: CategoriesService
        , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
            this.tabs.push({ name: this.g[this._language.lang].publicFilter, index: 1 },
                { name: this.g[this._language.lang].privateFilter, index: 2 });
        } catch (error) {
        }
        for (const key in iconKeys) {
            if (!Object.hasOwn(iconKeys, key)) continue;
            this.icon.push(key);
        }
    }
    ngOnInit(): void {
        if (this.nzModalData.widgetFilter) {
            this.filter = this.nzModalData.widgetFilter.filter(t => (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == null)
                || (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.nzModalData.widgetData?.numberConfig[0].id));
            if (this.nzModalData.widgetData) {
                this.privateFilter = this.nzModalData.widgetFilter.filter((t: { cartType: string; filterConfig: { configIdFilter: any; }[]; }) => t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.nzModalData.widgetData?.numberConfig[0].id);
            }
        }

        this.myForm.controls["categoryId"].setValue(this.nzModalData.categoryFieldId.toString());
        this.getResource();
        if (this.nzModalData.widgetData) {
            this.isEdit = true;
            var filterControl = JSON.parse(this.nzModalData.widgetData.numberConfig[0].filterListJson);
            this.filterList = filterControl ? filterControl : [];
            this.getResourceField(this.nzModalData.widgetData.numberConfig[0].resourceId);
            this.myForm.controls["colSpan"].setValue(this.nzModalData.widgetData.colSpan);
            this.myForm.controls["rowSpan"].setValue(this.nzModalData.widgetData.rowSpan);
            this.myForm.controls["priority"].setValue(this.nzModalData.widgetData.priority);
            this.myForm.controls["title"].setValue(this.nzModalData.widgetData.title);
            this.myForm.controls["resourceId"].setValue(this.nzModalData.widgetData.numberConfig[0].resourceId);
            this.myForm.controls["icon"].setValue(this.nzModalData.widgetData.icon);
            this.myForm.controls["actionName"].setValue(this.nzModalData.widgetData.numberConfig[0].actionName);
            this.myForm.controls["fontSize"].setValue(this.nzModalData.widgetData.numberConfig[0].fontSize);
            this.myForm.controls["actionType"].setValue(this.nzModalData.widgetData.numberConfig[0].actionType);
            this.myForm.controls["field"].setValue(this.nzModalData.widgetData.numberConfig[0].field);
            this.myForm.controls["format"].setValue(this.nzModalData.widgetData.numberConfig[0].format);
            this.myForm.controls["configId"].setValue(this.nzModalData.widgetData.numberConfig[0].id);
            this.myForm.controls["postFix"].setValue(this.nzModalData.widgetData.numberConfig[0].postFix);
            this.myForm.controls["localFormula"].setValue(this.nzModalData.widgetData.numberConfig[0].localFormula);
            this.myForm.controls["hidden"].setValue(this.nzModalData.widgetData.numberConfig[0].hidden);
            this.myForm.controls["floatingPoint"].setValue(this.nzModalData.widgetData.numberConfig[0].floatingPoint);
            this.myForm.controls["formula"].setValue(this.nzModalData.widgetData.numberConfig[0].formula);
            this.myForm.controls["id"].setValue(this.nzModalData.widgetData.id);
            this.myForm.controls["description"].setValue(this.nzModalData.widgetData.description);
            if(this.nzModalData.widgetData.numberConfig[0].subCategorieId){
                this.getFilterCategory(this.nzModalData.widgetData.numberConfig[0].subCategorieId);
            }
             this.myForm.controls["subCategoryId"].setValue(this.nzModalData.widgetData.numberConfig[0]?.subCategorieId.toString()||null);
            this.myForm.controls["subFilterId"].setValue(this.nzModalData.widgetData.numberConfig[0]?.subFilterId?.toString()||null);
            var config = JSON.parse(this.nzModalData.widgetData.numberConfig[0].configJson);
            this.from1.setValue(config[0].from);
            this.to1.setValue(config[0].to);
            this.color1.setValue(config[0].color);

            this.from2.setValue(config[1].from);
            this.to2.setValue(config[1].to);
            this.color2.setValue(config[1].color);

            this.from3.setValue(config[2].from);
            this.to3.setValue(config[2].to);
            this.color3.setValue(config[2].color);

            this.from4.setValue(config[3].from);
            this.to4.setValue(config[3].to);
            this.color4.setValue(config[3].color);

            this.from5.setValue(config[4].from);
            this.to5.setValue(config[4].to);
            this.color5.setValue(config[4].color);

            this.from6.setValue(config[5].from);
            this.to6.setValue(config[5].to);
            this.color6.setValue(config[5].color);
            if (config[6]?.backGroundColor) {
                this.backGroundColor.setValue(config[6].backGroundColor);
            }
        }
        else {
            this.myForm.controls["colSpan"].setValue(2);
            this.myForm.controls["rowSpan"].setValue(1);
            this.myForm.controls["fontSize"].setValue(12);
        }
        this.getCategories();
        this.getAllRoles();
        this.getAllGroups();
    }
       changeTab(tab){
        this.tabIndex=tab.index;
    }
    async getAllGroups() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllGroups,
            method: ApiMethods.get,
        });
        this.allGroups = resp.data;
        this.getWidgetGroups();
    }
    // selectRoleChange(role: IUserRolesModel, e: any) {
    //     let userRole = this.dataSource.find(r => r.id == role.id);
    //     userRole.checked = e.target.checked;
    // }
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

        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');

        this.selectedRole = role.id;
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
    async getResource() {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.readResources,
            method: ApiMethods.get
        }); if (resp.succeed) {
            this.resourceData = resp.data;
        }
    }
    async getResourceField(e, isEdit?) {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.getFields,
            method: ApiMethods.post,
            body: { resourceId: e }
        }); if (resp.succeed) {
            this.fields = resp.data;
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
    async saveOrEdit(isEdit, isSaveNew?) {
        if (!this.myForm.valid) {
            this.markFormGroupTouched(this.myForm);
            this.nzMessageService.error(this.g[this._language.lang].pleaseFillRequiredValues);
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
        //     this.nzMessageService.error(this.g[this._language.lang].PleaseSelectAtLeastOneRole);
        // }
        else {
            const dataList = [
                { from: this.from1.value, to: this.to1.value, color: this.color1.value },
                { from: this.from2.value, to: this.to2.value, color: this.color2.value },
                { from: this.from3.value, to: this.to3.value, color: this.color3.value },
                { from: this.from4.value, to: this.to4.value, color: this.color4.value },
                { from: this.from5.value, to: this.to5.value, color: this.color5.value },
                { from: this.from6.value, to: this.to6.value, color: this.color6.value },
                { backGroundColor: this.backGroundColor.value }
            ];
            this.myForm.controls['filterListJson'].setValue(JSON.stringify(this.filterList));

            var model = this.myForm.value;
            model.widgetNumberConfig = {};
            model.widgetNumberConfig.configJson = JSON.stringify(dataList);
            model.widgetNumberConfig.ResourceId = model.resourceId;
            model.widgetNumberConfig.ActionName = model.actionName;
            model.widgetNumberConfig.fontSize = model.fontSize;
            model.widgetNumberConfig.ActionType = model.actionType;
            model.widgetNumberConfig.Field = model.field;
            model.widgetNumberConfig.Format = model.format;
            model.widgetNumberConfig.Formula = model.formula;
            model.widgetNumberConfig.PostFix = model.postFix;
            model.widgetNumberConfig.localFormula = model.localFormula;
            model.widgetNumberConfig.hidden = model.hidden;
            model.widgetNumberConfig.floatingPoint = model.floatingPoint;
            model.widgetNumberConfig.subFilterId = model.subFilterId;
            model.widgetNumberConfig.subCategorieId = model.subCategoryId;
            model.widgetNumberConfig.Id = model.configId;

            model.widgetNumberConfig.filterListJson = model.filterListJson;
            let resp = await this.widgetHttpService.request({
                action: isEdit ? this.widgetHttpService.actions.editNumber : this.widgetHttpService.actions.addNumber,
                method: ApiMethods.post,
                //body: model
                body: {
                    id: isSaveNew ? 0 : this.myForm.value.id,
                    colSpan: this.myForm.value.colSpan,
                    rowSpan: this.myForm.value.rowSpan,
                    priority: this.myForm.value.priority,
                    title: this.myForm.value.title,
                    categoryId: this.myForm.value.categoryId,
                    resourceId: this.myForm.value.resourceId,
                    actionName: this.myForm.value.actionName,
                    fontSize: this.myForm.value.fontSize,
                    actionType: this.myForm.value.actionType,
                    icon: this.myForm.value.icon,
                    configJson: this.myForm.value.configJson,
                    field: this.myForm.value.field,
                    format: this.myForm.value.format,
                    formula: this.myForm.value.formula,
                    postFix: this.myForm.value.postFix,
                    localFormula: this.myForm.value.localFormula,
                    hidden: this.myForm.value.hidden,
                    floatingPoint: this.myForm.value.floatingPoint,
                    configId: this.myForm.value.configId,
                    RoleAccess: this.myForm.value.roleName.join('*'),
                    GroupAccess: this.myForm.value.groupName.join('*'),
                    widgetNumberConfig: model.widgetNumberConfig,
                    description: this.myForm.value.description,
                }
            });
            if (resp.succeed) {
                this._modalRef.close({ refresh: true });
                if (resp.message.substring(0, 3) == 'msg') {
                    this.nzMessageService.success(this.g[this._language.lang][resp.message]);
                } else if (resp.message.substring(0, 3) == '') {
                    this.nzMessageService.success(this.g[this._language.lang].SuccessMessage);
                } else {
                    this.nzMessageService.success(resp.message);
                }
            }
            else {
                console.error('get all error --> ', this.g[this._language.lang][resp.message]);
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
    addFilterPrivate() {
        this.privateFilter.push({
            empty: true,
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
    getFilterCategory(e){
   this.widgetHttpService.request({
            action: this.widgetHttpService.actions.getWidgetFilter,
            method: ApiMethods.get,
            query: this._Auth.encodeQueryData({ categorieId: e })
        }).then(resp => {
            console.log(resp.data);
            this.widgetFilter=resp.data;
        });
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
    getCategories() {
        this._categories.request({
            action: this._categories.actions.GetAllWithoutIcon,
            method: ApiMethods.post
        }).then(resp => {
            this.categories = resp.data;
        });
    }
}