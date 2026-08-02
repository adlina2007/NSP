import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ICodeList, ICodeStructure } from '../../models/code-list.model';
import { CodeStructureService } from '../../services/code-structure.service';
import { ApiMethods, globalization, LanguageService, LookupsService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UdtService } from '../../services/udt.service';

@Component({
    selector: 'code-structure',
    templateUrl: 'code-structure.component.html',
    standalone: false
})
export class CodeStructureComponent implements OnInit {
    g = globalization;

    cfG_CodesList_Id: FormControl = new FormControl(0);
    description: FormControl = new FormControl('');
    lookup_Id: FormControl = new FormControl(0);
    levelsNumber: FormControl = new FormControl(0);
    org_Company_Id: FormControl = new FormControl(localStorage.getItem('company') ?? '4');

    structureArray: FormArray = new FormArray([]);

    myForm: FormGroup = new FormGroup({
        cfG_CodesList_Id: this.cfG_CodesList_Id,
        description: this.description,
        lookup_Id: this.lookup_Id,
        levelsNumber: this.levelsNumber,
        structure: this.structureArray,
        org_Company_Id: this.org_Company_Id
    });

    loading: boolean = false;

    codeList: ICodeList[] = [];
    codeLengths: any[] = [];
    codeStatuses: any[] = [];
    codeStructureList: ICodeStructure[] = [];

    editId: number = 0;

    constructor(private _codeListService: CodeStructureService
        , private _messageBox: NzMessageService
        , private _lookupService: LookupsService
        , public _language: LanguageService
        , private _udt: UdtService
    ) { }

    ngOnInit() {
        this.getCodeList();
        this.getLookup('CL', data => {
            this.codeLengths = data;
        });
        this.getLookup('RC', data => {
            this.codeStatuses = data;
        });
        this.getStructureList();
    }

    async getCodeList() {
        let resp = await this._udt.request({
            action: this._udt.actions.queryOnUdt,
            method: ApiMethods.post,
            body: {
                entityName: 'core.CFG_CodesList',
                pageSize: 9999999,
                pageIndex: 0,
                sorts: [],
                allCols: true,
                hasChildren: false,
                filters: [],
            },
        });
        if (resp.succeed) {
            this.codeList = JSON.parse(resp.data?.list || '[]');
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }

    async getLookup(code: string, afterLoad: Function) {
        let resp = await this._lookupService.request({
            action: this._lookupService.actions.AllLookupByCode,
            method: ApiMethods.get,
            query: this._lookupService.encodeQueryData({ code: code })
        });
        if (resp.succeed) {
            afterLoad(resp.data);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }

    getCodeLengthTitle(id: number) {
        return this.codeLengths.find(c => c.id == id)?.title;
    }

    getCodeStatusTitle(id: number) {
        return this.codeStatuses.find(c => c.id == id)?.title;
    }

    getCodeListTitle(id: number) {
        return this.codeList.find(c => c.CFG_CodesList_Id == id)?.Title;
    }

    async getStructureList() {
        let resp = await this._codeListService.request({
            action: this._codeListService.actions.GetCodeStructures,
            method: ApiMethods.post,
            body: {}
        });
        if (resp.succeed) {
            this.codeStructureList = resp.data;
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }

    levelChange() {
        let currentCodesCount = this.structureArray.controls.length;
        let levelsNumber = this.levelsNumber.value;
        if (levelsNumber < currentCodesCount) {
            //remove additional rows
            let diff = currentCodesCount - levelsNumber;
            for (let i = 0; i < diff; i++) {
                this.structureArray.removeAt(currentCodesCount - i - 1);
            }
        }
        else if (levelsNumber == currentCodesCount) {
            //do nothing
        }
        else {
            //add required rows
            let diff = levelsNumber - currentCodesCount;
            for (let i = 0; i < diff; i++) {
                this.structureArray.push(new FormGroup({
                    title: new FormControl(''),
                    length: new FormControl(0),
                    howToNumber: new FormControl(0),
                    codeStatus: new FormControl(0)
                }));
            }
        }
    }

    clearForm() {
        this.myForm.reset();
        this.structureArray.clear();
        this.editId = 0;
    }

    selectRecord(item: ICodeStructure) {
        this.clearForm();

        this.editId = item.cfG_CodeStructure_Id;
        this.cfG_CodesList_Id.setValue(item.cfG_CodesList_Id);
        this.description.setValue(item.title);
        this.lookup_Id.setValue(item.lookup_Id);
        this.levelsNumber.setValue(item.levelsNumber);

        this.levelChange();
        window.setTimeout(() => {
            this.structureArray.setValue(JSON.parse(item.structure));
        }, 313);

    }

    async saveForm() {
         ;
        this.loading = true;
        let formData = this.myForm.value;
        formData.structure = JSON.stringify(this.structureArray.value);
        if (this.editId == 0) {
            let resp = await this._codeListService.request({
                action: this._codeListService.actions.CreateCodeStructure,
                method: ApiMethods.post,
                body: formData
            });
            this.loading = false;
            if (resp.succeed) {
                //............
                this.getStructureList();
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
            formData.cfG_CodeStructure_Id = this.editId;
            let resp = await this._codeListService.request({
                action: this._codeListService.actions.UpdateCodeStructure,
                method: ApiMethods.put,
                body: formData
            });
            this.loading = false;
            if (resp.succeed) {
                //............
                this.getStructureList();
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

    async deleteRow(id: number) {
        this.loading = true;

        let resp = await this._codeListService.request({
            action: this._codeListService.actions.DeleteCodeStructure,
            method: ApiMethods.delete,
            query: this._codeListService.encodeQueryData({ cfG_CodeStructure_Id: id })
        });
        this.loading = false;
        if (resp.succeed) {
            this.getStructureList();
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
                this._messageBox.error(resp.message);
            }
        }
    }
    async activeRow(id: number) {
        this.loading = true;

        let resp = await this._codeListService.request({
            action: this._codeListService.actions.ActivateCodeStructure,
            method: ApiMethods.put,
            query: this._codeListService.encodeQueryData({ cfG_CodeStructure_Id: id })
        });
        this.loading = false;
        if (resp.succeed) {
            this.getStructureList();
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