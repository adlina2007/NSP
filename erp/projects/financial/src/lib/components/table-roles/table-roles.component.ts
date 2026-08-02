import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TableRolesService } from '../../services/table-roles.service';
import { ITableRole, ITblTableRole } from '../../models/table-roles.model';
import { ApiMethods, globalization, LanguageService, FormsHttpService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
    selector: 'table-roles',
    templateUrl: 'table-roles.component.html',
    standalone: false
})

export class TableRolesComponent implements OnInit {
    g = globalization;
    loading: boolean = false;
    editId: number = 0;

    cfG_TblTables_Id: FormControl = new FormControl(0);
    cfG_TablesRole_Id: FormControl = new FormControl(0);
    myForm: FormGroup = new FormGroup({
        cfG_TblTables_Id: this.cfG_TblTables_Id,
        cfG_TablesRole_Id: this.cfG_TablesRole_Id
    });

    forms: any[] = [];
    tableRoles: ITableRole[] = [];
    tblTableRoles: ITblTableRole[] = [];

    constructor(
        private _formService: FormsHttpService,
        private _tableRolesService: TableRolesService
        , private _messageBox: NzMessageService
        , public _language: LanguageService) { }

    ngOnInit() {
        this.getFormList();
        this.getTableRoles();
        this.getTblTableRoles();
    }

    getFormTitle(id: number) {
        let formItem = this.forms.find(f => f.formMetadataId == id);
        return formItem.description || `${formItem.schemaName}.${formItem.tableName}`;
    }
    getRoleTitle(id: number) {
        return this.tableRoles.find(r => r.cfG_TablesRole_Id == id).title;
    }
    selectRecord(item: ITblTableRole) {
        this.editId = item.cfG_TblTablesRole_Id;
        this.cfG_TblTables_Id.setValue(item.cfG_TblTables_Id);
        this.cfG_TablesRole_Id.setValue(item.cfG_TablesRole_Id);
    }
    clearForm() {
        this.myForm.reset({
            cfG_TblTables_Id: 0,
            cfG_TablesRole_Id: 0
        });
        this.editId = 0;
    }

    async getFormList() {
        let resp = await this._formService.request({
            action: this._formService.actions.getFormMetaDataList,
            method: ApiMethods.get
        });
        if (resp.succeed) {
            this.forms = resp.data.filter(f => f.formMetadataId);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }
    async getTableRoles() {
        let resp = await this._tableRolesService.request({
            action: this._tableRolesService.actions.GetTableRoles,
            method: ApiMethods.get
        });
        if (resp.succeed) {
            this.tableRoles = resp.data;
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }
    async getTblTableRoles() {
        let resp = await this._tableRolesService.request({
            action: this._tableRolesService.actions.GetTblTableRoles,
            method: ApiMethods.post,
            body: this.myForm.value
        });
        if (resp.succeed) {
            this.tblTableRoles = resp.data;
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }

    async saveForm() {
        this.loading = true;
        if (this.editId > 0) {
            let formData = this.myForm.value;
            formData['cfG_TblTablesRole_Id'] = this.editId;
            let resp = await this._tableRolesService.request({
                action: this._tableRolesService.actions.UpdateTableRole,
                method: ApiMethods.put,
                body: formData
            });
            this.loading = false;
            if (resp.succeed) {
                this.clearForm();
                this.getTblTableRoles();
            }
            else {
                if (resp.message.substring(0, 3) == 'msg') {
                    this._messageBox.error(this.g[this._language.lang][resp.message]);
                } else {
                    this._messageBox.error(resp.message);
                }
            }
        }
        else {
            let resp = await this._tableRolesService.request({
                action: this._tableRolesService.actions.CreateTableRole,
                method: ApiMethods.post,
                body: this.myForm.value
            });
            this.loading = false;
            if (resp.succeed) {
                this.clearForm();
                this.getTblTableRoles();
            }
            else {
                //this._messageBox.error(resp.message || resp['errors'][0]); 

                if (resp.message.substring(0, 3) == 'msg') {
                    this._messageBox.error(this.g[this._language.lang][resp.message]);
                } else {
                    this._messageBox.error(resp.message);
                }
            }
        }
    }
    async deleteRow(id: number) {
        this.loading = true;
        let resp = await this._tableRolesService.request({
            action: this._tableRolesService.actions.DeleteTableRole,
            method: ApiMethods.delete,
            query: this._tableRolesService.encodeQueryData({ cfG_TblTablesRole_Id: id })
        });
        this.loading = false;
        if (resp.succeed) {
            this.clearForm();
            this.getTblTableRoles();
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }
}