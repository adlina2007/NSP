
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
    createUdt: 'CreateUdt',
    queryOnUdt: 'QueryOnUdt',
    deleteUdt: 'DeleteUdt',
    queryByIdOnUdt: 'QueryByIdOnUdt',
    updateUdt: 'UpdateUdt',
    getPrintTemplates: 'GetPrintTemplates',
    getSeperatedQuery: 'GetSeperatedQuery',
    importUdt: 'ImportUdt',
    getFormRole: 'getFormRole',
    getTableData: 'getTableData',
    getUdtCodeStructureFields: 'GetUdtCodeStructureFields',
    getViewDataVersionHistory: 'GetViewDataVersionHistory',
    DeleteIndex: 'DeleteIndex',
    CreateIndex: 'CreateIndex'
}

@Injectable()
export class UdtService extends BaseService {
    override name: string = 'Udt';
    actions = actions;

    constructor() {
        super();
    }
}