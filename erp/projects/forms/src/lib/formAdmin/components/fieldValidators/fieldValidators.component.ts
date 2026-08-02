import { Component, Input } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { globalization } from 'common-services'
import { FormAdminService } from "../../services/form-admin.service";
import { ApiMethods } from 'common-services'
import { NzMessageService } from "ng-zorro-antd/message";
import { ToGregorianPipe, toJalaliPipe } from 'common-modules';
import { LanguageService } from "common-services";

@Component({
    selector: 'FieldValidators',
    templateUrl: './fieldValidators.component.html',
    standalone: false
})
export class FieldValidatorsComponent {
    g = globalization;
    @Input() fields: any;
    @Input() item: any;

    constructor(private _FormAdminService: FormAdminService,
        private messageService: NzMessageService,
        private _toGregorianPipe: ToGregorianPipe,
        private _toJalaliPipe: toJalaliPipe
        , public _language: LanguageService
    ) {

    }
    ngOnInit(): void {
        if (this.item.validators.length > 0) {
            var data = this.item.validators[0]
            this.myForm.setValue({
                fieldConfigId: data.fieldConfigId,
                id: data.id,
                isRequired: data.isRequired,
                maxLength: data.maxLength,
                minLength: data.minLength,
                maxValue: data.maxValue,
                minValue: data.minValue,
                pattern: data.pattern,
                maxVariable: data.maxVariable,
                minVariable: data.minVariable,
                maxDate: data.maxDate ? this._toJalaliPipe.transform(data.maxDate, 'hasTime') : null,
                minDate: data.minDate ? this._toJalaliPipe.transform(data.minDate, 'hasTime') : null,
                actionName: data.actionName,
            })
        }
        this.myForm.controls["fieldConfigId"].setValue(this.item.fieldId);
    }
    myForm = new FormGroup({
        fieldConfigId: new FormControl(),
        id: new FormControl(0),
        isRequired: new FormControl(),
        maxLength: new FormControl(),
        minLength: new FormControl(),
        maxValue: new FormControl(),
        minValue: new FormControl(),
        pattern: new FormControl(),
        maxVariable: new FormControl(),
        minVariable: new FormControl(),
        maxDate: new FormControl(),
        minDate: new FormControl(),
        actionName: new FormControl(),
    });
    async saveOrEdit() {
        var model = this.myForm.value;
        if (model.maxDate) {
            model.maxDate = new Date(this._toGregorianPipe.transform(model.maxDate, 'hasTime'));
        }
        else {
            model.maxDate = null;
        }
        if (model.minDate) {
            model.minDate = new Date(this._toGregorianPipe.transform(model.minDate, 'hasTime'));
        }
        else {
            model.minDate = null;
        }
        var data = {
            model: model
        }
        let resp = await this._FormAdminService.request({
            action: model.id ? this._FormAdminService.actions.updateFieldValidators : this._FormAdminService.actions.addfieldValidators,
            method: model.id ? ApiMethods.put : ApiMethods.post,
            body: data
        });
        if (resp.succeed) {
            this.messageService.success((model.id) ? this.g[this._language.lang].msg11 : this.g[this._language.lang].msg1);
            if (!model.id) {
                this.myForm.controls["id"].setValue(resp.data);
            }

        } else {
            this.messageService.error(this.g[this._language.lang].msg23);

        }
    }
}