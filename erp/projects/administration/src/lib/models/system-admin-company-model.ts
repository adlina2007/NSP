import { globalization } from 'common-services';

export interface ICompanyListModel {
  id: string;
  name: string;
}

export const CompanyListTitles = [
    { name: 'ceoCell', displayName: 'CEOContactNumber ', type: 'string' },
    { name: 'ceoFirstName', displayName: 'CEOName ', type: 'string' },
    { name: 'ceoLastName', displayName: 'CEOFamily', type: 'string' },
    { name: 'name', displayName:  'companyName ', type: 'string' },
    { name: 'registerNo', displayName: 'companyID ', type: 'string' },
    { name: 'tellPhone', displayName:  'companyNumber ', type: 'string' },    
    { name: 'ceoLastName', displayName: 'operation ', type: 'action' },

  ]