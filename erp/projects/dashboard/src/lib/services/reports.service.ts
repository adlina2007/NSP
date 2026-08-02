
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    getList: 'GetList',
    getTemplateBody: 'GetTemplateBody'
}

@Injectable()
export class ReportsService extends BaseService {
    override name: string = 'Reports';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
}