declare var Stimulsoft: any;
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  ApiMethods,
  globalization,
  LanguageService,
  ScriptLoaderService,
} from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { WidgetHttpService } from 'shareFormsArchive';
import { IWidgetsModel } from '../../../../models/data.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AddReportComponent } from '../../../admin/components/addReport/add-report.component';

@Component({
  selector: 'report-widget',
  templateUrl: 'report-widget.component.html',
  styleUrl: 'report-widget.component.scss',
  standalone: false,
})
export class ReportWidgetComponent implements OnInit, OnChanges {
  @Input() widgetItem: IWidgetsModel = null;
  @Input() filter: any[] = [];
  @Input() filterRemove: any;
  @Input() widgets: any;
  @Output() updateWidget = new EventEmitter<any>();
  @Output() deleteWidget = new EventEmitter<any>();
  //....................................................................................................................................
  loading: boolean = false;
  g = globalization;
  privateFilterWidget: Array<any> = [];
  filterListJson: any;
  expression: any[] = [];
  isFirstLoad: boolean = true;
  //....................................................................................................................................
  constructor(
    private _messageBox: NzMessageService,
    private _loader: ScriptLoaderService,
    public _language: LanguageService,
    private _widget: WidgetHttpService,
    private _modal: NzModalService,
  ) {}
  //....................................................................................................................................
  ngOnInit() {
    this.filterListJson = JSON.parse(
      this.widgetItem.reportConfig[0].filterListJson,
    );
    let configId = this.widgetItem.gridConfig[0]?.id;
    let filter = this.widgets.filter((t) => t.cartType == 'Filter');
    this.privateFilterWidget = filter.filter(
      (t) => t.filterConfig[0].configIdFilter == configId,
    );
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['widgetItem']?.currentValue?.id > 0) {
      if (!(window as any).Stimulsoft) {
        this.loading = true;
        this._loader
          .loadScript('/assets/lib/stimulsoft.reports.js')
          .then(() => {
            this._loader
              .loadScript('/assets/lib/stimulsoft.viewer.js')
              .then(() => {
                this.getWidgetReport();
              });
          });
      } else {
        this.getWidgetReport();
        this.loading = false;
      }
    }
    if (
      changes['filter']?.currentValue?.length > 0 &&
      this.isFirstLoad == false
    ) {
      this.filterCreate();
    } else if (
      changes['filterRemove'] &&
      this.filter.length == 0 &&
      this.isFirstLoad == false
    ) {
      this.expression = [];
      this.getWidgetReport();
    }
    

  }
  filterCreate() {
    this.expression = [];
    this.filter.forEach((item: any) => {
      if (this.filterListJson) {
        this.filterListJson.forEach((li) => {
          if (parseInt(li.name) == item.Id) {
            if (item.Type == 'text') {
              this.expression.push({
                key: li.field,
                value: item.value,
              });
            }
            if (item.Type == 'comboBox') {
              //  this.expression.push(`{${li.field}:${item.value.join(',')}`)
              this.expression.push({
                key: li.field,
                value: item.value.join(','),
              });
            }
            if (item.Type == 'comboBoxSingle') {
              this.expression.push({
                key: li.field,
                value: item.value,
              });
            }
            if (item.Type == 'Date' || item.Type == 'number') {
              this.expression.push({
                key: li.field,
                fromValue: item.valueFrom,
                toValue: item.valueTo,
              });
            }
          }
        });
      }
    });
    this.getWidgetReport();
  }
  //....................................................................................................................................
  getWidgetReport() {
      this.isFirstLoad = false;
    this._widget
      .request({
        action: this._widget.actions.getReport,
        method: ApiMethods.post,
        body: {
          widgetId: this.widgetItem.id,
          expression: this.expression,
        },
      })
      .then((resp) => {
        if (resp.succeed) {
          this.render(resp.data);
        }
      });
  }
  openModal() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddReportComponent,
      nzData: {
        widgetData: this.widgetItem,
        categoryFieldId: this.widgetItem.categoryId,
        widgetFilter: this.widgets,
      },
      nzTitle: `${this.widgetItem.title}`,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.updateWidget.emit(true);
    });
  }
  async delete() {
    let resp = await this._widget.request({
      action: this._widget.actions.deleteWidget,
      method: ApiMethods.get,
      query: this._widget.encodeQueryData({
        id: this.widgetItem.id,
      }),
    });
    if (resp.succeed) {
      this.deleteWidget.emit(this.widgetItem.id);

      if (resp.message.substring(0, 3) == 'msg')
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      else
        this._messageBox.success(
          this.g[this._language.lang][resp.message || 'SuccessMessage'],
        );
    } else {
      if (resp.message.substring(0, 3) == 'msg')
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      else
        this._messageBox.error(
          this.g[this._language.lang][resp.message || 'ErrorMessage'],
        );
    }
  }
  //....................................................................................................................................
  async render(reportData) {
    // License key (move to environments for prod)
    Stimulsoft.Base.StiLicense.Key =
      '6vJhGtLLLz2GNviWmUTrhSqnOItdDwjBylQzQcAOiHkO46nMQvol4ASeg91in+mGJLnn2KMIpg3eSXQSgaFOm15+0l' +
      'hekKip+wRGMwXsKpHAkTvorOFqnpF9rchcYoxHXtjNDLiDHZGTIWq6D/2q4k/eiJm9fV6FdaJIUbWGS3whFWRLPHWC' +
      'BsWnalqTdZlP9knjaWclfjmUKf2Ksc5btMD6pmR7ZHQfHXfdgYK7tLR1rqtxYxBzOPq3LIBvd3spkQhKb07LTZQoyQ' +
      '3vmRSMALmJSS6ovIS59XPS+oSm8wgvuRFqE1im111GROa7Ww3tNJTA45lkbXX+SocdwXvEZyaaq61Uc1dBg+4uFRxv' +
      'yRWvX5WDmJz1X0VLIbHpcIjdEDJUvVAN7Z+FW5xKsV5ySPs8aegsY9ndn4DmoZ1kWvzUaz+E1mxMbOd3tyaNnmVhPZ' +
      'eIBILmKJGN0BwnnI5fu6JHMM/9QR2tMO1Z4pIwae4P92gKBrt0MqhvnU1Q6kIaPPuG2XBIvAWykVeH2a9EP6064e11' +
      'PFCBX4gEpJ3XFD0peE5+ddZh+h495qUc1H2B'; // Optional if you have one

    // Create and render the viewer
    //
    var options = new Stimulsoft.Viewer.StiViewerOptions();
    options.toolbar.zoom = Stimulsoft.Viewer.StiZoomMode.PageWidth;

    const viewer = new Stimulsoft.Viewer.StiViewer(options, 'StiViewer', false);
    viewer.renderHtml('viewer-container');

    const report = new Stimulsoft.Report.StiReport();
    // this.loading = true;
    // let resp = await this.reportsService.request({
    //     action: this.reportsService.actions.getReportFile,
    //     query: this.reportsService.encodeQueryData({ templateId: this.templateId, dataId: this.dataId }),
    //     method: ApiMethods.get
    // });
    // if (resp.succeed && resp.data) {
    // Load and assign the report
    //     this.loading = false;
    report.load(reportData);
    viewer.report = report;
    // }
    // else {
    //     this._messageBox.error("Report Not Found!");
    // }
  }
}
