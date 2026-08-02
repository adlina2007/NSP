export interface IRoleListModel {
  parentId: string;
  id: string;
  roleName: string;
  localizedName: string;
}

export interface IUserListModel {
  parentId: string;
  id: string;
  userName: string;
  localizedName: string;
}


export interface IGroupListModel {
  id: string;
  name: string;
  code: string;
  unifiCode: string;
}

export const GroupListTitles = [
  { name: 'Name', displayName: 'groupTitle', type: 'Name', i: 0 },
  { name: 'Code', displayName: 'code', type: 'Code', i: 1 },
  { name: 'UnifiCode', displayName: 'UnifiCode', type: 'UnifiCode', i: 2 },
  { name: 'actions', displayName: 'operation', type: 'action', i: 3 },
]

export interface IGroupRolesModel {
  id: string,
  roleName: string,
  checked: boolean
}

export interface IGroupUsersModel {
  id: string,
  userName: string,
  checked: boolean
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

export interface IGroupClaimModel {
  id: number,
  roleId: string,
  claimType: string,
  claimValue: string,
  checked: boolean
}

export interface IGroups {
  id: number;
  name: string;
  checked: boolean;
}