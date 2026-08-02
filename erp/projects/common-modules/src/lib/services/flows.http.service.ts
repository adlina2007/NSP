

import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    Start: 'Start',
    CStart: 'CStart',
    Resume: 'Resume',
    CComplete:'CComplete',
    Inbox: 'Inbox',
    Outbox: 'Outbox',
    GetUserTasks: 'GetUserTasks',
    GetProcesses: 'GetProcesses',
     GetProcessByProcessKey: 'GetProcessByProcessKey',
    GetFlowInfo: 'GetFlowInfo',
    IsStarted: 'IsStarted',
    hasAccessToSign: 'HasAccessToSign',
    sign: 'Sign',  
    InboxCount: 'InboxCount',
    InboxIsSeen: 'InboxIsSeen',
    InboxSetIsSeen: 'InboxSetIsSeen',    
    InboxIsNotSeen: 'InboxIsNotSeen',
    OutboxArchive: 'OutboxArchive',
    OutboxCount: 'OutboxCount',
    InboxSetIsArchive:'InboxSetIsArchive',
    GetProcessById: 'GetProcessById',
    GetFlowHistory: 'GetFlowHistory',
    Upload: 'Workflow/Upload',
    UploadCammunda: 'CUpload',
    GetApiList: 'GetApiList',
    DeleteApiList: 'DeleteApiList',
    CreateApiList: 'CreateApiList',
    UpdateApiList: 'UpdateApiList',
}

@Injectable()
export class FlowsService extends BaseService {
    override name: string = '';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.workflow;
    }
}