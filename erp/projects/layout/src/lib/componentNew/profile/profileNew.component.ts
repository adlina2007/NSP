import { Component, OnInit } from '@angular/core';
import {
  ApiMethods, environment, globalization, IDBCoreTablesService, IIndexedDbRecordModel, indexedDbDataStatus, LanguageService, StorageService, TestService,
  //IDBService, 
  IUserDetail, IUserRole
} from 'common-services';
import { NzModalService } from 'ng-zorro-antd/modal';
import { EditProfileNewComponent } from '../edit-profile/edit-profileNew.component';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ChangePasswordComponent } from 'administration';
import { NzMessageService } from 'ng-zorro-antd/message';
@Component({
  selector: 'profileNew',
  styleUrl: 'profileNew.component.scss',
  templateUrl: 'profileNew.component.html',
  standalone: false
})

export class ProfileNewComponent implements OnInit {
  g = globalization;
  DefaultUserRole: string = "";
  userRoles: IUserRole[] = [];
  userRolesShow: IUserRole[] = [];
  parentRoleId: string;
  imgSrc: string = '/assets/icons/logo.png';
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
  constructor(
    private _Storage: StorageService
    , private _idbCoreTable: IDBCoreTablesService
    //, private _idb: IDBService
    , private _modal: NzModalService
    , public _language: LanguageService
    , private _test: TestService
    , private _Auth: LoginRegisterService
    , private nzMessageService: NzMessageService
  ) { }
  ngOnInit() { 
    this.getMyProfile();
  }
  async changeRole(roleId) {

    //cal change role API
    //read refreshToken
    let profile = JSON.parse(this._Storage.read('profile'));
    let refreshTocken = profile?.refreshToken;

    let resp = await this._Auth.request({
      action: this._Auth.actions.ChangeCurrentRole,
      method: ApiMethods.post,
      body: {
        UserId: this.profileInfo.id,
        NewRole: roleId,
        ClientId: environment.clientId,
        ClientSecret: environment.clientSecret,
        RefreshToken: refreshTocken,
      }
    });

    if (resp.succeed) {
      //refreshPage
      // window.localStorage.setItem('accessToken', resp.data.accessToken);
      // window.localStorage.setItem('expireDate', resp.data.ExpireDate);
      // window.localStorage.setItem('refreshToken', resp.data.refreshToken);
      this._Storage.save(JSON.stringify(resp.data), 'profile');
      window.location.reload();
    }
    else {
      if (resp.message.substring(0, 3) == 'msg')
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      else
        this.nzMessageService.error(resp.message);
    }
  }
  removeTempDb() {
    //this._idb.dropDatabaseWithName('myDb1').then(() => {
    this._idbCoreTable.dropDatabaseWithName('myDb2').then(() => {
      window.caches.keys().then(names => {
        for (const n of names) {
          caches.delete(n);
        }
        window.localStorage.removeItem('settings');
        window.setTimeout(() => {
          window.location.reload();
        }, 500);
      });
    });
    //});
  }
  async getMyProfile() { 
    let _ = await this._test.serverHeartbit(environment.loginPath);
    if (_) {
      let resp = await this._Auth.request({
        action: 'myProfile',
        method: ApiMethods.get
      }); 
      if (resp.succeed) {
        //get Roles 
        let respRole = await this._Auth.request({
          action: 'GetMyRoles',
          method: ApiMethods.get,
          body: { UserName: resp.data.userName }
        }); 
        if (respRole.succeed) {
          this.userRoles = respRole.data as IUserRole[]
          respRole.data.forEach((item) => {
            if (item.isDefualtRole == true) { this.DefaultUserRole = item.localName; }
            this.userRolesShow.push(item);
          });

          if (this.DefaultUserRole == '') { this.DefaultUserRole = respRole.data[0].localName }
        }

        this.profileInfo = resp.data as IUserDetail;
        if (this.profileInfo?.imageUrl) {
          this.imgSrc = this.profileInfo.imageUrl;
        }
        this.profileInfo.userRoles = this.userRoles.filter(r => r.isDefualtRole).map(r => r.localName);
        this.profileInfo.userRolesId = this.userRoles.filter(r => r.isDefualtRole).map(r => r.roleName);
         
        let currentProfile = JSON.parse(await this._idbCoreTable.readData('Profile'));
        if (currentProfile && currentProfile.length > 0) {
          await this._idbCoreTable.truncate('Profile');
        }
         
        this._idbCoreTable.addData('Profile', { jsonData: JSON.stringify(this.profileInfo), status: indexedDbDataStatus.stable });
        this.parentRoleId = this.profileInfo.parentRoleId;
      } else {
        let currentProfile = JSON.parse(await this._idbCoreTable.readData('Profile')) as IIndexedDbRecordModel[];
        if (currentProfile && currentProfile.length > 0) {
          this.profileInfo = JSON.parse(currentProfile[0].jsonData);
        }
      }
    }
  }
  openChangePassword() {
    this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChangePasswordComponent,
      nzData: {
        user: this.profileInfo,
        IsFromProfile: true,
      },
      nzTitle: `${this.profileInfo.firstName} ${this.profileInfo.lastName}`,// `${this.globalizationGetter('changePassword')} ${this.profileInfo.firstName} ${this.profileInfo.lastName}`,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });
  }
  logout() {
    this._Storage.remove('profile');
    this._idbCoreTable.remove('Permissions');
    this._idbCoreTable.remove('Profile');
    //this._idb.dropDatabaseWithName('myDb1');
    this._idbCoreTable.dropDatabaseWithName('myDb2');
    console.log('logout success');
    window.location.replace('/');
  }
  editProfile() {
    //show a moudal for change name family and phone number

    this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzWidth: '80%',
      nzContent: EditProfileNewComponent,
      nzData: {
        user: this.profileInfo
      },
      nzTitle: `${this.g[this._language.lang].editProfile} ${this.profileInfo.firstName} ${this.profileInfo.lastName}`,
      nzWrapClassName: 'user_roles_crud_modal_page',
    });
  }
}