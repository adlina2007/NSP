import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IUserListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { globalization, ApiMethods, LanguageService ,IUserDetail} from 'common-services';

@Component({
  selector: 'lib-edit-profileNew',
  templateUrl: './edit-profileNew.component.html',
  standalone: false,
})
export class EditProfileNewComponent implements OnInit {
  g = globalization;
  readonly #modal = inject(NzModalRef);
  readonly nzModalData: { type: string, user: IUserListModel } = inject(NZ_MODAL_DATA);

  imgSrc: string = "../../../assets/image/profile3.png";
  firstname: FormControl = new FormControl(this.nzModalData.user.firstname, [Validators.required]);
  lastname: FormControl = new FormControl(this.nzModalData.user.lastname, [Validators.required]);
  phoneNumber: FormControl = new FormControl(this.nzModalData.user.phoneNumber, []);
  imageUrl: FormControl = new FormControl(this.nzModalData.user.imageUrl, []);
  myForm: FormGroup = new FormGroup({
    firstname: this.firstname,
    lastname: this.lastname,
    phoneNumber: this.phoneNumber,
    ImageUrl: this.imageUrl
  });
  profileInfo: IUserDetail = {
    branchId: 0,
    email: '',
    firstName: '',
    id: '',
    imageUrl: '',
    lastName: '',
    phoneNumber: '',
    userName: '',
    userRoles: [],
    userRolesId: [],
    parentRoleId: '',
    userGroupsId: ''
  };
  constructor(private nzMessageService: NzMessageService
    , private _Auth: LoginRegisterService
    , public _language: LanguageService
  ) { }

  ngOnInit(): void {
    //get info from indexdb or .. for show in textboxes
    this.getMyProfile();
  }
  async getMyProfile() {
    let resp = await this._Auth.request({
      action: 'myProfile',
      method: ApiMethods.get
    });

    if (resp.succeed) {
      this.profileInfo = resp.data as IUserDetail;
      //this.myForm.setValue(this.profileInfo);
      this.firstname.setValue(this.profileInfo.firstName);
      this.lastname.setValue(this.profileInfo.lastName);
      this.phoneNumber.setValue(this.profileInfo.phoneNumber);
      this.imageUrl.setValue(this.profileInfo.imageUrl);
      if (this.profileInfo.imageUrl) {
        this.imgSrc = this.profileInfo.imageUrl;
      }
    }
  }
  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }
  save() {
    //   
    if (this.myForm.valid) {
      this.register();
    }
  }
  handleChangeUploder(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();
    const maxSizeInBytes = 500 * 1024;
    if (file.size > maxSizeInBytes) {
      this.nzMessageService.error(this.g[this._language.lang].bad)
      return;
    }

    reader.onload = () => {
      const base64String = reader.result?.toString().split(',')[1];
      // Prepend the header (here using file.type to support other image types as well)
      this.imgSrc = `data:${file.type};base64,${base64String}`;
    };

    reader.readAsDataURL(file);
  }
  async register() {
    if (this.imgSrc != "../../../assets/image/profile3.png" || !this.imgSrc) {
      this.imageUrl.setValue(this.imgSrc);
    }
    let resp = await this._Auth.request({
      action: this._Auth.actions.UpdateUserProfile,
      method: ApiMethods.post,
      body: this.myForm.getRawValue()
    });

    if (resp.succeed) {

      //refreshPage
      window.location.reload();
      this.destroyModal(false);
    }
    else {
      if (resp.message.substring(0, 3) == 'msg')
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      else
        this.nzMessageService.error(resp.message);
    }
  }
}
