import { globalization } from 'common-services';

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
  defaultCategoriesId?:string;
    lockoutEnabled?: boolean;
}
export const UserListTitles = [
  { name: 'fullName', displayName:'firstNameAndLastName', type: 'string' },
  { name: 'userName', displayName:'userName', type: 'string' },
  { name: 'roles', displayName:'post', type: 'string' },
  { name: 'actions', displayName: 'operation', type: 'action' },
]
