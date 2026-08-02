import { Component, OnInit } from "@angular/core";
import { FlowsService } from "../../services/flows.http.service";
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { FormControl, FormGroup, Validators } from "@angular/forms";

@Component({
    selector: 'apiList',
    templateUrl: 'apiList.component.html',
    standalone:false
})
export class ApiListComponent implements OnInit {
    g = globalization;
    apiList: Array<any> = [];
    isVisible: boolean = false;
    title: string = '';
    myForm: FormGroup = new FormGroup({
        id: new FormControl(0,),
        title: new FormControl('', [Validators.required]),
        url: new FormControl('', [Validators.required]),
        method: new FormControl('', [Validators.required]),
        body: new FormControl(''),       // Optional
        queryString: new FormControl(''), // Optional
    });
    constructor(private _flows: FlowsService, public _language: LanguageService) {
    }
    ngOnInit(): void {
        this.getData();
    }
    async getData() {
        let resp = await this._flows.request({
            action: this._flows.actions.GetApiList,
            method: ApiMethods.get,
            query: this._flows.encodeQueryData({})
        });
        if (resp.succeed) {
            this.apiList = resp.data;
        }
        else {
            console.log('inbox error --> ', this.g[this._language.lang][resp.message]);
        }
    }
    handleCancel() {
        this.myForm.reset();
        this.isVisible = false;
    }
    async saveOrEdit() {
        var model = this.myForm.value;
        let resp = await this._flows.request({
            action: model.id ? this._flows.actions.UpdateApiList : this._flows.actions.CreateApiList,
            method: model.id ? ApiMethods.put : ApiMethods.post,
            query: this._flows.encodeQueryData({}),
            body: model
        });
        if (resp.succeed) {

            if (!model.id) {
                this.apiList.push(resp.data);
            }
            else {
                this.apiList = this.apiList.filter(t => t.id != model.id);
                this.apiList.push(resp.data);
            }
            this.isVisible = false;
        }
        else {
            console.log('inbox error --> ', this.g[this._language.lang][resp.message]);
        }
    }
    openModal() {
        this.isVisible = true;
        this.myForm.reset();
        this.title = "Add Api";
    }
    edit(data) {
        this.title = "Edit Api";
        this.myForm.patchValue({
            title: data.title,
            url: data.url,
            method: data.method,
            body: data.body || '',
            queryString: data.queryString || '',
            id: data.id
        });
        this.isVisible = true;
    }
    async delete(id: any) {
        let resp = await this._flows.request({
            action: this._flows.actions.DeleteApiList,
            method: ApiMethods.delete,
            query: this._flows.encodeQueryData({ id: id })
        });
        if (resp.succeed) {
            this.apiList = this.apiList.filter(t => t.id == id);

        }
        else {
            console.log('inbox error --> ', this.g[this._language.lang][resp.message]);
        }
    }
}