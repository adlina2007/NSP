import { Router } from '@angular/router';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ResourcesService } from '../../../../services/resources.service';
import { ResourceSearchComponent } from '../modals/resource-search/resource-search.component';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { ResourceHealthCheckComponent } from '../modals/resource-health-check/resource-health-check.component';
import { ResourceDataListComponent } from '../modals/resource-data-list/resource-data-list.component';
import { ResourceEditQueryComponent } from '../modals/resource-edit-query/resource-edit-query.component';

@Component({
  selector: 'resource-list',
  templateUrl: './resource-list.component.html',
  styleUrls: ['./resource-list.component.scss'],
  standalone: false
})
export class ResourceListComponent implements OnInit {
  @Output() tabTitleR = new EventEmitter<string>();

  loading: boolean = false;
  resources: any[] = [];
  totalRecords: number = 0;
  pageIndex: number = 1;
  pageSize: number = 10;
  filters: any = {};
  g = globalization;
  constructor(
    private router: Router,
    private _modal: NzModalService,
    private _resource: ResourcesService,
    private _messageBox: NzMessageService
    , public _language: LanguageService
  ) { }
  ngOnInit() {
    this.searchResource();
  }
  async searchResource() {
    this.loading = true;
    let resp = await this._resource
      .request({
        action: this._resource.actions.searchResource,
        method: ApiMethods.post,
        body: {
          ...this.filters,
          pageIndex: this.pageIndex,
          pageSize: this.pageSize,
        },
      });
    this.loading = false;
    if (resp.succeed) {
      this.resources = resp.data;

      this.totalRecords = resp.totalRecords;
    }
    else if (resp.message.substring(0, 3) == 'msg') {
      this._messageBox.error(this.g[this._language.lang][resp.message]);
    } else if (resp.message.substring(0, 3) == '') {
      this._messageBox.error(this.g[this._language.lang].ErrorMessage);
    } else {
      this._messageBox.error(resp.message);
    }
  }

  openFilterModal() {
    const modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ResourceSearchComponent,
      nzTitle: this.g[this._language.lang].filters,
      nzFooter: '   '
    });

    const instance = modal.getContentComponent();

    instance.filterForm.patchValue(this.filters);

    instance.onOk.subscribe((filters: any) => {
      this.filters = filters;
      this.pageIndex = 1;
      this.searchResource();
      modal.destroy();
    });
    instance.onCancel.subscribe(() => {
      modal.destroy();
    });
  }
  onRsourceManagment() {
    this.tabTitleR.emit('dashboard/resources/ساخت منبع');
    console.log('title input => ', this.tabTitleR);
  }
  showRemoveConfirmationDialog(resourceId: string) {
    this._modal.confirm({
      nzTitle: this.g[this._language.lang].sureSavingInformation,
      nzOnOk: () => this.removeResource(resourceId)
    });
  }
  async removeResource(resourceId: string) {
    let resp = await this._resource
      .request({
        action: this._resource.actions.removeResource,
        method: ApiMethods.post,
        body: { ResourceId: resourceId },
      });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else if (resp.message.substring(0, 3) == '') {
        this._messageBox.success(this.g[this._language.lang].ErrorMessage);
      } else {
        this._messageBox.success(resp.message);
      }
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else if (resp.message.substring(0, 3) == '') {
        this._messageBox.error(this.g[this._language.lang].ErrorMessage);
      } else {
        this._messageBox.error(resp.message);
      }
    }
    this.searchResource();
  }
  showRefreshConfirmationDialog(resourceId: string) {
    this._modal.confirm({
      nzTitle: this.g[this._language.lang].sureSavingInformation,
      nzOnOk: () => this.refreshResource(resourceId)
    });
  }
  openHealthCheckModal(resource: any) {
    const modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: true,
      nzContent: ResourceHealthCheckComponent,
      nzTitle: this.g[this._language.lang].healthCheck,
      nzFooter: '   '
    });
    const instance = modal.getContentComponent();
    instance.resource = resource;
  }

  openResourceTopTenModal(resource: any) {
    const modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: true,
      nzContent: ResourceDataListComponent,
      nzTitle: this.g[this._language.lang].resourceDataPreview,
      nzFooter: null,
      nzWidth: '90vw', // Responsive width: 90% of viewport
    });
    const instance = modal.getContentComponent();
    instance.resource = resource;
  }
  openEditQueryModal(resource: any) {
    const modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: true,
      nzContent: ResourceEditQueryComponent,
      nzTitle: this.g[this._language.lang].resourceDataPreview,
      nzFooter: null,
      nzWidth: '1200px',
      nzStyle: {
        height: '500px',
      },
    });
    const instance = modal.getContentComponent();
    instance.resource = resource;

    // Subscribe to afterClose event
    modal.afterClose.subscribe(() => {
      this.searchResource();
    });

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
    if (resp.succeed)
      this._messageBox.success(resp.message);
    else
      this._messageBox.error(resp.message || resp['errors'][0]);
  }
  onPageChange(pageIndex: number): void {
    this.loading = true;
    this.pageIndex = pageIndex;
    this.searchResource();
  }
  onPageSizeChange(pageSize: number): void {
    this.loading = true;
    this.pageSize = pageSize;
    this.searchResource();
  }
}
