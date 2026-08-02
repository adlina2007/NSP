import { globalization } from 'common-services';

export class GridOptions {
    pageIndex: number;
    pageSize: number;
    sortField?: string | null;
    sortOrder?: number | null;
    filters?: Array<{ key: string; value: string }>;
}

export interface IGridColumns {
    readonly displayName: string;
    readonly name: string;
    readonly width?: string;
    readonly nzLeft?: boolean;
    readonly nzRight?: boolean;
}

export interface IUserManagementModel {
}

export class UserManagementModel implements IUserManagementModel {
}

export interface IUsersRespMdl {
    users: IUsers | string;
}

export interface IUsers {
    mobile: string;
    name: string;
    lastName: string;
    id: number;
    roles: IUserRolse[];
    email: string;
    company: string;
    isActive: boolean;
    isDelete: boolean;
    ncode: string;
    userType: number;
    userTypeName: string;
}

export interface IUserRolse {
    GroupId: number;
    GroupLName: string;
    GroupName: string;
    RoleId: number;
    RoleLName: string;
    RoleName: string;
}

export interface IPermissionsRespMdl {
    permission: IPermission[] | string;
}

export interface IPermission {
    Id: number;
    IsActive: boolean;
    Title: string;
    roles: IRole[]
}

export interface IRole {
    RoleId: number;
    RoleLName: string;
    RoleName: string;
}

export interface IEditUserReqMdl {
}

export interface IEditUserRespMdl {
}

export interface IAssignRoleReqMdl {
    user_id: string;
    access: string;
}

export interface IAddUserReqMdl {
    cell: string;
    name: string;
    username: string;
    ncode: string;
    email: string;
    company: string;
    isActive: boolean;
    id?: string;
}

export interface IUMembersReqMdl {
    member_type: string;
    name: string;
    status: string;
    ename: string;
}

export class UMembersReqMdl implements IUMembersReqMdl {
    member_type = null;
    name = null;
    status = null;
    ename = null;
}

export interface IUMembersRespMdl {
    data: IUMembersList[] | string;
}

export interface IUMembersList {
    Id: number;
    Name: string;
    EName: string;
    IsActive: boolean;
    IsDelete: boolean;
    ModifiedOn: string;

    MemberType: number;
    MemberTypeName?: string;

    CreatedOn: string;

    Status: number;
    StatusName?: string;

    IsMgmt: boolean;
}

export interface ICompanies {
    ORG_Company_Id: number;
    MDM_lookup_Id: string;
    SelfId: string;
    Code: string;
    TotalCode: string;
    Title: string;
}

export const CompanyColumns: readonly IGridColumns[] = [    
    { name: 'Name', displayName: 'name' , width: '160px' },
    { name: 'EName', displayName: 'name' + ' ' + 'latin' , width: '160px' },
    { name: 'MemberTypeName', displayName: 'type'+' '+ 'company', width: '120px' },
    { name: 'StatusName', displayName: 'status' , width: '120px' },
    { name: 'Actions', displayName: 'operation', width: '200px' }
];

export const CompanyStatus = [
     'completed', // 0=>1
     'getServiceSettings',// 1 => 2
     'accessActions', // 2 => 3
     'addProducts', // 3 => 4
     'definitionContract', // 4 => 5
     'userDefinition', // 5 => 6
     'ProfileCompletion'
]
