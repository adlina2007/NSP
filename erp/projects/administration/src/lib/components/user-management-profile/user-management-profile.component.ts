import { Component } from '@angular/core';

@Component({
  selector: 'app-user-management-profile',
  standalone: true,
  imports: [],
  templateUrl: './user-management-profile.component.html',
  styleUrl: './user-management-profile.component.css'
})
export class UserManagementProfileComponent {
  destroyModal(cancel: boolean) {
    // this.#modal.destroy(cancel ? null : this.nzModalData);
  }

  save() {
    // if (this.password.value != this.confirmationPassword.value) {
    //   this.nzMessageService.warning( this.g[this._language.lang].passwordConfirmationMustBeSame);
    //   return;
    // }
    // if (this.myForm.valid) {
    //   this.register();
    // }
  }

  register() {
    // let resp = await this._Auth.request({
    //   action: this.nzModalData.type == 'add'? this._Auth.actions.register: this._Auth.actions.updateUser,
    //   method: ApiMethods.post,
    //   body: this.myForm.getRawValue()
    // });
    //   if (resp.succeed) {
    //     this.destroyModal(false);
    //   }
    //   else {
    //     this.nzMessageService.error( this.g[this._language.lang][resp.message));
    //   }
    // });
  }
}

