import { Component, EventEmitter, Output } from "@angular/core";
import { FormAdminService } from "../../services/form-admin.service";
import { NzMessageService } from "ng-zorro-antd/message";
import { ApiMethods, ArraysService, LanguageService } from 'common-services'
import { globalization } from 'common-services'
import { Router } from "@angular/router";
import { FormControl, FormGroup } from "@angular/forms";
import { PrintTemplateService } from 'common-services';
import { NzModalService } from "ng-zorro-antd/modal";
import { CreateFormComponent } from "../createForm/createForm.component";
import { NzTableQueryParams } from "ng-zorro-antd/table";
export const ListTitles = [
  //{ name: 'formName', displayName: 'formName', type: 'string' },
  { name: 'setting', displayName: 'setting', type: 'action' },
]
@Component({
  selector: 'tableList',
  templateUrl: './tableList.component.html',
  styleUrls: ['./tableList.component.scss'],
  standalone: false
})
export class TableListComponent {

  phrase: FormControl = new FormControl('', []);
  myForm2: FormGroup = new FormGroup({
    phrase: this.phrase
  });
  listTable: any;
  allListTable: any;
  entityTable: any;
  tableTitles = ListTitles;
  g = globalization;
  isUploadModalVisible: boolean = false;
  @Output() tabTitleW: EventEmitter<string>;
  myForm: FormGroup = new FormGroup({
    entityName: new FormControl(''),
    templateName: new FormControl(''),
    fileUpload: new FormControl(null),
    isDefault: new FormControl(false),
  });
  pageIndex: number = 1;
  pageSize: number = 20;
  constructor(private _FormAdminService: FormAdminService,
    private nzMessageService: NzMessageService, private router: Router
    , private printTemplateService: PrintTemplateService, public _language: LanguageService
    , private _modalService: NzModalService, private _array: ArraysService
  ) {
    this.tabTitleW = new EventEmitter<string>();
  }
  getDataSearch() {
    var val = this.myForm2.controls['phrase'].value;
    if (!val) {
      this.listTable = this.allListTable;
    }
    var data = this.allListTable.filter(t =>
      t.description && t.description.toLowerCase().includes(val)
    );
    this.listTable = data;
  }
  ngOnInit(): void {
    this.getData();
  }
  tableQueryChanged(e: NzTableQueryParams) {
    console.log('query params --> ', e);
    this.pageIndex = e.pageIndex;
    let sortItem = e.sort.find(s => s.value);
    if (!(!sortItem)) {
      this.listTable = this._array.sort(this.listTable, sortItem);
    }
  }
  async deleteRow(entityName: string) {
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.deleteForm,
      method: ApiMethods.delete,
      query: this._FormAdminService.encodeQueryData({ entityName: entityName })
    });
    if (resp.succeed) {
      this.getData();
    }
    else {
      console.log(resp.message);
      this.nzMessageService.error(resp.message);
    }
  }
  navigateToCreateForm(items: any) {
    this.router.navigate(['/panel/formAdmin/createForm'],
      { queryParams: { tableName: items.schemaName + '.' + items.tableName } });
  }
  navigateToSubForm(items: any) {
    this.router.navigate(['/panel/formAdmin/createForm'], { queryParams: { tableName: items.schemaName + '.' + items.tableName, isSubForm: true } });
  }
  resetFilter() {
    this.phrase.setValue('');
    this.getData();
  }
  showForm(items) {
    this.router.navigate(['/panel/forms/' + items.schemaName + '.' + items.tableName], {});
  }

  async getData(sortItem?: any) {
    this.listTable = [];
    this.allListTable = [];
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getUdtTable,
      method: ApiMethods.get,
      query: this._FormAdminService.encodeQueryData(sortItem ? { ...sortItem } : { })
    });
    if (resp.succeed) {

      this.listTable = resp.data;
      this.allListTable = resp.data;
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  search(e) {
    var val = e.target.value.toLowerCase();
    if (!val) {
      this.listTable = this.allListTable;
    }

    var data = this.allListTable.filter(t =>
      (t.description && t.description.toLowerCase().includes(val)) || (t.tableName && t.tableName.toLowerCase().includes(val))
    );
    this.listTable = data;
  }
  async openUploadModal(entity) {
    this.isUploadModalVisible = true;
    this.myForm.controls['entityName'].setValue(entity);
    let resp = await this.printTemplateService.request({
      action: this.printTemplateService.actions.getPrintTemplatesByEntity,
      method: ApiMethods.get,
      query: this.printTemplateService.encodeQueryData({ entityName: entity })
    });
    if (resp.succeed) {
      console.log(resp.data);
      this.entityTable = resp.data;
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.myForm.patchValue({ fileUpload: file });
    }
  }
  async handleOk() {
    var model = this.myForm.value;
    const formData = new FormData();
    formData.append('entityName', model.entityName);
    formData.append('templateName', model.templateName);
    formData.append('isDefault', model.isDefault);
    formData.append('fileUpload', model.fileUpload);
    let resp = await this.printTemplateService.request({
      action: this.printTemplateService.actions.addPrintTemplate,
      method: ApiMethods.post,
      contentType: 'multipart/form-data',
      body: formData
    });
    if (resp.succeed) {
      this.nzMessageService.success(this.g[this._language.lang].msg1);
      this.myForm.reset();
      this.isUploadModalVisible = false;
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  handleCancel() {
    this.myForm.reset();
    this.isUploadModalVisible = false;

  }
  formRoute(route: string) {
    this.tabTitleW.emit(route);
  }
  async deleteFile(id) {
    let resp = await this.printTemplateService.request({
      action: this.printTemplateService.actions.deletePrintTemplate,
      method: ApiMethods.delete,
      query: this.printTemplateService.encodeQueryData({ id: id })
    });
    if (resp.succeed) {
      this.entityTable = this.entityTable.filter(t => t.id != id);
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }

  openFormDesign(item: any, isSubForm?: any) {
    let modal = this._modalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: CreateFormComponent,
      nzData: isSubForm ? { isSubForm: true, parentEntityName: `${item.schemaName}.${item.tableName}` }
                        : { isSubForm: false, tableName: `${item.schemaName}.${item.tableName}`},
      nzTitle: `${item.schemaName}.${item.tableName}`,
      nzWrapClassName: 'create-form-modal',
      nzFooter: '   ',
      nzWidth: '100vw',
      nzStyle: {
        height: '100vh',
        padding: '0',
        margin: '0',
        overflow: 'hidden',
        top: '10px'
      },
      nzBodyStyle: {
        height: 'calc(95vh - 4rem)',
        overflow: 'auto'
      },
    });
    modal.afterOpen.subscribe(e => {
      if (!isSubForm) {
        modal.componentInstance.tableName = `${item.schemaName}.${item.tableName}`;        
      }
      modal.componentInstance.isSubform = isSubForm ? true : false;
    });
    modal.afterClose.subscribe((e) => {
     // this.getData();
    });
  }
}