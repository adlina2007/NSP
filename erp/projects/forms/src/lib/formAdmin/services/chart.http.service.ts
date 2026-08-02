
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {


    getAllChart:'GetAllChart',
}

@Injectable()
export class ChartHttpService extends BaseService {
    override name: string = 'Widgets';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
}