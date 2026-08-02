
import { Component, inject, OnInit } from '@angular/core';
import { Connections_SqlService } from '../../../../services/connections.sql.service';
import { IConnectionType, ISqlConnectionModel } from '../../../../models/connections.model';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { SqlConnectionComponent } from '../modals/sql-connection.component/sql-connection.component';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { iconKeys } from 'common-modules';

@Component({
    selector: 'connections',
    templateUrl: 'connections.component.html',
    standalone: false
})
export class ConnectionsComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { fromModal: boolean };
    g = globalization;
    connectionTypes: IConnectionType[] = [];
    selectedConnectionType: IConnectionType = null;
    loading: boolean = false;
    searchPhrase: string = '';
    sqlConnections: ISqlConnectionModel[] = [];
    constructor(private _sql: Connections_SqlService
        , private _modal: NzModalService
        , private _messageBox: NzMessageService
        , public _language: LanguageService) {

        this.connectionTypes.push({
                key: 'sql',
                title: this.g[this._language.lang].connectSQLServer,
                icon: iconKeys.sqlServer
            },
            {
                key: 'api',
                title: this.g[this._language.lang].connectRESTAPI,
                icon: iconKeys.cloud
            },
            {
                key: 'ssas',
                title: this.g[this._language.lang].connectSSAS,
                icon: iconKeys.ssas
            }
        );
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
            this.connectionTypeClick(this.connectionTypes[0]);
        } catch (error) { }
    }
    ngOnInit() { }
    //.................................................................................................
    connectionTypeClick(connectionType: IConnectionType) {
        this.selectedConnectionType = connectionType;
        if (connectionType.key == 'sql') {
            this.searchSqlConnection();
        }
    }
    async newSqlConnection() {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: SqlConnectionComponent,
            nzData: {},
            nzTitle: this.g[this._language.lang].definition + ' connection ' + this.g[this._language.lang].new,
            nzWrapClassName: 'sql-connection-modal',
            nzFooter: '   '
        });
        modal.afterClose.subscribe(async (e) => {
            if (!e) {
                return;
            }
            if (e.mode == 'save') {
                this.loading = true;
                let resp = await this._sql.request({
                    action: this._sql.actions.create,
                    method: ApiMethods.post,
                    body: e.data
                });
                this.loading = false;
                if (resp.succeed) {
                    this._messageBox.success(this.g[this._language.lang][resp.message]);
                    this.searchSqlConnection();
                }
                else {
                    this._messageBox.error(this.g[this._language.lang][resp.message]);
                }

            }
        });
    }
    async sqlConnectionClick(item: ISqlConnectionModel) {
        if (this.nzModalData?.fromModal) {
            this._modalRef.close(item);
            return;
        }
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: SqlConnectionComponent,
            nzData: { sqlConnection: item },
            nzTitle: this.g[this._language.lang].edit + ' connection ' + item.name,
            nzWrapClassName: 'sql-connection-modal',
            nzFooter: '   '
        });
        modal.afterClose.subscribe(async (e) => {
            if (!e) {
                return;
            }
            if (e.mode == 'save') {
                this.loading = true;
                let resp = await this._sql.request({
                    action: this._sql.actions.update,
                    method: ApiMethods.post,
                    body: e.data
                });
                this.loading = false;
                if (resp.succeed) {
                    if (resp.message.substring(0, 3) == 'msg') {
                        this._messageBox.success(this.g[this._language.lang][resp.message]);
                    } else if (resp.message.substring(0, 3) == '') {
                        this._messageBox.success(this.g[this._language.lang].SuccessMessage);
                    } else { this._messageBox.success(resp.message); }
                    this.searchSqlConnection();
                }
                else {
                    if (resp.message.substring(0, 3) == 'msg') {
                        this._messageBox.error(this.g[this._language.lang][resp.message]);
                    } else if (resp.message.substring(0, 3) == '') {
                        this._messageBox.error(this.g[this._language.lang].ErrorMessage);
                    } else { this._messageBox.error(resp.message); }
                }
            }
            else if (e.mode == 'remove') {
                this.loading = true;
                let resp = await this._sql.request({
                    action: this._sql.actions.remove,
                    method: ApiMethods.post,
                    body: {
                        id: e.data.id
                    }
                });
                this.loading = false;
                if (resp.succeed) {
                    if (resp.message.substring(0, 3) == 'msg') {
                        this._messageBox.success(this.g[this._language.lang][resp.message]);
                    } else { this._messageBox.success(resp.message); }
                    this.searchSqlConnection();
                }
                else {
                    if (resp.message.substring(0, 3) == 'msg') {
                        this._messageBox.error(this.g[this._language.lang][resp.message]);
                    } else { this._messageBox.success(resp.message); }
                }
            }

        });
    }
    async searchSqlConnection() {
        this.loading = true;
        let resp = await this._sql.request({
            action: this._sql.actions.search,
            method: ApiMethods.post,
            body: {
                pageIndex: 0,
                pageSize: 1000,
                name: this.searchPhrase,
                databaseName: this.searchPhrase
            }
        });
        this.loading = false;
        if (resp.succeed) {
            this.sqlConnections = resp.data;
            let index = 0;
            for (const item of this.sqlConnections) {
                window.setTimeout(() => {
                    this.sqlCheckConnection(item);
                }, index * 50 + 500);
            }
        }
        else {
            this._messageBox.error(this.g[this._language.lang][resp.message]);
        }
    }
    async sqlCheckConnection(item: ISqlConnectionModel) {
        let resp = await this._sql.request({
            action: this._sql.actions.test,
            method: ApiMethods.get,
            query: this._sql.encodeQueryData({ id: item.id })
        }); {
            if (resp.succeed && (resp.data == 'OK' || resp.data == 'msg19')) {
                item.connected = true;
            }
            else {

            }
        }
    }
}