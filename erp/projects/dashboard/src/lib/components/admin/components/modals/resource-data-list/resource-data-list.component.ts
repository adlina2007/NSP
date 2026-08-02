import { Component, Input, OnInit } from '@angular/core';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { ResourcesService } from '../../../../../services/resources.service';
import { Connections_SqlService } from '../../../../../services/connections.sql.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-resource-data-list',
  templateUrl: './resource-data-list.component.html',
  styleUrls: ['./resource-data-list.component.scss'],
  standalone:false
})
export class ResourceDataListComponent implements OnInit {
  @Input() resource: any = {};
  g = globalization;

  constructor(
    private _resource: ResourcesService,
    private _messageBox: NzMessageService,
    private _sql: Connections_SqlService
    , public _language: LanguageService
  ) { }

  loading: boolean = false;
  data: any[][];
  columns: string[];

  ngOnInit() {
    this.getResourceData();
  }

  async getResourceData() {
    this.loading = true;

    let resp = await this._resource
      .request({
        action: this._resource.actions.getData,
        method: ApiMethods.post,
        body: {
          resourceId: this.resource.id,
        },
      });
    this.loading = false;
    if (resp.succeed) {
      this.data = resp.data.data;
      this.columns = resp.data.columns;
    }
    else if (resp.message.substring(0, 3) == 'msg') {
      this._messageBox.error(this.g[this._language.lang][resp.message]);
    } else if (resp.message.substring(0, 3) == '') {
      this._messageBox.error(this.g[this._language.lang].ErrorMessage);
    } else {
      this._messageBox.error(resp.message);
    }
  }
}
