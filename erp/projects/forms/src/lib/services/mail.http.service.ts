
import { Injectable } from '@angular/core';
import { BaseService, environment } from 'common-services';

const actions = {
    sendSingleEmail: 'SendSingleEmail',
    sendBulkEmail: 'SendBulkEmail',
    getSendInformation: 'GetSendInformation'
}

@Injectable()
export class MailHttpService extends BaseService {
    override name: string = 'Mail';
    actions = actions;

    constructor() {
        super();

        this.baseUrl = environment.path;
    }
}