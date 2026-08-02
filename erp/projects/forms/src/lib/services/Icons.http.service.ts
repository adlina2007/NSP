
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    get: 'Get',
}

@Injectable()
export class IconstHttpService extends BaseService {
    override name: string = 'Icon';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
}