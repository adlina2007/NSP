import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { LoginRegisterService, IUserListModel, CategoriesService, UdtAdminService, FormAdminService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { ICompanies } from '../../models/user-management.model';
import { globalization } from 'common-services';
import { number } from 'mathjs';

@Component({
  selector: 'app-modal',
  templateUrl: './user-management-modal.component.html',
  styleUrls: ['./user-management-modal.component.scss'],
  standalone: false
})
export class UserManagementModalComponent implements OnInit {
  readonly #modal = inject(NzModalRef);
  loading: boolean = true;
  readonly nzModalData: { type: string, user: IUserListModel } = inject(NZ_MODAL_DATA);
  listTable: any;
  companies: ICompanies[] = [];
  categories: any;
  companyId: FormControl = new FormControl(this.nzModalData.user.companyId?.toString(), [Validators.required]);
  username: FormControl = new FormControl(this.nzModalData.user.userName, [Validators.required]);
  firstname: FormControl = new FormControl(this.nzModalData.user.firstname, [Validators.required]);
  lastname: FormControl = new FormControl(this.nzModalData.user.lastname, [Validators.required]);
  phoneNumber: FormControl = new FormControl(this.nzModalData.user.phoneNumber, []);
  password: FormControl = new FormControl('', []);
  signecher: FormControl = new FormControl(this.nzModalData.user.signecher, []);
  DefaultCategoriesId: FormControl = new FormControl(this.nzModalData.user.defaultCategoriesId, []);
  confirmationPassword: FormControl = new FormControl('', []);
  DefaultRout: FormControl = new FormControl('', []);
  linkTypeShow: FormControl = new FormControl('', []);
  showCol4One: boolean = false;
  showCol4Two: boolean = false;
  showCol4Three: boolean = false;
  imgText: string = '';
  img64: string;
  myForm: FormGroup = new FormGroup({
    companyId: this.companyId,
    username: this.username,
    firstname: this.firstname,
    lastname: this.lastname,
    phoneNumber: this.phoneNumber,
    password: this.password,
    signecher: this.signecher,
    DefaultCategoriesId: this.DefaultCategoriesId,
    DefaultRout: this.DefaultRout,
    confirmationPassword: this.confirmationPassword,
    linkTypeShow: this.linkTypeShow
  });
  linkType = [];
  g = globalization;
  constructor(private nzMessageService: NzMessageService, private _Auth: LoginRegisterService
    , private _categories: CategoriesService
    , public _language: LanguageService
    , private _forms: UdtAdminService,
    private _FormAdminService: FormAdminService
  ) {
    this.linkType.push(
      this.g[this._language.lang].none,
      this.g[this._language.lang].internalLink,
      this.g[this._language.lang].systemForm,
      this.g[this._language.lang].category,
    );
  }

  ngOnInit(): void {
    this.getCompanies();
    this.getCategories();
    if (this.nzModalData.type == 'edit') {
      this.username.disable();
      if (this.nzModalData.user.signecher) {
        this.img64 = this.nzModalData.user.signecher;
      }

    }
  }
  async getDataFormName() {
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getUdtTable,
      method: ApiMethods.get,
      query: this._FormAdminService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.listTable = resp.data;
      if (this.nzModalData.type == 'edit') {
        //bind link type
        //none
        if ((!this.nzModalData.user.defaultCategoriesId) && (!this.nzModalData.user.defaultRout)) {
          this.myForm.controls['linkTypeShow'].setValue(
            this.g[this._language.lang].none,
          );
          this.showCol4One = false;
          this.showCol4Two = false;
          this.showCol4Three = false;
          this.myForm.controls['DefaultRout'].setValue("");
          this.myForm.controls['DefaultCategoriesId'].setValue(null);
        }
        //category
       else if (!(!this.nzModalData.user.defaultCategoriesId)) {
          this.myForm.controls['linkTypeShow'].setValue(
            this.g[this._language.lang].category,
          );
          this.myForm.controls['DefaultCategoriesId'].setValue(number(this.nzModalData.user.defaultCategoriesId));
          this.showCol4One = false;
          this.showCol4Two = false;
          this.showCol4Three = true;
          this.myForm.controls['DefaultRout'].setValue("");
        }
        //forms
        else if (this.nzModalData.user.defaultRout?.includes('forms/')) {
          this.myForm.controls['linkTypeShow'].setValue(
            this.g[this._language.lang].systemForm,
          );
          this.myForm.controls['DefaultRout'].setValue(this.nzModalData.user.defaultRout);
          this.showCol4One = false;
          this.showCol4Two = true;
          this.showCol4Three = false;
          this.myForm.controls['DefaultCategoriesId'].setValue(null);
        }
        //internal link
        else {
          this.myForm.controls['linkTypeShow'].setValue(
            this.g[this._language.lang].internalLink,
          );
          this.myForm.controls['DefaultRout'].setValue(this.nzModalData.user.defaultRout);
          this.showCol4One = true;
          this.showCol4Two = false;
          this.showCol4Three = false;
          this.myForm.controls['DefaultCategoriesId'].setValue(null);
        } 
        //********* end */
         
        this.loading = false;
      } else { this.loading = false; }
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);this.loading = false;
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);this.loading = false;
    }

  }
  toggleCol4Visibility(event: any) {

    if (
      (this._language.lang == 'fa' && event == 'فرم سامانه') ||
      (this._language.lang == 'en' && event == 'systemForm')
    ) {
      this.showCol4One = false;
      this.showCol4Two = true;
      this.showCol4Three = false;
      this.myForm.controls['DefaultCategoriesId'].setValue(null);
    } if (
      (this._language.lang == 'fa' && event == 'دسته بندی') ||
      (this._language.lang == 'en' && event == 'category')
    ) {
      this.showCol4One = false;
      this.showCol4Two = false;
      this.showCol4Three = true;
      this.myForm.controls['DefaultRout'].setValue(null);
    } else if (
      (this._language.lang == 'fa' && event == 'لینک داخلی') ||
      (this._language.lang == 'en' && event == 'internalLink')
    ) {
      this.showCol4One = true;
      this.showCol4Two = false;
      this.showCol4Three = false;
      this.myForm.controls['DefaultCategoriesId'].setValue(null);
    }
    else if (
      (this._language.lang == 'fa' && event == 'هیچ کدام') ||
      (this._language.lang == 'en' && event == 'none')
    ) {
      this.showCol4One = false;
      this.showCol4Two = false;
      this.showCol4Three = false;
      this.myForm.controls['DefaultRout'].setValue(null);
      this.myForm.controls['DefaultCategoriesId'].setValue(null);
    }
  }
  async getCategories() {
    let resp = await this._categories.request({
      action: this._categories.actions.getAll,
      method: ApiMethods.post
    });
    if (resp.succeed) {
      this.categories = resp.data;
      this.getDataFormName();
    }
  }
  async getCompanies() {
    let resp = await this._forms.request({
      action: this._forms.actions.queryOnUdt,
      method: ApiMethods.post,
      body: { entityName: "core.ORG_Company", pageSize: 10, pageIndex: 0, sorts: [], allCols: true, hasChildren: false, filters: [] }
    });
    if (resp.succeed) {
      this.companies = JSON.parse(resp.data.list);

    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        console.error(this.g[this._language.lang][resp.message]);
      } else { console.error(resp.message); }

    }
  }
  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }
  save() {
    if (this.password.value != this.confirmationPassword.value) {

      this.nzMessageService.warning(this.g[this._language.lang].passwordConfirmationMustBeSame);
      return;
    }
    if (this.myForm.valid) {
      this.register();
    }
  }
  uploder(e) {
    if (e.target.files?.length > 0) {
      let file = e.target.files[0];
      if (file.size >= 1024 * 100) {
        this.nzMessageService.error(this.g[this._language.lang].fileSizeExceedsLimit)
        return;
      }
      const blob = new Blob([file], { type: 'image/png' });
      this.blobToBase64(blob)
        .then((base64String) => {
          const img = new Image();
          img.src = base64String as string;
          this.img64 = base64String as string;
          this.signecher.setValue(this.img64);
          this.imgText = img.outerHTML;
        })
        .catch(error => {
          console.error(this.g[this._language.lang].errorConvertingBlobBase64, error);
        });
    }
  }
  blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        // The result is in the format of "data:[<mediatype>];base64,[<data>]"  
        const base64String = reader.result; // This will be a base64 encoded string  
        resolve(base64String);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      // Read the blob as a Data URL (base64)  
      reader.readAsDataURL(blob);
    });
  }
  async register() {

    let resp = await this._Auth.request({
      action: this.nzModalData.type == 'add' ? this._Auth.actions.register : this._Auth.actions.updateUser,
      method: ApiMethods.post,
      body: this.myForm.getRawValue()
    });
    if (resp.succeed) {
      this.destroyModal(false);
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
}
