import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    create: 'Create',
    update: 'Update',
    remove: 'Remove',
    getAll: 'GetAll',
    search: 'Search',
    GetCategoryRoles: 'GetCategoryRoles',
    GetAllWithoutIcon:'GetAllWithoutIcon',
    getIcon:'GetIcon',
    getPriority: 'GetPriority',


    GetCategoryGroups:'GetCategoryGroups',

}

@Injectable()
export class CategoriesService extends BaseService {
    override name: string = 'Category';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
    
}