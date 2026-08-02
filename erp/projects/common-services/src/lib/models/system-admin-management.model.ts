
export interface IRoleListModel {
  parentId: string;
  id: string;
  roleName: string;
  localizedName: string;
}

export interface IGroupListModel {
  id: string;
  name: string;
}

export const GroupListTitles = [
  { name: 'Name', displayName:'groupTitle', type: 'string' },
  { name: 'actions', displayName:'operation', type: 'action' },
  //  { name: 'Name', displayName:'Group Title', type: 'string' },
  // { name: 'actions', displayName:'Operation', type: 'action' },
]

export interface IGroupRolesModel {
  id: string,
  roleName: string,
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