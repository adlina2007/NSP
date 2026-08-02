
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    getModuleGoups: 'GetModuleGoups',
    getModules: 'GetModules',
}

@Injectable()
export class FormTypetHttpService extends BaseService {
    override name: string = 'Modules';
    actions = actions;

    constructor() {
        super();
          
        this.baseUrl = environment.path;
    }
}