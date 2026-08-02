import { Component } from "@angular/core";
import { NzMessageService } from "ng-zorro-antd/message";
import { iconKeys } from 'common-modules';
import { ApiMethods } from 'common-services'
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { FormAdminService } from "../../services/form-admin.service";
import { globalization, LanguageService } from 'common-services'

@Component({
    selector: 'formSection',
    templateUrl: './formSection.component.html',
    styleUrls: ['./formSection.component.scss'],
    standalone: false
})
export class FormSectionComponent {
    g = globalization;
    icon: string[] = [];
    constructor(
        private nzMessageService: NzMessageService,
        private _formsService: FormAdminService
        , public _language: LanguageService) {
        for (const key in iconKeys) {
            if (!Object.hasOwn(iconKeys, key)) continue;
            this.icon.push(key);
        }
    }
    formSectionList: any;
    allFormSectionList: any;
    isEdit: boolean = false;
    pageIndex: number = 1;
    formSectionModalVisible: boolean = false;
    sectionForm: FormGroup = new FormGroup({
        sectionName: new FormControl<string>('', [
            Validators.minLength(3),
            Validators.required
        ]),
        id: new FormControl(0),
        icon: new FormControl(),
        sectionPriority: new FormControl(),
        description: new FormControl(),
    });
    ngOnInit(): void {
        this.getData();
    }
    async delete(id: any) {
        let resp = await this._formsService.request({
            action: this._formsService.actions.deleteFormSections,
            method: ApiMethods.delete,
            query: this._formsService.encodeQueryData({ Id: id })
        });
        if (resp.succeed) {
            this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            this.formSectionList = this.formSectionList.filter(t => t.id != id);
            this.allFormSectionList = this.allFormSectionList.filter(t => t.id != id);
        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
    }
    async getData() {
        let resp = await this._formsService.request({
            action: this._formsService.actions.getFormSections,
            method: ApiMethods.get,
            query: this._formsService.encodeQueryData({})
        });
        if (resp.succeed) {
            this.formSectionList = resp.data;
            this.allFormSectionList = resp.data;

        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }

    }
    async save() {
        if (this.sectionForm.valid) {
            var model = this.sectionForm.value;  
            let resp = await this._formsService.request({
                action: this._formsService.actions.addOrEditFormSections,
                method: ApiMethods.post,
                body: { model: model }
            });
            if (resp.succeed) {
                if (resp.message.substring(0, 3) == 'msg')
                    this.nzMessageService.success(this.g[this._language.lang][resp.message]);
                else
                    this.nzMessageService.success(resp.message);
                this.getData();
            }
            else {
                if (resp.message.substring(0, 3) == 'msg')
                    this.nzMessageService.error(this.g[this._language.lang][resp.message]);
                else
                    this.nzMessageService.error(resp.message);

            }
            this.modalClose();

        }
        else {
            let msg = this.g[this._language.lang].pleaseEnterSectionName;
            this.nzMessageService.error(msg);
        }
    }
    modalOpen(data?) {
        this.formSectionModalVisible = true;
        if (data) {
            this.isEdit = true;
            this.sectionForm.controls["sectionName"].setValue(data.sectionName);
            this.sectionForm.controls["id"].setValue(data.id);
            this.sectionForm.controls["icon"].setValue(data.icon);
            this.sectionForm.controls["sectionPriority"].setValue(data.sectionPriority);
            this.sectionForm.controls["description"].setValue(data.description);
        }
        else {
            this.isEdit = false;
        }

    }
    search(e) {
        var val = e.target.value.toLowerCase();
        if (!val) {
            this.formSectionList = this.allFormSectionList;
        }
        this.formSectionList = this.allFormSectionList.filter(t =>
            t.sectionName && t.sectionName.toLowerCase().includes(val)
        );

    }
    modalClose() {
        this.formSectionModalVisible = false;
        this.sectionForm.reset({ id: 0 });
    }

}