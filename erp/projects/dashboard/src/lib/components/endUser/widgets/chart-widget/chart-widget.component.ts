
import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import * as am5 from "@amcharts/amcharts5/index";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import am5themes_Responsive from "@amcharts/amcharts5/themes/Responsive";
import { ReplaySubject } from 'rxjs';
import { IWidgetsModel } from '../../../../models/data.model';
import * as am5plugins_json from "@amcharts/amcharts5/plugins/json";
import { ApiMethods,globalization, LanguageService } from 'common-services';
import { IChartConfig } from '../../../../models/chart-config.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { WidgetHttpService } from "shareFormsArchive";
@Component({
    selector: 'chart-widget',
    templateUrl: 'chart-widget.component.html',
    styleUrl: 'chart-widget.component.scss',
    standalone:false
})
export class ChartWidgetComponent implements AfterViewInit {
    @Input() widgetData: IWidgetsModel = {
        cartType: '',
        id: '0',
        caption: '',
        title: '',
        chartConfigId: 0,
        colSpan: 0,
        gridConfigId: 0,
        icon: '',
        priority: 0,
        route: '',
        rowSpan: 0,
        data: undefined
    };
    chartConfig: IChartConfig = {
        configJson: '',
        id: 0,
        title: '',
        resourceId: 0,
        chartType: ''
    };
    loading: boolean = true;
    chartRoot: am5.Root = null;
    chartData;
    g = globalization;
    @ViewChild('chartDiv', { static: false, read: ElementRef }) chartDiv: ElementRef;
    constructor(private _widgetService: WidgetHttpService, private _modal: NzModalService
         , public _language: LanguageService
    ) { }
    //................................................................................
    async ngAfterViewInit() {
        this.chartRoot = am5.Root.new(this.chartDiv.nativeElement);
        this.chartRoot._logo.dispose();

        (await this.getChartConfig()).subscribe(async resp => {
            this.chartConfig = resp;
            (await this.prepareData());
                this.chartData = resp;
                //       

                //AMCHART working with json
                let json = JSON.parse(this.chartConfig.configJson);
                
                // 
                if (json.refs?.data && this.chartData.length > 0) {
                    json.refs.data = this.chartData;                    
                }
                else if (json.refs?.length > 0 && this.chartData.length > 0) {
                    json.refs[0].data = this.chartData;
                }
                else if(json?.data&&this.chartData.length > 0){
                    json.data = this.chartData;

                }
    
                let parser = am5plugins_json.JsonParser.new(this.chartRoot);
                parser.parse(json,{
                    parent: this.chartRoot.container
                }).then((chart: any) => {          
                    chart.appear(1000, 100);
                });

                this.loading = false;
            });
        this.setTheme();
    }
    setTheme() {
        this.chartRoot.setThemes([
            am5themes_Animated.new(this.chartRoot),
            am5themes_Responsive.new(this.chartRoot)
        ]);
    }    
    reRender() {
        this.chartDiv.nativeElement.innerHTML = '';
        this.chartRoot.dispose();
        this.ngAfterViewInit();
    }
    maximizeChart() {
         
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: ChartWidgetComponent,           
            nzTitle: this.widgetData.caption,
            nzWrapClassName: 'chart-modal',
            nzFooter: '  '
        });        
        modal.componentInstance.widgetData = this.widgetData;
        window.setTimeout(() => {
            modal.componentInstance.reRender();
        }, 500);
    }
    //.................................................................................
    async getChartConfig() {
        let subject = new ReplaySubject<IChartConfig>(1);
        let resp = await this._widgetService.request({
            action: this._widgetService.actions.getChartConfig,
            method: ApiMethods.get,
            query: this._widgetService.encodeQueryData({configId: this.widgetData.chartConfigId})
        });
            if (resp.succeed) {
                subject.next(resp.data);
            }
            else {
                console.error('chart config error --> ', this.g[this._language.lang][resp.message]);                
            }
        return subject;
    }
    async prepareData() {
        let subject = new ReplaySubject<any[]>(1);
        let data = [];
       let resp = await  this._widgetService.request({
            action: this._widgetService.actions.getChartData,
            method: ApiMethods.post,
            body: {
                configId: this.chartConfig.id
            }
        });
            if (resp.succeed) {
                data = JSON.parse(resp.data || '[]');
                subject.next(data);                
            }
        return subject;
    }
}