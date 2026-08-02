import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { IOutboxModel, OutboxHeaders } from '../../models/outbox.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import { FlowDesignerComponent } from '../designer/flow-designer.component';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
    selector: 'outboxArchive',
    templateUrl: './outbox-archive.component.html',
    styleUrl: './outbox-archive.component.scss',
    standalone:false
})
export class OutboxArchiveComponent implements OnInit {
    outboxInfo: IOutboxModel[] = [];
    tableTitles = OutboxHeaders;
    
g = globalization;
    phrase: FormControl = new FormControl('', []);
    myForm: FormGroup = new FormGroup({
        phrase: this.phrase
    });
    constructor(private _flows: FlowsService
        , private _modal: NzModalService
    , public _language: LanguageService
) { }
    ngOnInit() {
        this.getOutbox();
    }
    async getOutbox() {
        let resp = await this._flows.request({
            action: this._flows.actions.OutboxArchive,
            method: ApiMethods.get,
            query: this._flows.encodeQueryData({ phrase: this.phrase.value })
        });
        if (resp.succeed) {
            this.outboxInfo = resp.data;
        }
        else {
            console.log('outbox error --> ', this.g[this._language.lang][resp.message]);
        }

    }
    resetFilter() {
        this.phrase.setValue('');
    }
    open(data: IOutboxModel) {
        //  
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: DataEntryComponent,
            nzData: {
                child: null,
                parentId: null,
                flowItem: data,
                outbox: true
            },
            nzTitle: data.title,
            nzWrapClassName: 'data-entry-modal',
            nzFooter: '   '
        });
        modal.afterClose.subscribe(() => {
            this.getOutbox();
        });
    }
    openFlowHistory(data: IOutboxModel) {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: FlowDesignerComponent,
            nzData: {
                processId: data.processId,
                referenceCode: data.referenceCode
            },
            nzTitle: '',
            nzWrapClassName: 'flow-history-modal',
            nzFooter: '   '
        });
    }
}
