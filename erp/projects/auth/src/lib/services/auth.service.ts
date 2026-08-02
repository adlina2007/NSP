
import { Injectable } from '@angular/core';
import { environment,BaseService } from 'common-services';

const actions = {
    login: 'Signin',
    getMyRoles: 'GetMyRoles',
    getMyClaims: 'GetMyClaims',
    getCaptcha: 'CreateDNTCaptchaParams',
    checkKey: 'CheckKey',
    getSystemInfo: 'GetSystemInfo',
    saveTheFile: 'SaveTheFile',
    signup: 'SignupByOtp',
    register: 'Signup',
}

@Injectable()
export class AuthService extends BaseService {
    override name: string = 'Account';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.loginPath;
    }
}