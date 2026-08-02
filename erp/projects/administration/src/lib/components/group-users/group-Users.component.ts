import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';
import { IGroupListModel, IGroupUsersModel, IUserListModel } from '../../models/system-admin-group-management.model';

@Component({
    selector: 'app-group-users',
    templateUrl: './group-users.component.html',
    standalone: false
})
export class GroupUsersComponent {
    readonly #modal = inject(NzModalRef);
    readonly nzModalData: {
        group: IGroupListModel
    } = inject(NZ_MODAL_DATA);
    allusers: IUserListModel[] = [];
    dataSource: IGroupUsersModel[] = [];
    gropusers: string[] = [];
    loading: boolean = false;

    isBranch: boolean = false;
    isProject: boolean = false;

    selecteduser: string = '';
    branches: any[] = [];
    projects: any[] = [];

    users: FormControl = new FormControl([]);
    branch: FormControl = new FormControl(0);
    project: FormControl = new FormControl();

    myForm: FormGroup = new FormGroup({
        branch: this.branch,
        project: this.project,
        users: this.users
    });
    g = globalization;
    constructor(
        private nzMessageService: NzMessageService
        , private _Auth: LoginRegisterService
        , public _language: LanguageService
    ) { }

    ngOnInit(): void {
        //   
        this.getAllusers();
    }

    async getAllusers() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllUsers,
            method: ApiMethods.get,
            query: this._Auth.encodeQueryData({ phrase: '' })
        });
        this.allusers = resp.data;
        this.getGroupusers();
    }

    async getGroupusers() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getGroupUsers,
            method: ApiMethods.post,
            body: {
                GroupId: this.nzModalData.group.id
            }
        });
       // this.gropusers = resp.data;
              
        // for (const user of this.allusers) {
        //     this.dataSource.push({
        //         id: user.id,
        //         userName: user.userName,
        //         checked: this.gropusers.findIndex(x => x == user.userName) > -1
        //     });
        // }
        this.dataSource =resp.data;
    }

    destroyModal(cancel: boolean) {
        this.#modal.destroy(cancel ? null : this.nzModalData);
    }

    async save() {
        this.loading = true;
        let resp = await this._Auth.request({
            action: this._Auth.actions.saveGroupUsers,
            method: ApiMethods.post,
            body: {
                GroupName: this.nzModalData.group.name,
                users: this.dataSource
            }
        });
        this.loading = false;
        if (resp.message.substring(0, 3) == 'msg') {
            this.nzMessageService.info(this.g[this._language.lang][resp.message]);
        } else {
            this.nzMessageService.info(resp.message);
        }
        this.destroyModal(false);
    }

    selectuserChange(user: IGroupUsersModel, e: any) {
        let useruser = this.dataSource.find(r => r.id == user.id);
        useruser.checked = e.target.checked;
    }

    userClick(user: IGroupUsersModel, e: any) {
        e.preventDefault();
        e.stopPropagation();
        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }
        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');
        this.selecteduser = user.id;
    }
}
