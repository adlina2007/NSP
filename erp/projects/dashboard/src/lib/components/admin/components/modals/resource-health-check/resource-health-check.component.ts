import { Component, Input, OnInit } from '@angular/core';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { ResourcesService } from '../../../../../services/resources.service';
import { Connections_SqlService } from '../../../../../services/connections.sql.service';

@Component({
  selector: 'app-resource-health-check',
  templateUrl: './resource-health-check.component.html',
  styleUrls: ['./resource-health-check.component.scss'],
  standalone:false
})
export class ResourceHealthCheckComponent implements OnInit {
  @Input() resource: any = {};
  g = globalization;

  constructor(
    private _resource: ResourcesService,
    private _sql: Connections_SqlService, public _language: LanguageService
  ) { }
  connectionStatus: boolean = null;
  tableExistance: boolean = null;
  resourceHasData: boolean = null;
  resourceCount: number = null;
  loadingTable: boolean = false;
  loadingData: boolean = false;
  loadingCount: boolean = false;
  sqlConnectionLoading: boolean = false;
  ngOnInit() {
    this.checkSqlConnection(this.resource.sqlDbConnectionInfoId);
  }
  async checkTableData(id: number) {
    this.loadingTable = true;
    this.loadingData = true;
    this.loadingCount = true;

    let resp = await this._resource.request({
      action: this._resource.actions.getCount,
      method: ApiMethods.get,
      query: this._sql.encodeQueryData({ resourceId: id })
    });
    this.loadingTable = false;
    this.loadingData = false;
    this.loadingCount = false;

    if (!resp.succeed) {
      this.tableExistance = false;
      this.resourceHasData = false;
      this.resourceCount = 0;
      return;
    }

    this.tableExistance = true;
    this.resourceCount = resp.data;

    if (resp.data == 0)
      this.resourceHasData = false;
    else
      this.resourceHasData = true;
  }
  async checkSqlConnection(id: number) {
    this.sqlConnectionLoading = true;
    let resp = await this._sql.request({
      action: this._sql.actions.get,
      method: ApiMethods.get,
      query: this._sql.encodeQueryData({ sqlDbConnectionsInfoId: id })

    });
    this.sqlConnectionLoading = false;
    if (resp.succeed)
      this.sqlConnectionTestApi(resp.data.id)
    else {
      this.setAllStatuses();
      this.setAllLoadings();
    }
  }
  async sqlConnectionTestApi(id: number) {
    let resp = await this._sql.request({
      action: this._sql.actions.test,
      method: ApiMethods.get,
      query: this._sql.encodeQueryData({ id: id })
    });
    if (resp.succeed && resp.data == 'msg19') {
      this.connectionStatus = true;
      this.checkTableData(this.resource.id);
    }
    else {
      this.setAllStatuses();
      this.setAllLoadings();
    }
  }
  setAllStatuses(value: boolean = false, count: number = -1) {
    this.connectionStatus = value;
    this.tableExistance = value;
    this.resourceHasData = value;
    this.resourceCount = count;
  }
  setAllLoadings(value: boolean = false) {
    this.loadingTable = value;
    this.loadingData = value;
    this.loadingCount = value;
    this.sqlConnectionLoading = value;
  }
}
