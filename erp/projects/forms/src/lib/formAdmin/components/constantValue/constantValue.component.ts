import { Component } from "@angular/core";
import { NzMessageService } from "ng-zorro-antd/message";
import { globalization ,FormsHttpService} from 'common-services';
import { constantValueService } from "../../services/constantValue.service";
import { ApiMethods } from 'common-services'
import { FormControl, FormGroup } from "@angular/forms";
import { LanguageService } from "common-services";

@Component({
    selector: 'constantValue',
    templateUrl: './constantValue.component.html',
    styleUrls: ['./constantValue.component.scss'],
    standalone: false
})
export class ConstantValueComponent {
    listConstantValue: any;
    ConstantValueModalVisible: boolean = false;
    g = globalization;
    ConstantValueForm = new FormGroup({
        value: new FormControl(''),
        title: new FormControl(''),
    });
    constructor(
        private nzMessageService: NzMessageService,
        private _constantValueService: constantValueService,
        private _formsService: FormsHttpService
        , public _language: LanguageService) {
    }
    ngOnInit(): void {
        this.getData()
    }
    async getData() {
        let resp = await this._constantValueService.request({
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
    deleteRow() {

    }
    showModalAdd() {
        this.ConstantValueModalVisible = true;
    }
    modalLoockupClose() {
        this.ConstantValueModalVisible = false;

    }
    async save() {
        var model = this.ConstantValueForm.value;
        let resp = await this._constantValueService.request({
            action: this._constantValueService.actions.addConstantValue,
            method: ApiMethods.post,
            body: model
        });
        if (resp.succeed) {
            this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            this.ConstantValueModalVisible = false;
            this.getData();

        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
    }
}