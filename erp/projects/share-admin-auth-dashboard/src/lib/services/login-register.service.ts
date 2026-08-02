import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';
import { environment } from 'common-services';

const actions = {
  myProfile: 'MyProfile',
  UpdateUserProfile: 'UpdateUserProfile',
  AssignUserToRole: 'Administrator/AssignUserToRole',
  ChangeDefaultRole: 'ChangeDefaultRole',
  ChangeCurrentRole: 'ChangeCurrentRole',
  //** */
  getAllRoles: 'Administrator/GetAllRoles',
  getRoleListOnly: 'Administrator/GetRoleListOnly',
  GetUnAssignRoles: 'Administrator/GetUnAssignRoles',
  login: 'Signin',
  getMyRoles: 'GetMyRoles',
  getMyClaims: 'GetMyClaims',
  register: 'Signup',
  updateUser: 'Administrator/UpdateUser',
  deleteUser: 'Administrator/DeleteUser',
  getCurrentUserAccessLevels: 'GetCurrentUserAccessLevels',
  getAccessLevels: 'getAccessLevels',
  getAllUserClaims: 'Administrator/GetAllUserClaims',
  getAllRoleClaims: 'Administrator/GetAllRoleClaims',
  addUserRoles: 'Administrator/AddUserToRoles',
  saveUserRoles: 'Administrator/SaveUserRoles',
  saveGroupRoles: 'Administrator/SaveGroupRoles',
  saveGroupUsers: 'Administrator/SaveGroupUsers',
  getUserRoles: 'Administrator/GetUserRoles',
  getGroupRoles: 'Administrator/GetGroupRoles',
  getGroupUsers: 'Administrator/GetGroupUsers',
  verifyClientByAdmin: 'Administrator/VerifyClientByAdmin',
  deactivateUser: 'Administrator/DeactivateUser',
  removeUserFromRoles: 'Administrator/UnAssignUserFromRole',
  changePassword: 'ChangePassword',
  changePasswordUser: 'ChangePasswordUser',
  getAllUsers: 'Administrator/GetAllUsers',
  getRoleUser: 'Administrator/GetRoleUser',
  getAllUsersForAll: 'GetAllUsersForAll',

  getAllGroups: 'Administrator/GetAllGroups',
  addRole: 'Administrator/AddRole',
  editRole: 'Administrator/EditRole',
  addGroup: 'Administrator/AddGroup',
  editGroup: 'Administrator/EditGroup',
  deleteRole: 'Administrator/DeleteRole',
  deleteGroup: 'Administrator/DeleteGroup',
  deleteCompanies: 'Administrator/DeleteCompanies',
  updeteCompanies: 'Administrator/EditCompanie',
  addCompanies: 'Administrator/AddCompanie',
  getAllClaims: 'Administrator/GetAllClaims',
  addRoleClaims: 'Administrator/AddRoleClaims',
  getRoleClaims: 'Administrator/GetRoleClaims',
  getGroups: 'Administrator/GetGroups',
  addRoleGroups: 'Administrator/AddRoleGroups',
  getCompanies: 'GetCompanies',
  getSignecher: 'GetSignecher',

  getGroupClaims: 'Administrator/getGroupClaims',
  addGroupClaims: 'Administrator/addGroupClaims',

  UnLockUser: 'Administrator/UnlockUser',
}

@Injectable()
export class LoginRegisterService extends BaseService {
  actions = actions;

  constructor() {
    super();
    this.baseUrl = environment.loginPath;
    this.name = 'Account';
  }
}
