
import { Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { environment } from '../environment/environment';

const actions = {
    getMyRoles: 'GetMyRoles',
    getMyClaims: 'GetMyClaims',
}

@Injectable({providedIn: 'root'})
export class GuardService extends BaseService {
    override name: string = 'Account';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.loginPath;
    }
}