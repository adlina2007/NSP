import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import {
  dataTransferType,
  IDataTransferType,
  IResource,
  IResourceType,
  IResourceTypeItem,
  resourceType,
  resourceTypeItem,
} from '../../../../models/resource.model';
import { ISqlConnectionModel } from '../../../../models/connections.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ConnectionsComponent } from '../connections/connections.component';
import { ICategories } from '../../../../models/categories.model';
import { CategoriesComponent } from '../categories/categories.component';
import { ResourcesService } from '../../../../services/resources.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ExcelDatatypesConfirmComponent } from '../modals/excel-datatypes-confirm/excel-datatypes-confirm.component';
import { globalization, ApiMethods } from 'common-services';
import { FormsService } from '../../../../services/metadata.service';
import { LanguageService } from 'common-services';
import { iconKeys } from 'common-modules';
import { UdtService } from '../../../../services/formUdt.service';

@Component({
  selector: 'resources.component',
  templateUrl: 'resources.component.html',
  styleUrl: 'resources.component.scss',
  standalone: false,
})
export class ResourcesComponent implements OnInit {
  g = globalization;
  public get resourceType() {
    return resourceType;
  }
  public get resourceTypeItem() {
    return resourceTypeItem;
  }
  public get dataTransferType() {
    return dataTransferType;
  }
  loading: boolean = false;
  resourceTypes: IResourceType[] = [];
  selectedResourceType: IResourceType = null;
  resourceTypeError: boolean = false;
  dataTransferTypes: IDataTransferType[] = [];
  selectedDataTransferType: IDataTransferType = null;
  dataTransferTypeError: boolean = false;
  selectedSqlConnection: ISqlConnectionModel = null;
  sqlConnectionError: boolean;
  resourceTypeItems: IResourceTypeItem[] = [];
  selectedResourceTypeItem: IResourceTypeItem = null;
  resourceTypeItemError: boolean = false;
  selectedCategory: ICategories = null;
  originResourceNames: string[];
  originResourceNamesAll: string[];
  selectedOriginResourceName: string;
  originResourceNamesFormsAll: { description: string; entityName: string }[];
  originResourceNameError: boolean;
  resourceName: string = '';
  resourceAlias: string = '';
  initialQuery: string = '';
  query: string = '';
  isVisible: boolean = false;
  allCols: boolean = false;
includeParent: boolean = false;
  onQueryChange(query: string) {
    this.query = query; // Update the query when notified
  }

  private _cronExpression: string = '';
  get cronExpression(): string {
    return this._cronExpression;
  }
  set cronExpression(value: string) {
    this._cronExpression = value;
    this.cronExpressionError = false;
  }
  cronExpressionError: boolean;
  resourceExcelFile: File = null;

  constructor(
    private router: Router,
    private _modal: NzModalService,
    private _formsService: FormsService,
    private _resource: ResourcesService,
    private _messageBox: NzMessageService,
    public _language: LanguageService,
    private _UdtService: UdtService,
  ) {
    this.resourceTypes.push(
      {
        resourceType: resourceType.Excel,
        title: this.g[this._language.lang].excelFile,
        icon: iconKeys.excel,
      },
      {
        resourceType: resourceType.Sql,
        title: 'Sql Server',
        icon: iconKeys.sqlServer,
      },
    );
    this.dataTransferTypes.push(
      {
        dataTransferType: dataTransferType.immediate,
        title: this.g[this._language.lang].instantly,
        icon: iconKeys.immediate,
      },
      {
        dataTransferType: dataTransferType.scheduled,
        title: this.g[this._language.lang].scheduled,
        icon: iconKeys.scheduled,
      },
      {
        dataTransferType: dataTransferType.online,
        title: this.g[this._language.lang].online,
        icon: iconKeys.sqlTable,
      },
    );
    this.resourceTypeItems.push(
      {
        resourceTypeItem: resourceTypeItem.table,
        title: this.g[this._language.lang].table,
        icon: iconKeys.sqlTable,
      },
      {
        resourceTypeItem: resourceTypeItem.view,
        title: 'view',
        icon: iconKeys.sqlView,
      },
      {
        resourceTypeItem: resourceTypeItem.query,
        title: this.g[this._language.lang].queryWriting,
        icon: iconKeys.sqlQuery,
      },
      {
        resourceTypeItem: resourceTypeItem.form,
        title: 'Form',
        icon: iconKeys.sqlTable,
      },
    );
  }

