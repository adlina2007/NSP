
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';
import { environment } from 'common-services';

const actions = {
  myProfile: 'MyProfile', 
  UpdateUserProfile: 'UpdateUserProfile',
  getSignecher:'getSignecher',
  getAllRoles:'Administrator/getAllRoles',
}

@Injectable()
export class LoginService extends BaseService {
  actions = actions;
  
  constructor() {
    super();
    this.baseUrl = environment.loginPath;
    this.name ='Account';
  }
}
