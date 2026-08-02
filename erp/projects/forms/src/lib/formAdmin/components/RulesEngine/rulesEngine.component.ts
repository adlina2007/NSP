import { Component } from "@angular/core";
import { NzMessageService } from "ng-zorro-antd/message";
import { globalization } from 'common-services'
import { FormsHttpService } from 'common-services';
import { constantValueService } from "../../services/constantValue.service";
import { ApiMethods } from 'common-services'
import { FormControl, FormGroup } from "@angular/forms";
import { FormAdminService } from "../../services/form-admin.service";
import { LanguageService } from "common-services";

@Component({
    selector: 'rulesEngine',
    templateUrl: './rulesEngine.component.html',
    styleUrls: ['./rulesEngine.component.scss'],
    standalone: false
})
export class RulesEngineComponent {
    ruleValue: any;
    RuleModalVisible: boolean = false;
    g = globalization;
    dependent: any;
    dependentTarget: any;
    FormMetadata: any;
    listConstantValue: any;

    RuleForm = new FormGroup({
        constantId: new FormControl(),
        sourceForm: new FormControl(''),
        targetForm: new FormControl(''),
        sourceField: new FormControl(''),
        targetField: new FormControl(''),
        alias: new FormControl(''),
        ruleValue: new FormControl(''),
    });
    constructor(
        private nzMessageService: NzMessageService,
        private _constantValueService: constantValueService,
        private _FormAdminService: FormAdminService, public _language: LanguageService

        , private _formsService: FormsHttpService) {
    }
    ngOnInit(): void {
        this.getData()
    }
    async getData() {
        let resp = await this._constantValueService.request({
            action: this._constantValueService.actions.getRuleEngine,
            method: ApiMethods.get,
            query: this._formsService.encodeQueryData({})
        });
        if (resp.succeed) {

            this.ruleValue = resp.data;
        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
        resp = await this._FormAdminService.request({
            action: this._FormAdminService.actions.getMetaData,
            method: ApiMethods.get,
            query: this._formsService.encodeQueryData({})
        });
        if (resp.succeed) {

            this.FormMetadata = resp.data;
            console.log(resp.data);
        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
        resp = await this._constantValueService.request({
            action: this._constantValueService.actions.getAllConstantValue,
            method: ApiMethods.get,
            query: this._formsService.encodeQueryData({})
        });
        if (resp.succeed) {
            this.listConstantValue = resp.data;
        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
    }
    async deleteRow(id) {
        let resp = await this._constantValueService.request({
            action: this._constantValueService.actions.deleteRuleEngine,
            method: ApiMethods.delete,
            query: this._constantValueService.encodeQueryData({
                id: id,
            }),
        });
        if (resp.succeed) {
            this.nzMessageService.success('Delete Sucsseful');
            this.getData();

        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
    }
    showModalAdd() {
        this.RuleModalVisible = true;
    }
    modalLoockupClose() {
        this.RuleModalVisible = false;
        this.RuleForm.reset();
    }
    async changeTable(e: any, isEmpty?: boolean, isTarget?: boolean) {
        if (e) {
            var split = e.split(".")
            var obj
            if (split.length == 3) {
                obj = {
                    TableName: split[2], Schema: split[1], DatabaseName: split[0]
                }
            }
            else {
                obj = { TableName: split[1], Schema: split[0], DatabaseName: null }
            }
            let resp = await this._FormAdminService.request({
                action: this._formsService.actions.entityColumns,
                method: ApiMethods.get,
                query: this._formsService.encodeQueryData(obj)
            });
            if (resp.succeed) {
                let data = resp.data;
                if (isTarget) {
                    this.dependentTarget = [];
                    this.dependentTarget = data;
                }
                else {

                    this.dependent = [];
                    this.dependent = data;
                }

            }
            else {
                this.nzMessageService.error(resp.message);
            }
        }
    }
    async save() {
        var model = this.RuleForm.value;

        if (!model.alias) {
            this.nzMessageService.success("Alias Can Not Be Null");
            return;
        }
        let resp = await this._constantValueService.request({
            action: this._constantValueService.actions.addRules,
            method: ApiMethods.post,
            body: model
        });
        if (resp.succeed) {
            this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            this.RuleModalVisible = false;
            this.getData();
            this.RuleForm.reset();

        }
        else {
            this.nzMessageService.error(resp.message);
        }
    }
}