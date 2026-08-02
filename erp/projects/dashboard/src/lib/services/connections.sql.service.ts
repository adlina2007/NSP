
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    create: 'Create',
    update: 'Update',
    remove: 'Remove',
    getAll: 'GetAll',
    search: 'Search',
    test: 'Test',
    get: 'Get'
}

@Injectable()
export class Connections_SqlService extends BaseService {
    override name: string = 'SqlDbConnectionInfo';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }

}