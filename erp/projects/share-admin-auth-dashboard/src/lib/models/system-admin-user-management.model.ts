export interface IUserListModel {
  id: string;
  userName: string;
  firstname: string;
  lastname: string;
  phoneNumber: string;
  password: string;
  confirmationPassword: string;
  roles: string;
  imageUrl: string;
  isActive: boolean;
  companyId?: number;
  signecher?: string;
  defaultCategoriesId?: string;
  defaultRout?: string;

  lockoutEnabled?: boolean;
}

export const UserListTitles = [
  { name: 'fullName', displayName: 'firstNameAndLastName', type: 'string', i: 0 },
  { name: 'userName', displayName: 'userName', type: 'string', i: 1 },
  { name: 'companyId', displayName: 'companyName', type: 'string', i: 2 },
  { name: 'localNames', displayName: 'post', type: 'string', i: 3 },
  { name: 'actions', displayName: 'operation', type: 'action', i: 4 },
]
