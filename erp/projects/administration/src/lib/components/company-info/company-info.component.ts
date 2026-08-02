import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { RoleManagementModalComponent } from '../role-management-modal/role-management-modal.component';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { CompanyListTitles } from '../../models/system-admin-company-model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { globalization } from 'common-services';
import { noneOf } from '@rxweb/reactive-form-validators';
import { ICompanyListModel } from '../../models/system-admin-company-model';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';

@Component({
  selector: 'companyInfo',
  templateUrl: './company-info.component.html',
  styleUrls: ['./company-info.component.scss'],
    standalone:false
})
export class CompanyInfoComponent {

  //dataSource: IRoleListModel[] = [];
  dataSource: any[] = [];
  isVisible: boolean = false;
  tableTitles = CompanyListTitles;

  g = globalization;
  title: string ;
  modal: import('ng-zorro-antd/modal').NzModalRef<RoleManagementModalComponent, any>;
  // readonly #modal = inject(NzModalRef);
  // readonly nzModalData: { type: string, company: ICompanyListModel } = inject(NZ_MODAL_DATA);

  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    id: new FormControl(''),
    ceoCell: new FormControl(''),
    ceoFirstName: new FormControl(''),
    ceoLastName: new FormControl(''),
    name: new FormControl('', [Validators.required]),
    registerNo: new FormControl(''),
    tellPhone: new FormControl(''),
    economicCode: new FormControl(''),
    nationalCode: new FormControl(''),
    ceoBirthday: new FormControl(''),
    address: new FormControl(''),
  });
  constructor(
    private nzModalService: NzModalService,
    private _Auth: LoginRegisterService,
    private _messageBox: NzMessageService
    , public _language: LanguageService
  ) {this.title = this.g[this._language.lang].addCompany; }
  destroyModal(cancel: boolean) {
    this.modal.destroy();
    //this.modal.destroy(cancel ? null : this.nzModalData);
  }
  showModal(type: 'add' | 'edit', data: any) {
    this.isVisible = true;
    if (data) {
      this.title = this.g[this._language.lang].editCompanyInformation;
      //   
      this.myForm.controls["id"].setValue(data.id);
      this.myForm.controls["ceoCell"].setValue(data.ceoCell);
      this.myForm.controls["ceoFirstName"].setValue(data.ceoFirstName);
      this.myForm.controls["ceoLastName"].setValue(data.ceoLastName);
      this.myForm.controls["registerNo"].setValue(data.registerNo);
      this.myForm.controls["tellPhone"].setValue(data.tellPhone);
      this.myForm.controls["economicCode"].setValue(data.economicCode);
      this.myForm.controls["nationalCode"].setValue(data.nationalCode);
      this.myForm.controls["ceoBirthday"].setValue(data.ceoBirthday);
      this.myForm.controls["address"].setValue(data.address);
      this.myForm.controls["name"].setValue(data.name);

    }
    else {
      this.title = this.g[this._language.lang].addCompany;
    }
  }

  ngOnInit(): void {
    this.getAllCompeny();
  }
  handleCancel() {
    this.isVisible = false;
    this.myForm.reset();
  }

  async getAllCompeny() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getCompanies,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({})
    });
      this.dataSource = resp.data;
  }

  async deleteRow(id: string, index: number) {
    let resp = await this._Auth.request({
      action: this._Auth.actions.deleteCompanies,
      method: ApiMethods.delete,
      query: this._Auth.encodeQueryData({ id: id })
    })
      ;
    if (resp.succeed == true) {
      this.getAllCompeny();
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.info(resp.message);
      }
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.info(resp.message);
      }
    }
  }
  async save() {
    if (this.myForm.valid) {
      var model = this.myForm.value;
      let resp = await this._Auth.request({
        action: model.id ? this._Auth.actions.updeteCompanies : this._Auth.actions.addCompanies,
        method: model.id ? ApiMethods.put : ApiMethods.post,
        query: this._Auth.encodeQueryData({}),
        body: model
      });
      if (resp.succeed == true) {
        if (resp.data == true) {
          this.getAllCompeny();
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.success(this.g[this._language.lang][resp.message]);
          } else { this._messageBox.success(resp.message); }
        }
        else {
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.error(this.g[this._language.lang][resp.message]);
          } else { this._messageBox.success(resp.message); }
        }
        this.isVisible = false;
      }
      else {
        if (resp.message.substring(0, 3) == 'msg') {
          this._messageBox.error(this.g[this._language.lang][resp.message]);
        } else { this._messageBox.success(resp.message); }
      }
    }
  }
}
