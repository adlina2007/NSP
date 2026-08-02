
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
    queryOnUdt: 'QueryOnUdt',
    queryByIdOnUdt: 'QueryByIdOnUdt'
}

@Injectable()
export class UdtService extends BaseService {
    override name: string = 'Udt';
    actions = actions;

    constructor() {
        super();
    }
}