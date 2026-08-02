export interface IRoleListModel {
  parentId: string;
  id: string;
  roleName: string;
  localizedName: string;
  userFullName?: string;
  checked?: boolean;
  isDefault?:boolean;
}
export interface IGroupListModel {
  id: string;
  name: string;
  localizedName: string;
  checked?: boolean;
}
export interface IGroupListModel {
  parentId: string;
  id: string;
  groupName: string;
  localizedName: string;
  userFullName?: string;
  checked?: boolean;
}

export const RoleListTitles = [
  { name: 'roleName', displayName: 'postCode', type: 'string', i: 0 },
  { name: 'localizedName', displayName: 'postTitle', type: 'string', i: 1 },
  { name: 'fatherName', displayName: 'fatherName', type: 'string', i: 2 },
  { name: 'unifiCode', displayName: 'UnifiCode', type: 'string', i: 3 },
  { name: 'actions', displayName: 'operation', type: 'action', i: 4 },
]

export interface IUserRolesModel {
  id: string,
  roleName?: string,
  checked: boolean,
  localizedName?: string,
  isDefault?:boolean,
}
export interface IGroupModel {
  id: string,
  name?: string,
  checked: boolean,
  localizedName?: string,
}
export interface IClaimModel {
  id: number,
  type: string,
  value: string,
  title: string,
  clientId: number,
  checked: boolean,
  children: IClaimModel[]
}

export interface IRoleClaimModel {
  id: number,
  roleId: string,
  claimType: string,
  claimValue: string,
  checked: boolean
}

export interface IGroupClaimModel {
  id: number,
  groupId: string,
  claimType: string,
  claimValue: string,
  checked: boolean
}

export interface IGroups {
  id: number;
  name: string;
  checked: boolean;
}