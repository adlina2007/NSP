
import { Component, OnInit } from '@angular/core';
import { ReportsService } from '../../../../services/reports.service';
import { IReportsModel } from '../../../../models/reports.model';
import { firstValueFrom, Subject } from 'rxjs';
import { NzModalService } from 'ng-zorro-antd/modal';
import { CategoriesService } from 'shareAdminAuthDashboard' ;
import { globalization, LanguageService, ApiMethods } from 'common-services';

@Component({
    selector: 'report-list',
    templateUrl: 'report-list.component.html',
    styleUrl: 'report-list.component.scss',
    standalone:false
})

export class ReportListComponent implements OnInit {
    reportList: IReportsModel[] = [];
    g = globalization;
    selectedReport: IReportsModel = null;
    loading: boolean = false;

    constructor(private _reports: ReportsService, private _modal: NzModalService
        , private _categories: CategoriesService, public _language: LanguageService) { }

    async ngOnInit() {
        this.reportList = await this.getReports();
    }
    //.................................................................................................................
    reportClick(item: IReportsModel) {
        this.selectedReport = item;
    }
    backToList() {
        this.selectedReport = null;
    }
    //.................................................................................................................
    async getReports() {
        let subject = new Subject<any>();
        this.loading = true;
        let resp = await this._reports.request({
            action: this._reports.actions.getList,
            method: ApiMethods.get
        });
        this.loading = false;
        if (resp.succeed) {
            subject.next(resp.data);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                subject.error(this.g[this._language.lang][resp.message]);
            } else { subject.error(resp.message); }
        }
        return firstValueFrom(subject);
    }
}