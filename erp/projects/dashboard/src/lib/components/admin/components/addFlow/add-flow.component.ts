import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiMethods, globalization, IGroupListModel, IRoleListModel, LanguageService } from 'common-services';
import { WidgetHttpService } from "shareFormsArchive";
import { iconKeys } from 'common-modules';
import { CategoriesService, IGroupModel, IUserRolesModel, LoginRegisterService } from 'shareAdminAuthDashboard';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
    selector: 'add-flow',
    templateUrl: 'add-flow.component.html',
    standalone: false,
})

export class AddFlowComponent implements OnInit {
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
        caption: new FormControl('')
    });
    g = globalization;
    icon: string[] = [];
    dataSource: IUserRolesModel[] = [];
    allRoles: IRoleListModel[] = [];
    widgetRoles: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    allGroups: IGroupListModel[] = [];
    widgetGroups: any[] = [];
    isEdit: boolean = false;
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any; data?: any };
    categories: any[] = [];

    constructor(public _language: LanguageService, private widgetHttpService: WidgetHttpService
        , private nzMessageService: NzMessageService, private _Auth: LoginRegisterService, private _categories: CategoriesService) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) { }

        for (const key in iconKeys) {
            if (!Object.hasOwn(iconKeys, key)) continue;
            this.icon.push(key);
        }
    }

    ngOnInit() {
        this.myForm.controls['categoryId'].setValue(this.nzModalData.categoryFieldId.toString());
        if (this.nzModalData.data) {
            this.isEdit = true;
            this.myForm.controls['colSpan'].setValue(this.nzModalData.data.colSpan);
            this.myForm.controls['rowSpan'].setValue(this.nzModalData.data.rowSpan);
            this.myForm.controls['priority'].setValue(this.nzModalData.data.priority);
            this.myForm.controls['icon'].setValue(this.nzModalData.data.icon);
            this.myForm.controls['title'].setValue(this.nzModalData.data.title);
            this.myForm.controls['caption'].setValue(this.nzModalData.data.caption);
            this.myForm.controls['route'].setValue(this.nzModalData.data.route);
            this.myForm.controls['id'].setValue(this.nzModalData.data.id);
        }
        this.getCategories();
        this.getAllRoles();
        this.getAllGroups();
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
    async save(isEdit?: boolean) {
        if (!this.myForm.valid) {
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
        if (
            this.myForm.value.priority > 32766 ||
            this.myForm.value.priority < -32766
        ) {
            this.nzMessageService.error(
                this.g[this._language.lang].PleaseEnterAppropriatePriority,
            );
            return;
        }
        let resp = await this.widgetHttpService.request({
            action: isEdit
                ? this.widgetHttpService.actions.editFlow
                : this.widgetHttpService.actions.addFlow,
            method: ApiMethods.post,

            //body: model
            body: {
                id: this.myForm.value.id,
                colSpan: this.myForm.value.colSpan,
                rowSpan: this.myForm.value.rowSpan,
                priority: this.myForm.value.priority,
                categoryId: this.myForm.value.categoryId,
                icon: this.myForm.value.icon,
                route: this.myForm.value.route,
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
    getCategories() {
        this._categories.request({
            action: this._categories.actions.GetAllWithoutIcon,
            method: ApiMethods.post
        }).then(resp => {
            this.categories = resp.data;
        });
    }
}