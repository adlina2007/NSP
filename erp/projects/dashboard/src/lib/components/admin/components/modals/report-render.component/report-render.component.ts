
import { Component, inject, Input, OnInit } from '@angular/core';
import { IReportDataModel, IReportsModel } from '../../../../../models/reports.model';
import { ReportsService } from '../../../../../services/reports.service';
import { firstValueFrom, Subject } from 'rxjs';
import { ResourcesService } from '../../../../../services/resources.service';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { globalization, ApiMethods, LanguageService } from 'common-services';

@Component({
    selector: 'report-render',
    templateUrl: 'report-render.component.html',
    styleUrl: 'report-render.component.scss',
    standalone: false
})
export class ReportRenderComponent implements OnInit {
    @Input() reportItem: IReportsModel = null;
    templateBody: string;
    reportJson: IReportDataModel[];
    readonly _modalRef?: NzModalRef;
    reportRendering: boolean = true;
    readonly nzModalData?: { fromModal: boolean };
    g = globalization;
    constructor(private _reports: ReportsService
        , private _resources: ResourcesService
        , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) {}
    }
    async ngOnInit() {
        this.reportRendering = true;
        document.getElementById('report-container').innerHTML = '';

        this.templateBody = await this.getTemplateBody();
        this.reportJson = await this.loadData();

        this.renderReport();
    }
    renderReport() {
        let container = document.createElement('div');
        container.innerHTML = this.templateBody;

        let globalVariableNames = container.innerHTML.match(/\@G\.[a-zA-Z\d\_\.]+/g);
        let globalVariableJson = this.reportJson.pop();
        let globalValues = JSON.parse(globalVariableJson.jsonText);

        for (const item of globalVariableNames) {
            let value = globalValues[item.replaceAll('@G.', '')];
            container.innerHTML = container.innerHTML.replaceAll(item, value);
        }
        for (const item of this.reportJson) {
            let resourceData = JSON.parse(item.jsonText);
            let templateRow = container.querySelectorAll(`tr[data-row=${item.alias}]`)[0];
            let index = 0;
            for (const data of resourceData) {
                let tempRowHtml = templateRow.innerHTML;
                for (const key in data) {
                    tempRowHtml = tempRowHtml.replaceAll(`@${item.alias}.${key}`, data[key]);
                }
                tempRowHtml = tempRowHtml.replaceAll(`@${item.alias}.rowNumber`, (++index).toString());
                let tr = document.createElement('tr');
                tr.innerHTML = tempRowHtml;

                templateRow.closest('tbody').insertBefore(tr, templateRow);
            }
            let footerRow = container.querySelectorAll(`tr[data-footer=${item.alias}]`);
            if (footerRow?.length > 0) {
                let aggregateNames = footerRow[0].innerHTML.matchAll(/\$([a-zA-Z]+)/g);
                for (const agg of aggregateNames) {
                    switch (agg[1]) {
                        case 'Sum': {
                            //sum............
                            let aggregateFields = footerRow[0].innerHTML.matchAll(/\$[a-zA-Z]+\(\@([a-zA-Z\d]+\.[a-zA-Z\d]+)\)/g);
                            //  
                            for (const field of aggregateFields) {
                                let sum = resourceData.map(d => d[field[1].replaceAll(`${item.alias}.`, '')]).reduce((a, b) => a + b);
                                footerRow[0].innerHTML = footerRow[0].innerHTML.replaceAll(field[0], sum.toString());
                            }
                            break;
                        }
                        default:
                            break;
                    }
                }
            }

            templateRow.remove();
        }
        document.getElementById('report-container').appendChild(container);
        this.reportRendering = false;
    }
    printReport() {
        let printWindow = window.open('', 'PRINT', 'height=1600,width=1400;');
        printWindow.document.body.innerHTML = document.getElementById('report-container').innerHTML;
        printWindow.onafterprint = () => {
            printWindow.close();
            printWindow.document.close();
        };
        printWindow.print();
    }
    //.......................................................................................................
    async getTemplateBody() {
        let subject = new Subject<any>();
        let resp = await this._reports.request({
            action: this._reports.actions.getTemplateBody,
            method: ApiMethods.get,
            query: this._reports.encodeQueryData({ id: this.reportItem.id })
        });
        if (resp.succeed) {
            subject.next(resp.data);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                subject.error(this.g[this._language.lang][resp.message]);
            } else if (resp.message.substring(0, 3) == '') {
                subject.error(this.g[this._language.lang].ErrorMessage);
            }
            else { subject.error(resp.message); }
        }
        return firstValueFrom(subject);
    }
    async loadData() {
        let subject = new Subject<any>();
        let resp = await this._resources.request({
            action: this._resources.actions.loadReportData,
            method: ApiMethods.post,
            body: {
                id: this.reportItem.id
            }
        });
        if (resp.succeed) {
            
            subject.next(resp.data);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                subject.error(this.g[this._language.lang][resp.message]);
            } else if (resp.message.substring(0, 3) == '') {
                subject.error(this.g[this._language.lang].SuccessMessage);
            } else { subject.error(resp.message); }
        }
        return firstValueFrom(subject);
    }
}