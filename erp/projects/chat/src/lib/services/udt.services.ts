
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
    getTableData: 'getTableData',
    queryOnUdt: 'QueryOnUdt',
}

@Injectable()
export class UdtService extends BaseService {
    override name: string = 'Udt';
    actions = actions;

    constructor() {
        super();
    }
}