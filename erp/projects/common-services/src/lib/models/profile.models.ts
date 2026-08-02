
export interface IUserDetail {
    branchId: number;
    email: string;
    firstName: string;
    lastName: string;
    id: string;
    imageUrl: string;
    phoneNumber: string;
    userName: string;
    userRoles: any[];
    userRolesId: any[];
    parentRoleId:string;
    userGroupsId: string;
    
}
export interface IUserRole {
  id: string;
  roleName: string;
  localName: string;
  parentId: string;
  parentRoleName: string;
  isDefualtRole: string;
}