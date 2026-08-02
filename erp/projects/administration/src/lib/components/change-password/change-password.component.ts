
import { Component, OnInit, inject } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IUserListModel } from 'shareAdminAuthDashboard';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
    selector: 'change-password',
    templateUrl: 'change-password.component.html',
    standalone: false
})

export class ChangePasswordComponent implements OnInit {
    readonly #modal = inject(NzModalRef);
    readonly nzModalData: { user: IUserListModel,IsFromProfile:boolean } = inject(NZ_MODAL_DATA);

    currentPassword: FormControl = new FormControl('', []);
    userName: FormControl = new FormControl('', [Validators.required]);
    newPassword: FormControl = new FormControl('', [Validators.required]);
    confirmationPassword: FormControl = new FormControl('');

    myForm: FormGroup = new FormGroup({
        userName: this.userName,
        currentPassword:this.currentPassword,
        newPassword: this.newPassword,
        confirmationPassword: this.confirmationPassword
    });
    g = globalization;
    constructor(
        private nzMessageService: NzMessageService
        , private _Auth: LoginRegisterService
        , public _language: LanguageService
    ) { }

    ngOnInit() {
        this.userName.setValue(this.nzModalData.user.userName);
    }

    destroyModal(cancel: boolean) {
        this.#modal.destroy(cancel ? null : this.nzModalData);
    }

    async save() {
        if (this.myForm.invalid) {
            this.nzMessageService.warning(this.g[this._language.lang].requiredValuesNotFilledCorrectly);
            return;
        }
        //  
        let resp = await this._Auth.request({
            action:this.nzModalData.IsFromProfile?this._Auth.actions.changePasswordUser :'Administrator/'+ this._Auth.actions.changePassword,
            method: ApiMethods.post,
            body: this.myForm.value
        });
        if (resp.succeed) {
            this.nzMessageService.success(this.g[this._language.lang].passwordSuccessfullyChanged);
            this.destroyModal(false);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this.nzMessageService.error(this.g[this._language.lang][resp.message]);
            }
            else if (resp.message.substring(0, 3) == '') {
                this.nzMessageService.success(this.g[this._language.lang].ErrorMessage);
                    }
            else {
                this.nzMessageService.info(resp.message);
            }
        }
    }
}