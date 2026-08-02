import { Component, OnInit } from '@angular/core';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { IWidgetsModel, widgetSize } from '../../../../models/data.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ActivatedRoute, Router } from '@angular/router';
import { WidgetHttpService } from "shareFormsArchive";

@Component({
    selector: 'widget-container',
    templateUrl: 'widget-container.component.html',
    standalone:false
})
export class WidgetContainerComponent implements OnInit {

    widgets: IWidgetsModel[] = [];
    widgetSizeClasses: any = widgetSize;
    urlSplit: String = '';
    categoryId: number = 0;
    g = globalization;
    constructor(private _widgetHttp: WidgetHttpService, private _messageBox: NzMessageService, private router: Router
        , private activatedRoute: ActivatedRoute,
                public _language: LanguageService) {
        activatedRoute.queryParams.subscribe(val => {
            this.ngOnInit()
            // put the code from ngOnInit here 
        });
    }
    ngOnInit() {
        let url = this.router.url;
        let split = url.split("/");
        this.urlSplit = split[2];
        this.activatedRoute.queryParams.subscribe(params => {
            this.categoryId = params['categoryId'];
        });
        this.getWidgets();
    }
    async getWidgets() {
        let resp = await this._widgetHttp.request({
            action: this._widgetHttp.actions.getWidgets,
            method: ApiMethods.get,
            query: this._widgetHttp.encodeQueryData({ CartType: this.urlSplit == "welcome" ? 'Form' : "Chart", CategoryId: this.urlSplit == "welcome" ? 0 : this.categoryId })
        });
        if (resp.succeed) {
            this.widgets = resp.data;
            console.log(resp.data);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg')
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            else
                this._messageBox.error(resp.message);
        }
    }
}