  ngOnInit() {}

  cleanValues() {
    this.query = '';
    this.selectedOriginResourceName = null;
  }

  onCronExpressionChange(cronExpression: string) {
    this.cronExpression = cronExpression;
  }

  resourceTypeClick(item: IResourceType) {
    this.cleanValues();
    this.selectedResourceType = item;
    this.resourceTypeError = false;

    if (item.resourceType === resourceType.Excel) {
      this.selectedDataTransferType = this.dataTransferTypes.find(
        (type) => type.dataTransferType === dataTransferType.immediate,
      );
      this.dataTransferTypeError = false;
    }

    if (item.resourceType == resourceType.Excel) {
      this.selectedSqlConnection = null;
      this.selectedResourceTypeItem = null;
    } else if (item.resourceType == resourceType.Sql) {
      this.resourceExcelFile = null;
    }
  }
  dataTransferTypeClick(item: IDataTransferType) {
    // Check if a resource type is selected before selecting a data transfer type

    this.cleanValues();
    if (!this.selectedResourceType) {
      this._messageBox.error(
        this.g[this._language.lang].firstSourceTypeMustSelected,
      );
      this.dataTransferTypeError = true;
      return;
    }

    if (
      this.selectedResourceType?.resourceType === resourceType.Excel &&
      (item.dataTransferType === dataTransferType.scheduled ||
        item.dataTransferType === dataTransferType.online)
    ) {
      // Disable scheduled and online data transfer types for Excel resource type
      return;
    }

    this.selectedDataTransferType = item;
    this.dataTransferTypeError = false;

    // Reset or default the selectedResourceTypeItem based on data transfer type
    if (item.dataTransferType === dataTransferType.online) {
      this.selectedResourceTypeItem =
        this.resourceTypeItems.find(
          (typeItem) =>
            typeItem.resourceTypeItem === resourceTypeItem.table ||
            typeItem.resourceTypeItem === resourceTypeItem.view,
        ) || null;
    } else {
      this.selectedResourceTypeItem = null;
    }
  }
  // Add this method to your ResourcesComponent class
  isDataTransferTypeDisabled(item: IDataTransferType): boolean {
    return (
      this.selectedResourceType?.resourceType === resourceType.Excel &&
      (item.dataTransferType === dataTransferType.scheduled ||
        item.dataTransferType === dataTransferType.online)
    );
  }
  sqlConnectionClick() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ConnectionsComponent,
      nzData: { fromModal: true },
      nzTitle: '',
      nzWrapClassName: 'sql-connection-modal',
      nzFooter: null,
    });
    modal.afterClose.subscribe((e) => {
      if (!e) {
        return;
      } else {
        this.selectedSqlConnection = e;
        this.sqlConnectionError = false;

        //Refresh Resources after user change db connection
        this.provideResourceNames();
        this.originResourceNames = null;
        this.originResourceNamesAll = null;
      }
    });
  }

  resourceTypeItemClick(item: IResourceTypeItem) {
    this.cleanValues();
    console.log('resource type item --> ', item);
    this.selectedResourceTypeItem = item;
    this.resourceTypeItemError = false;

    this.provideResourceNames();
  }

  isResourceTypeItemDisabled(item: IResourceTypeItem): boolean {
    return (
      // (this.selectedDataTransferType?.dataTransferType === dataTransferType.online || this.selectedDataTransferType?.dataTransferType === dataTransferType.immediate ) &&
      // (item.resourceTypeItem === resourceTypeItem.form)
      // ||
      // (this.selectedDataTransferType?.dataTransferType === dataTransferType.online) &&
      // (item.resourceTypeItem === resourceTypeItem.form)
      false
    );
  }
  categoryClick() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: CategoriesComponent,
      nzData: { fromModal: true },
      nzTitle: '',
      nzWrapClassName: 'category-modal',
      nzFooter: null,
    });
    modal.afterClose.subscribe((e) => {
      if (!e) {
        return;
      } else {
        this.selectedCategory = e;
      }
    });
  }
  originResourceNameClick(item: string) {
    this.selectedOriginResourceName = item;
    this.originResourceNameError = false;
  }
  originFormClick(item: string) {
    this.selectedOriginResourceName = item;
    this.isVisible = true;
  }
  handleCancel() {
    this.isVisible = false;
  }
  async createQuery() {
    let _sp = await this._UdtService.request({
      action: this._UdtService.actions.getEntityQuery,
      method: ApiMethods.post,
      body: {
        fullTableName:this.selectedOriginResourceName ,
    allCols: this.allCols,
      IncludeParent: this.includeParent,
      },
    });
    if (_sp.succeed) {
      this.cleanValues();
      this.selectedResourceTypeItem =
        this.resourceTypeItems.find(
          (typeItem) => typeItem.resourceTypeItem === resourceTypeItem.query,
        ) || null;
          this.isVisible = false;
      this.initialQuery = _sp.data;
      this.query = _sp.data;
    } else {
        this._messageBox.error(_sp.data);
        
    }
  }
  resourceExcelChanged(e: any) {
    if (e.target.files?.length > 0) {
      this.resourceExcelFile = e.target.files[0];
    } else {
      this.resourceExcelFile = null;
    }
  }
  //////////////////////////////////////////////////////////////////////////////////
  async provideResourceNames() {
    this.originResourceNames = [];
    this.originResourceNamesAll = [];
    switch (this.selectedResourceTypeItem?.resourceTypeItem) {
      case resourceTypeItem.table:
        let resp = await this._resource.request({
          action: this._resource.actions.resourceTables,
          method: ApiMethods.post,
          body: {
            id: this.selectedSqlConnection.id,
          },
        });
        console.log('resource names --> ', resp);
        if (resp.succeed) {
          this.originResourceNames = resp.data;
          this.originResourceNamesAll = resp.data;
        }
        break;
      case resourceTypeItem.view:
        let resp2 = await this._resource.request({
          action: this._resource.actions.resourceViews,
          method: ApiMethods.post,
          body: {
            id: this.selectedSqlConnection.id,
          },
        });
        console.log('resource names --> ', resp2);
        if (resp2.succeed) {
          this.originResourceNames = resp2.data;
          this.originResourceNamesAll = resp2.data;
        } else {
          console.error(
            'resource error --> ',
            this.g[this._language.lang].ErrorMessage,
          );
        }

        break;
      case resourceTypeItem.form:
        // let resp3 = await this._formsService
        //   .request({
        //     action: this._formsService.actions.getMetaData,
        //     method: ApiMethods.get
        //   });
        // console.log('resource names --> ', resp3);
        // if (resp3.succeed) {
        //   console.log(resp3.data);

        //   this.originResourceNamesFormsAll = resp3.data;//.map((item: { description: string }) => item.description);
        //   //this.originResourceNamesAll = resp3.data;//.map((item: { description: string }) => item.description);
        // } else { console.error('resource error --> ', this.g[this._language.lang].ErrorMessage); }
        let resp3 = await this._resource.request({
          action: this._resource.actions.resourceTables,
          method: ApiMethods.post,
          body: {
            id: this.selectedSqlConnection.id,
          },
        });
        console.log('resource names --> ', resp3);
        if (resp3.succeed) {
          this.originResourceNames = resp3.data;
          this.originResourceNamesAll = resp3.data;
        }
        break;

      default:
        break;
    }
  }
  showConfirmationDialog() {
    if (this.validateInputs()) {
      this._modal.confirm({
        nzTitle: this.g[this._language.lang].sureSavingInformation,
        nzOnOk: () => this.save(),
      });
    }
  }

  validateInputs(): boolean {
    if (this.resourceName.length === 0) {
      this._messageBox.error(this.g[this._language.lang].sourceTitleNotEntered);
      return false;
    }
    if (this.resourceAlias.length === 0) {
      this._messageBox.error(this.g[this._language.lang].nicknameNotEntered);
      return false;
    }
    if (!this.selectedResourceType) {
      this._messageBox.error(this.g[this._language.lang].selectSourceType);
      this.resourceTypeError = true;
      return false;
    }
    if (!this.selectedDataTransferType) {
      this._messageBox.error(
        this.g[this._language.lang].specifyTypeDataTransfer,
      );
      this.dataTransferTypeError = true;
      return false;
    }
    if (
      !this.cronExpression &&
      this.selectedDataTransferType.dataTransferType ==
        dataTransferType.scheduled
    ) {
      this._messageBox.error('زمان و دوره اجرا را مشخص کنید!');
      this.cronExpressionError = true;
      return false;
    }
    if (
      this.selectedResourceType.resourceType === resourceType.Sql &&
      !this.selectedSqlConnection
    ) {
      this._messageBox.error(
        this.g[this._language.lang].firstYouHavetoChooseYourConnection,
      );
      this.sqlConnectionError = true;
      return false;
    }
    if (
      this.selectedResourceType.resourceType === resourceType.Sql &&
      this.selectedSqlConnection.id > 0 &&
      !this.selectedResourceTypeItem
    ) {
      this._messageBox.error(
        this.g[this._language.lang].noneResourceHaveBeenSelected,
      );
      this.resourceTypeItemError = true;
      return false;
    }
    if (
      this.selectedResourceType.resourceType === resourceType.Sql &&
      this.selectedSqlConnection.id > 0 &&
      this.selectedResourceTypeItem.resourceTypeItem > 0 &&
      !this.selectedOriginResourceName
    ) {
      if (
        this.selectedResourceTypeItem?.resourceTypeItem ===
          resourceTypeItem.query &&
        this.query.length < 4
      ) {
        this._messageBox.error(
          this.g[this._language.lang].typeUseResourceNotSpecified,
        );
        this.originResourceNameError = true;
        return false;
      }
    }
    if (
      this.selectedResourceType.resourceType === resourceType.Excel &&
      !this.resourceExcelFile
    ) {
      this._messageBox.error(this.g[this._language.lang].excelFileNotSelected!);
      return false;
    }
    return true;
  }

  save() {
    this.loading = true;

    if (this.selectedResourceType.resourceType === resourceType.Excel)
      this.uploadExcel();

    if (
      this.selectedDataTransferType.dataTransferType ===
        dataTransferType.scheduled &&
      this.selectedResourceTypeItem.resourceTypeItem === resourceTypeItem.query
    ) {
      this.sendCreateResourceQueryScheduledRequest();
      return;
    } else if (
      this.selectedDataTransferType.dataTransferType ===
      dataTransferType.scheduled
    ) {
      this.sendCreateResourceSqlScheduledRequest();
      return;
    }

    if (
      this.selectedResourceTypeItem.resourceTypeItem === resourceTypeItem.query
    )
      this.sendCreateResourceQueryRequest();
    else this.sendCreateResourceRequest();
  }

  openExcelDatatypesConfirm(data: {
    uploadedUrl: string;
    excelInfoes: Array<{ key: string; value: string }>;
  }): void {
    const modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ExcelDatatypesConfirmComponent,
      nzTitle: ``,
      nzWrapClassName: 'user_roles_crud_modal_page',
      nzOnOk: () => {
        const instance =
          modal.getContentComponent() as ExcelDatatypesConfirmComponent;
        const editedColumns = instance.saveChanges();

        if (editedColumns) {
          console.log(editedColumns);
          this.sendCreateResourceExcelRequest(editedColumns, data.uploadedUrl);
          return true;
        } else {
          // Prevent the modal from closing if there are validation errors
          return Promise.reject('Validation failed');
        }
      },
    });
    modal.componentInstance.data = data;
  }

  async uploadExcel() {
    this.loading = true;
    const formData = new FormData();
    formData.append('file', this.resourceExcelFile);
    this._messageBox.loading(this.g[this._language.lang].UploadingExcelfile);

    let resp = await this._resource.request({
      action: this._resource.actions.uploadExcel,
      method: ApiMethods.post,
      contentType: 'multipart/form-data',
      body: formData,
    });
    this.loading = false;
    if (resp.succeed) this.openExcelDatatypesConfirm(resp.data);
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
    this.router.navigateByUrl('/panel/dashboard/resource-list');
  }
  async sendCreateResourceRequest() {
    let resp = await this._resource.request({
      action: this._resource.actions.create,
      method: ApiMethods.post,
      body: {
        name: this.resourceName,
        resourceTypeId: resourceType.Sql,
        dataTransferType: this.selectedDataTransferType.dataTransferType,
        sqlDbConnectionInfoId:
          this.selectedResourceTypeItem.resourceTypeItem ==
          resourceTypeItem.form
            ? 2 /* FormsDb SqlDbConnectionId */
            : this.selectedSqlConnection.id,
        categoryId: this.selectedCategory?.id,
        resourceTypeItemId: 2,
        originResourceName: this.selectedOriginResourceName,
        originDatabaseName: this.selectedSqlConnection.databaseName,
        resourceAlias: this.resourceAlias,
      } as IResource,
    });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.success(resp.message);
      }
      this.router.navigateByUrl('/panel/dashboard/resource-list');
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
  }
  async sendCreateResourceQueryRequest() {
    let resp = await this._resource.request({
      action: this._resource.actions.createQuery,
      method: ApiMethods.post,
      body: {
        name: this.resourceName,
        resourceTypeId: resourceType.Query,
        dataTransferType: this.selectedDataTransferType.dataTransferType,
        sqlDbConnectionInfoId: this.selectedSqlConnection.id,
        categoryId: this.selectedCategory?.id,
        resourceTypeItemId: this.selectedResourceTypeItem.resourceTypeItem,
        originResourceName: this.selectedOriginResourceName,
        originDatabaseName: this.selectedSqlConnection.databaseName,
        resourceAlias: this.resourceAlias,
        query: this.query,
      } as IResource,
    });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.success(resp.message);
      }
      this.router.navigateByUrl('/panel/dashboard/resource-list');
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
  }

  async sendCreateResourceSqlScheduledRequest() {
    let resp = await this._resource.request({
      action: this._resource.actions.createSqlScheduled,
      method: ApiMethods.post,
      body: {
        name: this.resourceName,
        resourceTypeId: this.selectedResourceType.resourceType,
        dataTransferType: this.selectedDataTransferType.dataTransferType,
        sqlDbConnectionInfoId: this.selectedSqlConnection.id,
        categoryId: this.selectedCategory?.id,
        resourceTypeItemId: this.selectedResourceTypeItem.resourceTypeItem,
        originResourceName: this.selectedOriginResourceName,
        originDatabaseName: this.selectedSqlConnection.databaseName,
        resourceAlias: this.resourceAlias,
        cronExpression: this.cronExpression,
      } as IResource,
    });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.success(resp.message);
      }
      this.router.navigateByUrl('/panel/dashboard/resource-list');
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
  }

  async sendCreateResourceQueryScheduledRequest() {
    let resp = await this._resource.request({
      action: this._resource.actions.createQueryScheduled,
      method: ApiMethods.post,
      body: {
        name: this.resourceName,
        resourceTypeId: resourceType.Query,
        dataTransferType: this.selectedDataTransferType.dataTransferType,
        sqlDbConnectionInfoId: this.selectedSqlConnection.id,
        categoryId: this.selectedCategory?.id,
        resourceTypeItemId: this.selectedResourceTypeItem.resourceTypeItem,
        originResourceName: this.selectedOriginResourceName,
        originDatabaseName: this.selectedSqlConnection.databaseName,
        cronExpression: this.cronExpression,
        resourceAlias: this.resourceAlias,
        query: this.query,
      } as IResource,
    });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.success(resp.message);
      }
      this.router.navigateByUrl('/panel/dashboard/resource-list');
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
  }
  async sendCreateResourceExcelRequest(excelInfo: any, fileName: string) {
    this.loading = true;
    let resp = await this._resource.request({
      action: this._resource.actions.createExcel,
      method: ApiMethods.post,
      body: {
        name: this.resourceName,
        resourceTypeId: this.selectedResourceType.resourceType,
        dataTransferType: this.selectedDataTransferType.dataTransferType,
        sqlDbConnectionInfoId: 1, //this.selectedSqlConnection.id,
        categoryId: this.selectedCategory?.id,
        resourceTypeItemId: null,
        originResourceName: this.resourceExcelFile.name,
        originDatabaseName: '', //backend-db-name
        resourceAlias: this.resourceAlias,
        excelInfoes: excelInfo,
        fileName: fileName,
      } as IResource,
    });
    this.loading = false;
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.success(resp.message);
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
  }
  search(e) {
    const searchValue = e.target.value.toLowerCase(); // Normalize the search term
    const filteredResults = this.originResourceNamesAll.filter(
      (name) => name.toLowerCase().includes(searchValue), // Filter the array
    );
    this.originResourceNames = [];
    this.originResourceNames = filteredResults;
  }

  onRsourceList() {
    this.router.navigate(['/panel/dashboard/resource-list']);
  }
}
