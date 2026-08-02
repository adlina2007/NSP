
import { Injectable } from '@angular/core';
import { ApiMethods, BaseService, environment, IResponseModel, TestService } from 'common-services';
import { FlowsService } from './flows.http.service';
import { firstValueFrom, ReplaySubject, Subject } from 'rxjs';

const actions = {
    flowInfo: 'GetFlowInfo',
}
const decisions = {
    pending: 'Pending ',
    accept: 'Accept ',
    incomplete: 'Incomplete ',
    reject: 'Reject ',
    rejectFroEdit: 'RejectForEdit',
    final: 'Final'
};

@Injectable()
export class FormFlowService extends BaseService {
    override name: string = '';
    actions = actions;
    decisions = decisions;

    constructor(private _flows: FlowsService, private _test: TestService) {
        super();
        this.baseUrl = environment.workflow;
    }

    async startFlow(formKey: string, recordId?: number, roleName?: string, formData?: string) {
        let subject = new ReplaySubject<IResponseModel>();
        let resp = await this.request({
            action: actions.flowInfo,
            method: ApiMethods.get,
            query: this.encodeQueryData({ formKey: formKey })
        });
        if (resp.succeed) {
            let flowResp = await this._flows.request({
                action: this._flows.actions.Start,
                method: ApiMethods.post,
                body: {
                    processId: resp.data.processId
                    , roleName: roleName
                    , formData: formData
                }
                // query: this.encodeQueryData({ processId: resp.data.processId, roleName: roleName })
            }); if (flowResp.succeed) {
                subject.next(flowResp);
            } else {
                subject.error(flowResp);
            }
        }
        else {
            subject.error({});
        }
        return firstValueFrom(subject);
    }

    async resumeFlow(refCode: string, decision: string, comment: string, roleName?: string, formData?:string) {
        //let subject = new ReplaySubject<IResponseModel>(1);
        let subject = new ReplaySubject<IResponseModel>();
        let resp = await this._flows.request({
            action: this._flows.actions.Resume,
            method: ApiMethods.post,
            body: {
                referenceCode: refCode,
                decision: decision,
                description: comment,
                roleName: roleName || '',
                formData: formData
            }
        }); 
        if (resp.succeed) {            
            subject.next(resp);
        } else {
            subject.error(resp.message);
        }
        return firstValueFrom(subject);
    }
}