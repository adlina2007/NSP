
import { Component, OnInit, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { IClaimModel, IGroupClaimModel, IGroupListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService, ArraysService } from 'common-services';
import { globalization } from 'common-services';
import { NzTableQueryParams } from "ng-zorro-antd/table";
import { FormControl, FormGroup } from '@angular/forms';
export const ListTitles = [
    { name: 'setting', displayName: 'setting', type: 'action' },
]
@Component({
    selector: 'group-claims',
    templateUrl: 'group-claims.component.html',
    styleUrls: ['group-claims.component.scss'],
    standalone: false
})

export class GroupClaimsComponent implements OnInit {
    phrase: FormControl = new FormControl('', []);
    myForm2: FormGroup = new FormGroup({
        phrase: this.phrase
    });
    readonly #modal = inject(NzModalRef);
    readonly nzModalData: { group: IGroupListModel } = inject(NZ_MODAL_DATA);
    allClaims: IClaimModel[] = [];
    allClaimsSelected: IClaimModel[] = [];
    filterClaims: IClaimModel[] = [];
    allClaimsFilter: IClaimModel[] = [];
    AccessFilter: string = '';
    dataSource: IGroupClaimModel[] = [];
    g = globalization;
    tableTitles = ListTitles;
    listTable: any;
    pageIndex: number = 1;
    constructor(
        private nzMessageService: NzMessageService
        , private _Auth: LoginRegisterService
        , public _language: LanguageService
        , private _array: ArraysService
    ) {
    }
    getDataSearch() {
        var val = this.myForm2.controls['phrase'].value;
        if (!val) {
            this.listTable = this.allClaims;
        }
        var data = this.allClaims.filter(t =>
            t.title && t.title.toLowerCase().includes(val)
        );
        this.listTable = data;
    }
    resetFilter() {
        this.phrase.setValue('');
        this.getAllClaims();
    }
    ngOnInit() {
        this.getAllClaims();
    }

    Filter() {
        // this.getAllClaims();
        this.allClaimsFilter = this.allClaimsSelected;
        this.allClaimsSelected = [...this.allClaims.filter(c => c.title.indexOf(this.phrase.value) > -1)];
    }
    async getAllClaims() {
        this.listTable = [];
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllClaims
            , method: ApiMethods.get,
        });
        resp.data.sort();
        this.allClaims = resp.data.filter(c => c.type == 'part' && c.value.indexOf('.Form') > -1);
        //  
        this.listTable = this.allClaims;
        this.allClaims = this.allClaims.filter(c => c.title.indexOf(this.phrase.value) > -1);
        for (const item of this.allClaims) {
            let parentKey = item.value.substring(0, item.value.length - 5);
            item.children = resp.data.filter(c => c.value.indexOf(parentKey + '.') > -1 && c.value != item.value);
        }
        for (let i = 0; i < this.allClaims.length; i++) {
            for (let j = 0; j < this.allClaims[i].children.length; j++) {
                this.allClaims[i].children[j].title = this.allClaims[i].children[j].title.split('-')[0];
            }
        }
        this.getGroupClaims();
    }

    async getGroupClaims() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getGroupClaims,
            method: ApiMethods.get,
            query: this._Auth.encodeQueryData({ groupId: this.nzModalData.group.id, })
            //query: this._FormAdminService.encodeQueryData(sortItem ? { ...sortItem } : { })
        });
        if (resp.succeed) {
            this.dataSource = resp.data;
            for (const item of this.allClaims) {
                item.checked = this.getDatasourceChecked(item.type, item.value);
                for (const child of item.children) {
                    child.checked = this.getDatasourceChecked(child.type, child.value);
                }
            }
        }
        this.allClaimsSelected = [...this.allClaims];
    }
    tableQueryChanged(e: NzTableQueryParams) {
        console.log('query params --> ', e);
        let sortItem = e.sort.find(s => s.value);
        if (!(!sortItem)) {
            this.listTable = this._array.sort(this.listTable, sortItem);
        }
    }
    getDatasourceChecked(type: string, value: string): boolean {

        let data = this.dataSource.filter(d => d.claimType == type && d.claimValue == value);
        return data.length > 0 ? data[0].checked : false;
    }
    destroyModal(cancel: boolean) {
        this.#modal.destroy(cancel ? null : this.nzModalData);
    }
    async save() {
        //let newClaims = this.allClaims.filter(c => c.checked).concat(this.allClaims.flatMap(c => c.children).filter(c => c.checked));
        //  newClaims = this.allClaimsFilter.filter(c => c.checked).concat(this.allClaimsFilter.flatMap(c => c.children).filter(c => c.checked));
        // if (this.allClaimsFilter == null)
        let newClaims = this.allClaimsSelected.filter(c => c.checked).concat(this.allClaimsSelected.flatMap(c => c.children).filter(c => c.checked));
        let resp = await this._Auth.request({
            action: this._Auth.actions.addGroupClaims,
            method: ApiMethods.post,
            body: {
                groupId: this.nzModalData.group.id,
                claims: newClaims,
                claimType: 'part'
            }
        });
        if (resp.message.substring(0, 3) == 'msg') {
            this.nzMessageService.info(this.g[this._language.lang][resp.message]);
        } else {
            this.nzMessageService.info(resp.message);
        }
    }
}