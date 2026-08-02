
import { Injectable } from '@angular/core';
import { BaseService ,environment} from 'common-services';

const actions = {
    GetTableRoles: 'GetTableRoles',
    GetTblTableRoles: 'GetTblTableRoles',
    CreateTableRole: 'CreateTableRole',
    UpdateTableRole: 'UpdateTableRole',
    DeleteTableRole: 'DeleteTableRole'
}

@Injectable()
export class TableRolesService extends BaseService {
    override name: string = 'TableRoles';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.path;
    }    
}