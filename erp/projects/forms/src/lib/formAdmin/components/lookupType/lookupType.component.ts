import { Component } from '@angular/core';
import { FormAdminService } from '../../services/form-admin.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FormsHttpService } from 'common-services';
import { ApiMethods, LanguageService } from 'common-services'
import { LookupsService } from 'common-services';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { globalization } from 'common-services'

@Component({
  selector: 'lookupType',
  templateUrl: './lookupType.component.html',
  styleUrls: ['./lookupType.component.scss'],
  standalone: false
})
export class LookupTypeComponent {
  g = globalization;
  constructor(
    private _LookupsService: LookupsService,
    private nzMessageService: NzMessageService,
    private _formsService: FormsHttpService, public _language: LanguageService
  ) { }
  ngOnInit(): void {
    this.getData();
  }
  lookupTypeModalVisible = false;
  lookupModalVisible = false;
  listLookupType: any;
  Lookup: any;
  lookupType: any;
  LookupListFormControl: FormControl = new FormControl('-');
  LookupList: any;
  isEdit: boolean = false;
  showValidationErrors:boolean=false;
  lookupTypeForm = new FormGroup({
    id: new FormControl(0),
    code: new FormControl<string>('', [
            Validators.required
        ]),
    title: new FormControl<string>('', [
            Validators.required
        ]),
  });
  lookupForm = new FormGroup({
    id: new FormControl(0),
    lookupTypeId: new FormControl(0),
    priority: new FormControl<number>(0, [
            Validators.required
        ]),
    isDefault: new FormControl(false),
    title: new FormControl<string>('', [
            Validators.required
        ]),
    parentId: new FormControl(''),
  });
  showModalAdd(): void {
    this.lookupTypeModalVisible = true;
    this.lookupTypeForm.reset({ id: 0 });
    this.isEdit = false;
  }
  showModalEdit(): void {
    this.lookupTypeForm.controls['id'].setValue(this.lookupType.id);
    this.lookupTypeForm.controls['code'].setValue(this.lookupType.code);
    this.lookupTypeForm.controls['title'].setValue(this.lookupType.title);
    this.lookupTypeModalVisible = true;
    this.isEdit = true;
  }
  async getData() {
    let resp = await this._LookupsService
      .request({
        action: this._LookupsService.actions.getAllLookups,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({}),
      });
    if (resp.succeed) {
      this.listLookupType = resp.data;
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  buildLookupTree(data) {
    const lookupMap = new Map();
     
    data.forEach((lookupType) => {
      lookupType.lookups.sort((a, b) => a.priority - b.priority);
    });

    data.forEach((lookupType) => {
      lookupType.lookups.forEach((lookup) => {
        lookupMap.set(lookup.id, lookup);
      });
    });

    data.forEach((lookupType) => {
      const lookupsToKeep = [];

      lookupType.lookups.forEach((lookup) => {
        if (lookup.parentId !== null && lookupMap.has(lookup.parentId)) {
          const parent = lookupMap.get(lookup.parentId);
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(lookup);
        } else {
          lookupsToKeep.push(lookup);
        }
      });
      lookupType.lookups = lookupsToKeep;
    });

    return data;
  }

 changeTable(data: any) {
  if (data == '-') {
    this.LookupList = [...[]];
  } else {
    // Sort by priority in ascending order
    const sortedLookups = data.lookups.sort((a: any, b: any) => a.priority - b.priority);
    this.LookupList = [...sortedLookups];
    this.lookupType = data;
  }
}
  modalClose() {
    this.lookupTypeModalVisible = false;
    this.showValidationErrors=false;
  }
  modalLoockupClose() {
    this.lookupModalVisible = false;
  }
  async saveLookupType() {
    this.showValidationErrors = this.lookupTypeForm.invalid;
    if(this.lookupTypeForm.invalid){
      return
    }
    var model = this.lookupTypeForm.value;
    let resp = await this._LookupsService
      .request({
        action: this._LookupsService.actions.savelookupType,
        method: ApiMethods.post,
        body: model,
      });
    if (resp.succeed) {
      this.nzMessageService.success(this.g[this._language.lang][resp.message]);
      this.lookupTypeModalVisible = false;

      if (resp.data != true) {
        this.listLookupType.push(resp.data);
      } else {
        var filter = this.listLookupType.filter((t) => t.id == model.id);
        filter.title = model.title;
        filter.code = model.code;
        this.listLookupType = this.listLookupType.filter(
          (t) => t.id != model.id
        );
        this.listLookupType.push(filter);
        this.LookupListFormControl.setValue(filter);
      }
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  async deleteRow(id: number) {
    let resp = await this._LookupsService
      .request({
        action: this._LookupsService.actions.deleteLookup,
        method: ApiMethods.delete,
        query: this._formsService.encodeQueryData({ id: id }),
      });
    if (resp.succeed) {
      //const removed = this.LookupList.splice(index, 1);
      this.getData();
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  showModalAddLookup(): void {
    this.lookupModalVisible = true;
    this.lookupForm.reset({ id: 0 });
    this.lookupForm.controls['lookupTypeId'].setValue(this.lookupType.id);
    this.isEdit = false;
    this.Lookup = this.listLookupType.filter((t) => t.id == this.lookupType.id);
    this.Lookup = this.Lookup[0].lookups ? this.Lookup[0].lookups : null;
  }
  showModalEditLookup(data: any): void {
    this.Lookup = this.listLookupType.filter((t) => t.id == data.lookupTypeId);
    this.Lookup = this.Lookup[0].lookups ? this.Lookup[0].lookups : null;
    this.lookupForm.controls['id'].setValue(data.id);
    this.lookupForm.controls['isDefault'].setValue(data.isDefault);
    this.lookupForm.controls['priority'].setValue(data.priority);
    this.lookupForm.controls['title'].setValue(data.title);
    this.lookupForm.controls['lookupTypeId'].setValue(data.lookupTypeId);
    this.lookupForm.controls['parentId'].setValue(data.parentId);
    this.lookupModalVisible = true;
    this.isEdit = true;
  }
  async saveLookup() {
     this.showValidationErrors = this.lookupForm.invalid;
    if(this.lookupForm.invalid){
      return
    }
    var model = this.lookupForm.value;
    let resp = await this._LookupsService
      .request({
        action: this._LookupsService.actions.saveLookup,
        method: ApiMethods.post,
        body: model,
      });
    if (resp.succeed) {
      this.nzMessageService.success(this.g[this._language.lang][resp.message]);
      this.lookupModalVisible = false;
      if (resp.data != true) {
        const target = this.listLookupType.find(
          (item) => item.id === model.lookupTypeId
        );
        if (target) {
          // Add resp.data to LookupList
          target.lookups.push(resp.data);
          this.changeTable('-');
          this.changeTable(target);
        }
      } else {
        this.LookupList = this.LookupList.filter((t) => t.id != model.id);
        this.LookupList.push(model);
      }
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  reset() {
    this.getData();
    this.listLookupType = [];
    this.LookupList = [];
  }
  
}
