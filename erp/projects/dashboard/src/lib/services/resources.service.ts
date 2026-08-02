
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    create: 'Create',
    createExcel: 'CreateExcel',
    createQuery: 'CreateQuery',
    createSqlScheduled: 'createSqlScheduled',
    createQueryScheduled: 'createQueryScheduled',
    uploadExcel: 'UploadExcel',
    readResources: 'read',
    loadReportData: 'LoadReportData',
    resourceViews: 'ResourceSchemaGetViews',
    databaseObjects: 'ResourceSchemaGetDatabaseObjects',
    resourceTables: 'ResourceSchemaGetTables',
    getFieldsByResources: 'GetFieldsByResources',
    getFields: 'GetTableDescriptions',
    searchResource: 'ResourceSearch',
    refreshResource: 'RefreshResource',
    removeResource: 'RemoveResource',
    getCount: 'GetCount',
    getData: 'GetData',
    updateQueryResource: 'UpdateQueryResource'
}

@Injectable()
export class ResourcesService extends BaseService {
    override name: string = 'Resource';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
}