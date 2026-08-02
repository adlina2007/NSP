import { Component, Input, OnInit } from '@angular/core';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { ResourcesService } from '../../../../../services/resources.service';
import { Connections_SqlService } from '../../../../../services/connections.sql.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-resource-edit-query',
  templateUrl: './resource-edit-query.component.html',
  styleUrls: ['./resource-edit-query.component.scss'],
  standalone: false
})
export class ResourceEditQueryComponent implements OnInit {
  @Input() resource: any = {};
  g = globalization;
  query: any;

  constructor(
    private _resource: ResourcesService,
    private _messageBox: NzMessageService,
    private _sql: Connections_SqlService,
    private _modal: NzModalService,
    public _language: LanguageService
  ) { }

  loading: boolean = false;
  data: any[][];
  columns: string[];

  ngOnInit() {
  }

  showConfirmationDialog() {
    if (this.query && this.query.length > 2 && this.resource.query != this.query) {
      this._modal.confirm({
        nzTitle: this.g[this._language.lang].sureSavingInformation,
        nzOnOk: () => this.save(),
      });
    }
    else
      this._messageBox.error(this.g[this._language.lang].duplicateError);
  }

  onQueryChange(query: string) {
    this.query = query; // Update the query when notified
  }

  async save() {
    this.loading = true;

    let resp = await this._resource
      .request({
        action: this._resource.actions.updateQueryResource,
        method: ApiMethods.post,
        body: {
          id: this.resource.id,
          query: this.query,
        },
      });
    this.loading = false;
     ;
    if (resp.succeed) {
      this._messageBox.success(resp.message);
      await this.refreshResource(this.resource.id);
    }
    else if (resp.message.substring(0, 3) == 'msg')
      this._messageBox.error(this.g[this._language.lang][resp.message]);
    else
      this._messageBox.error(resp.errors[0]);
  }

  async refreshResource(resourceId: string) {

    this.loading = true;
    let resp = await this._resource
      .request({
        action: this._resource.actions.refreshResource,
        method: ApiMethods.post,
        body: { ResourceId: resourceId },
      });
    this.loading = false;
  }
}
