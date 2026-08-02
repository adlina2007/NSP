
import { Component, OnInit, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IRoleListModel } from 'shareAdminAuthDashboard';
import { IUserListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
    selector: 'role-users',
    templateUrl: 'role-users.component.html',
    styleUrls: ['role-users.component.scss'],
    standalone:false
})

export class RoleUsersComponent implements OnInit {
    readonly #modal = inject(NzModalRef);
    readonly nzModalData: { role: IRoleListModel } = inject(NZ_MODAL_DATA);
    allRoles: IRoleListModel[] = [];
    dataSource: any[] = [];
    g = globalization;
    constructor(private nzMessageService: NzMessageService, private _Auth: LoginRegisterService
        , public _language: LanguageService
    ) { }

    ngOnInit() {
        this.getAllUsersRole();
    }

    async getAllUsersRole() {
          
        let resp = await this._Auth.request({
            action: this._Auth.actions.getRoleUser,
            method: ApiMethods.get,
            query: this._Auth.encodeQueryData({ roleId: this.nzModalData.role.id })
        });
            this.dataSource = resp.data;
    }


    destroyModal(cancel: boolean) {
        this.#modal.destroy(cancel ? null : this.nzModalData);
    }

    save() {
        //          
    }

    async deleteRole(user: IUserListModel) { 
        let resp = await this._Auth.request({
            action: this._Auth.actions.removeUserFromRoles,
            method: ApiMethods.post,
            body: {
                Username: user.userName,
                RoleId: this.nzModalData.role.id
            }
        });
            this.destroyModal(false);
    }
}