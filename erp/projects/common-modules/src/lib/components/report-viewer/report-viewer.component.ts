declare var Stimulsoft: any;
import { AfterViewInit, Component, inject } from '@angular/core';
import { ApiMethods, PrintTemplateService, ScriptLoaderService, globalization, LanguageService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FormFlowService } from '../../services/flow.service';
import { NzModalRef } from 'ng-zorro-antd/modal';


@Component({
  selector: 'app-report-viewer',
  templateUrl: './report-viewer.component.html',
  styleUrls: ['./report-viewer.component.scss'],
  providers: [ScriptLoaderService],
  standalone: false
})
export class ReportViewerComponent implements AfterViewInit {
  readonly _modalRef: any = null;
  templateId: number;
  dataId: any;
  isLast: any;
  flowComment: string = '';
  isFromInbox: boolean = false;
  loading: boolean = false;
  g = globalization;

  constructor(private reportsService: PrintTemplateService
    , private _messageBox: NzMessageService
    , private _loader: ScriptLoaderService
    , public _language: LanguageService
    , private _formFlow: FormFlowService
  ) {
    try {
      this._modalRef = inject(NzModalRef);
    }
    catch (error) {
      // is not a modal!            
    }
  }

  ngAfterViewInit(): void {
    if (!(window as any).Stimulsoft) {
      this.loading = true;
      this._loader.loadScript('/assets/lib/stimulsoft.reports.js').then(() => {
        this._loader.loadScript('/assets/lib/stimulsoft.viewer.js').then(() => {
          this.render();
          this.loading = false;
        })
      });
    }
    else {
      this.render();
      this.loading = false;
    }
  }

  async render() {
    // License key (move to environments for prod)
    Stimulsoft.Base.StiLicense.Key = "6vJhGtLLLz2GNviWmUTrhSqnOItdDwjBylQzQcAOiHkO46nMQvol4ASeg91in+mGJLnn2KMIpg3eSXQSgaFOm15+0l" +
      "hekKip+wRGMwXsKpHAkTvorOFqnpF9rchcYoxHXtjNDLiDHZGTIWq6D/2q4k/eiJm9fV6FdaJIUbWGS3whFWRLPHWC" +
      "BsWnalqTdZlP9knjaWclfjmUKf2Ksc5btMD6pmR7ZHQfHXfdgYK7tLR1rqtxYxBzOPq3LIBvd3spkQhKb07LTZQoyQ" +
      "3vmRSMALmJSS6ovIS59XPS+oSm8wgvuRFqE1im111GROa7Ww3tNJTA45lkbXX+SocdwXvEZyaaq61Uc1dBg+4uFRxv" +
      "yRWvX5WDmJz1X0VLIbHpcIjdEDJUvVAN7Z+FW5xKsV5ySPs8aegsY9ndn4DmoZ1kWvzUaz+E1mxMbOd3tyaNnmVhPZ" +
      "eIBILmKJGN0BwnnI5fu6JHMM/9QR2tMO1Z4pIwae4P92gKBrt0MqhvnU1Q6kIaPPuG2XBIvAWykVeH2a9EP6064e11" +
      "PFCBX4gEpJ3XFD0peE5+ddZh+h495qUc1H2B"; // Optional if you have one

    // Create and render the viewer
    // 
    const viewer = new Stimulsoft.Viewer.StiViewer(null, 'StiViewer', false);
    viewer.renderHtml('viewer-container');

    const report = new Stimulsoft.Report.StiReport();
    this.loading = true;
    let resp = await this.reportsService.request({
      action: this.reportsService.actions.getReportFile,
      query: this.reportsService.encodeQueryData({ templateId: this.templateId, dataId: this.dataId }),
      method: ApiMethods.get
    });
    if (resp.succeed && resp.data) {
      // Load and assign the report
      this.loading = false;
      report.load(resp.data.context);
      viewer.report = report;
    }
    else {
      this._messageBox.error("Report Not Found!");
    }

  }

  async rejectFlow() {
    this.loading = true;
    let resp = await this._formFlow.resumeFlow(this.dataId, this._formFlow.decisions.reject, this.flowComment);
    if (resp.succeed) {
      this.loading = false;
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message].join('    '));
      } else { this._messageBox.error(resp.message); this.loading = false; }
      this._modalRef.destroy(null);
      // return;
    }
    else {
      this.loading = false
      this._messageBox.error(resp.message || 'Error');
    }
    // this.loading = false;
    //this._modalRef.destroy(null);
  }

  async approveFlow() {
    this.loading = true;
    let resp = await this._formFlow.resumeFlow(this.dataId, this._formFlow.decisions.accept, this.flowComment);
    if (resp.succeed) {
      this.loading = false;
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message].join('    '));
      } else { this._messageBox.error(resp.message); this.loading = false; }
      this._modalRef.destroy(null);
      return;
    }
    else {
      this.loading = false
      this._messageBox.error(resp.message || 'Error');
    }
    // this.loading = false;
    // this._modalRef.destroy(null);

  }

}