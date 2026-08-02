import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  SimpleChanges,
} from '@angular/core';
import { UdtService } from '../../services/udt.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FormsHttpService } from 'common-services';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ExportType, IPrintTemplate } from '../../models/data.models';
import { HttpResponse } from '@angular/common/http';
import { NzModalService } from 'ng-zorro-antd/modal';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import {
  globalization,
  //IDBService,
  IDBCoreTablesService,
  environment,
  indexedDbDataStatus,
  FileHelperService,
  ApiMethods,
  TestService,
  LanguageService,
  IResponseModel,
} from 'common-services';
import { evaluate } from 'mathjs';
import * as math from 'mathjs';
import moment from 'jalali-moment';
import { ManageAttachmentsComponent } from '../manage-attachments/manage-attachments.component';
import { ImportExcelModalComponent } from '../import-excel-modal/import-excel-modal.component';
import {
  MoneyPipe,
  Num2LetterPipe,
  ReportViewerComponent,
  toJalaliPipe,
} from 'common-modules';
import { recordHistoryModalComponent } from '../recordHistoryModal/recordHistoryModal.Component';
import { RendererComponent } from '../renderer/renderer.component';
import { SendEmailModalComponent } from '../sendEmailModal/sendEmailModal.Component';
import { FlowDesignerComponent } from '../designer/flow-designer.component';
import { FormWidgetService } from '../../services/FormWidget.service';
import { FormChartComponent } from 'shareFormsArchive';
import { FlowDesignerCamundaComponent } from '../designer-camunda/flow-designer-camunda.component';

@Component({
  selector: 'grid-view',
  templateUrl: 'grid-view.component.html',
  styleUrl: 'grid-view.component.scss',
  standalone: false,
})
export class GridViewComponent implements OnInit {
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  colCount: number = 0;
  //************************ */
  @Input() formKey: string;
  @Input() refresh: number = 0;
  @Input() editId: number = 0;
  @Input() readonly: boolean = false;
  @Input() specialAccesses: any[] = [];
  //@Input() formTempStatus: number = null;
  @Input() constantFilters: any[] = [];
  @Input() dependentBatchGrid: any;
  @Input() formMetadataInput: any;
  @Input() dataEntry: DataEntryComponent;
  @Input() parentEntityName: string = '';
  myForm: FormGroup = new FormGroup({});
  @Output() syncCommand: EventEmitter<any> = new EventEmitter();
  @Output() setFormCommand: EventEmitter<any> = new EventEmitter();
  @Output() getFormCommand: EventEmitter<any> = new EventEmitter();
  @Output() beforeOpenSubform = new EventEmitter();
  @Output() afterCloseSubform = new EventEmitter();
  ngModelBindings: { [key: string]: any } = {};
  floatDetailed: any = [];

  dependentsData: any = [];
  EditableEditItem: any;
  loading = false;
  isEditMode: boolean = false;
  indeterminate = false;
  setOfCheckedId: any;
  setOfIndexId: any;
  isCollapsed: boolean = true;
  checked = false;
  filterVisible: boolean = false;
  hasTempData: boolean = false;
  queryResult: any[];
  queryColumns: any[] = [];
  children: any[] = [];
  childrenData: any[] = [];
  listOfData: any;
  columnsGrid: any;
  pageSize: any = '10';
  pageIndex: number = 0;
  totalRecords: number = 0;
  needToSynch: boolean = false;
  frontPagination: boolean = false;
  sorts: any[] = [];
  filters: any[] = [];
  filterForm: FormGroup = new FormGroup({});
  columnsLenght: number = -1;
  claims: any[] = [];
  profile: any = {};
  isTotalRecord: boolean = false;
  printTemplates: IPrintTemplate[] = [];
  indexDBChildData: any = [];
  g = globalization;
  visible: boolean = false;
  useOffline: boolean = false;
  IsSys: boolean = false;
  formWidgetData: any;
  selectedRowId: any | null = null;
  constructor(
    private _test: TestService,
    //private _idb: IDBService,
    private _idbCoreTable: IDBCoreTablesService,
    private _udtService: UdtService,
    private _messageBox: NzMessageService,
    private _formsService: FormsHttpService,
    private _fileHelper: FileHelperService,
    private _modal: NzModalService,
    private _toJalaliPipe: toJalaliPipe,
    private fb: FormBuilder,
    public _language: LanguageService,
    private _moneyPipe: MoneyPipe,
    private _num2LetterPipe: Num2LetterPipe,
    //*********** */
    private renderer: Renderer2,
    private elRef: ElementRef,
    private _formWidgetService: FormWidgetService,
  ) { }
  ngOnInit() {
    this.filterForm.addControl('Ɵ' + 'CreateDate', new FormControl(''));
    this.filterForm.addControl('λ' + 'CreateDate', new FormControl(''));
    this.getFormWidget();
  }

  initResize(event: MouseEvent, column: string) {
    // setTimeout(() => {
    event.preventDefault();
    this.currentCol = column;
    console.log('currentCol =' + this.currentCol);
    const th = (event.target as HTMLElement).closest('th');
    if (th) {
      this.startWidth = th.getBoundingClientRect().width;
      console.log('startWidth =' + this.startWidth);
      this.startX = event.clientX;
      this.mouseMoveListener = this.renderer.listen(
        'document',
        'mousemove',
        (e) => this.onMouseMove(e),
      );
      this.mouseUpListener = this.renderer.listen('document', 'mouseup', () =>
        this.stopResize(),
      );
    }
    //  }, 300);
  }
  onMouseMove(event: MouseEvent) {
    if (!this.currentCol) return;
    const dx = event.clientX - this.startX;
    console.log('dx =' + dx);
    const index = this.getColumnIndex(this.currentCol);
    console.log('index =' + index);
    if (index < 0) return;
    const newWidth = Math.max(60, this.startWidth + dx);
    const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');

    const th = thList[index] as HTMLElement;
    console.log('th =' + th);
    if (th) {
      th.style.width = `${newWidth}px`;
      let tbl = document.getElementById('tblResizable');
      //tbl.colgroup
      console.log('newWidth =' + newWidth);
    }
  }

  stopResize() {
    this.currentCol = null;
    if (this.mouseMoveListener) {
      this.mouseMoveListener();
    }
    if (this.mouseUpListener) {
      this.mouseUpListener();
    }
  }
  async getFormWidget() {
    let resp = await this._formWidgetService.request({
      action: this._formWidgetService.actions.getFormWidget,
      method: ApiMethods.get,
      query: this._formWidgetService.encodeQueryData({
        entityName: this.formKey,
      }),
    });
    if (resp.succeed) {
      this.formWidgetData = resp.data;
    }
  }
  private getColumnIndex(column: string): number {
    let r = -1;
    for (let i = 0; i < this.colCount; i++) {
      if (column === this.columnsGrid[i].formControlName) {
        r = i;
      }
      // this.columnsGrid.forEach(element => {
      //   if (column === element.formControlName) {
      //     r = element.i;
      //   }
      // });
    }
    return r;
  }
  //********************* */
  visibleChange(index?: number): void {
    //disable other filters in other index
    for (let i = 0; i < this.columnsGrid.length; i++) {
      if (i != index) {
        this.columnsGrid[i].showFilter = false;
      }
    }
    if (index == -1) {
      this.filterVisible = true;
    } else {
      this.filterVisible = false;
      this.columnsGrid[index].showFilter = true;
    }
  }
  handleCancelFilter(index?) {
    if (index == -1) {
      this.filterVisible = false;
    } else {
      this.columnsGrid[index].showFilter = false;
    }
  }
  handleOkFilter(index?) {
    if (index == -1) {
      this.filterVisible = false;
    } else {
      this.columnsGrid[index].showFilter = false;
    }

    this.queryOnUdt();
  }
  showFilterModal() {
    this.filterVisible = true;
  }
  onItemChecked(id: any, checked: boolean, index: any): void {

    if (checked) {
      this.setOfCheckedId = id;
      this.setOfIndexId = index;
    }

    //delete all another checked
    this.indeterminate = false;
    // Called when a row’s checkbox is toggled
    if (
      this.selectedRowId ===
      this.setOfCheckedId[
      id.tempStatus == 0 ? 'Id' : this.formKey.split('.')[1] + '_Id'
      ]
    ) {
      // Optional: toggle off
      this.selectedRowId = null;
    } else {
      this.selectedRowId =
        this.setOfCheckedId[
        id.tempStatus == 0 ? 'Id' : this.formKey.split('.')[1] + '_Id'
        ];
    }
    console.log('checked = ' + checked);
    console.log('indexd = ' + index);
    console.log('this.selectedRowId = ' + this.selectedRowId);
  }
  toggleMenu() {
    this.isCollapsed = !this.isCollapsed;
  }
  applySettings() {
    let appSettings = window.localStorage.getItem('settings');
    if (appSettings) {
      let appSettingsObject = JSON.parse(appSettings);
      if (appSettingsObject.useOffline) {
        this.useOffline = true;
      }
    }
  }
  openChart(item) {
    const filterConfig = typeof item.filterConfigJson === 'string'
      ? JSON.parse(item.filterConfigJson)
      : item.filterConfigJson;
    this.filters.forEach(filter => {
      const matchedItem = filterConfig.find(f => f.fieldName === filter.key);
      if (matchedItem) {
        matchedItem.value = filter.value;
      }
    });
    var filterConfigJson = filterConfig;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: FormChartComponent,
      nzData: {
        filter: filterConfigJson,
        id: item.widgetId,
      },
      nzTitle: null,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '    ',
    });
  }
  async getPermissions() {
    if (this.claims.length == 0 || !this.profile.id) {
      let claimsIdb = JSON.parse(
        await this._idbCoreTable.readData('Permissions'),
      );
      if (claimsIdb.length > 0) {
        this.claims = JSON.parse(claimsIdb[0].jsonData);
      }

      let profileDb = JSON.parse(await this._idbCoreTable.readData('Profile'));
      if (profileDb && profileDb.length > 0) {
        this.profile = JSON.parse(profileDb[0].jsonData);
      }
    }
  }
  async ngOnChanges(changes: SimpleChanges) {
    //console.log('refresh --> ', this.refresh);
    if (changes['refresh']?.currentValue > 0) {
      console.log('refresh --> ', this.refresh);
      await this.getPermissions();
      //this.refresh++;
      this.getColumns(false);
      this.queryOnUdt();
      this.getPrintTemplates();
    }
  }
  checkColorConfig(item) {
    let color = '#fff';
    let r = false;
    for (const key in item) {
      let val = item[key];
      if (this.columnsGrid != undefined && this.columnsGrid.length > 0) {
        let fieldConfig = this.columnsGrid.find(
          (f) => f.formControlName == key,
        );

        if (
          fieldConfig != undefined &&
          !!fieldConfig.colorConfig &&
          fieldConfig.colorConfig != ' @null @null'
        ) {
          var split = fieldConfig.colorConfig.split('@');
          if (val != '') {
            if (split.length > 1) {
              var operator = split[1].trim();
              var compareValue = split[0].trim();
              switch (operator) {
                case '>':
                case '>=':
                case '<':
                case '<=':
                  var numData = Number(val);
                  var numCompareValue = Number(compareValue);
                  if (isNaN(numData) || isNaN(numCompareValue)) {
                    r = true;
                  }
                  var result =
                    operator === '>'
                      ? numData > numCompareValue
                      : operator === '>='
                        ? numData >= numCompareValue
                        : operator === '<'
                          ? numData < numCompareValue
                          : numData <= numCompareValue;

                  r = !result;
                  break;
                case '==':
                  r = !val == compareValue;
                  break;
                case '===':
                  r = !val === compareValue;
                  break;
                case '!=':
                  r = !val != compareValue;
                  break;
                case '!==':
                  r = !val !== compareValue;
                  break;
                case 'includes':
                  r = !String(val).includes(compareValue);
                  break;
                case 'startsWith':
                  r = !String(val).startsWith(compareValue);
                  break;
                case 'endsWith':
                  r = !String(val).endsWith(compareValue);
                  break;
              }
            }
          }
          if (r) {
            color = fieldConfig.colorConfig.split('@')[2];
          }
        }
      }
    }
    return color;
  }

  pageChange(page: number) {
    this.pageIndex = page - 1;
    if (!this.frontPagination) {
      this.queryOnUdt();
    }
  }
  pageSizeChanged(e: any) {
    this.queryResult = [];
    this.frontPagination = false;
    this.pageChange(1);
    if (e == this.totalRecords) {
      this.frontPagination = true;
    }
  }
  sortAsc(colName) {
    this.onQueryChange({
      sort: [{ key: colName, value: 'ascend' }],
      filter: null,
      pageIndex: null,
      pageSize: null,
    });
  }
  sortDesc(colName) {
    this.onQueryChange({
      sort: [{ key: colName, value: 'descend' }],
      filter: null,
      pageIndex: null,
      pageSize: null,
    });
  }
  synchByServer() {
    this.syncCommand.emit();
  }
  async view() {
    let data = this.setOfCheckedId;
    for (var key in data) {
      if (data.hasOwnProperty(key)) {
        if (
          data[key] &&
          (typeof data[key] === 'string' || data[key] instanceof String)
        ) {
          var split = key.split('_Title');
          var check = `${data[split[0]]}`;
          if (split.length >= 2 && !check.includes('***')) {
            data[split[0]] = `${data[split[0]]}***${data[key]}`;
          }
        }
      }
    }
    //this.formTempStatus = null;
    if (data.tempStatus != undefined) {
      //this.formTempStatus = data.tempStatus;
      // if (this.formTempStatus == indexedDbDataStatus.update) {
      //   let normalizedData = {};
      //   let columns = data.columns.split(';');
      //   let values = data.values.split(';');
      //   for (let i = 0; i < columns.length; i++) {
      //     const item = columns[i];
      //     normalizedData[item] = values[i];
      //   }
      //   normalizedData['Id'] = data.id;

      //   this.setFormCommand.emit([normalizedData]);
      // } else 
      //   {
      this.setFormCommand.emit([data]);
      //}
      return;
    }

    this.loading = true;
    let _ = await this._test.serverHeartbit(environment.loginPath);

    if (_) {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryByIdOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: this.formKey,
          id: data[`${this.formKey.split('.')[1]}_Id`],
        },
      });
      this.loading = false;
      if (resp.succeed) {
        //JSON.parse(resp.data);
        let data = JSON.parse(resp.data);
        this.setFormCommand.emit(data);
      } else {
        if (resp.message.substring(0, 3) == 'msg') {
          this._messageBox.error(this.g[this._language.lang][resp.message]);
        } else {
          this._messageBox.error(resp.message);
        }
      }
    } else {
      this.loading = false;
      if (this.isTotalRecord == true && this.frontPagination == true) {
        this.pageIndex = 0;
        this.filters = [];
      }
    }
  }
  getQueryColumns() {
    if (this.queryColumns.length > 0) {
      const filteredColumns = this.queryColumns.filter(
        (x) => x.checked && x.formControlName != 'ParentId',
      );

      filteredColumns.forEach((column) => {
        column.showFilter = false;
      });
      this.columnsGrid = filteredColumns;
      this.colCount = filteredColumns.length;
      return filteredColumns;
    } else {
      return [];
    }
  }

  async getDependentsJson(input) {
    if (!input.recordId) {
      this.dependentsData = null;
      return;
    }
    let resp = await this._formsService.request({
      action: this._formsService.actions.getDependentsJsonBatch,
      method: ApiMethods.post,
      body: input,
    });
    if (resp.succeed) {
      this.dependentsData = JSON.parse(resp.data);

      this.dependentsData = this.dependentsData.map((item) => {
        if (typeof item.JsonResult === 'string') {
          try {
            item.JsonResult = JSON.parse(item.JsonResult);
            this.floatDetailed = [];
          } catch (e) {
            console.error('Invalid JsonResult JSON:', item.JsonResult);
            item.JsonResult = [];
          }
        }
        return item;
      });
    } else {
      this.dependentsData = null;
    }
  }
  async getColumns(isindexDb: boolean, tableName?: string) {
    let _ = await this._test.serverHeartbit(environment.loginPath);

    if (_) {
      let resp = await this._formsService.request({
        action: this._formsService.actions.getResultSetColumns,
        method: ApiMethods.get,

        query: this._formsService.encodeQueryData({
          entityName: tableName ? tableName : this.formKey,
        }),
      });
      if (resp.succeed) {
        if (!isindexDb) {
          this.queryColumns = resp.data;
          this.columnsLenght = this.queryColumns.length;

          this.filterForm = new FormGroup({});
          this.filterForm.addControl('Ɵ' + 'CreateDate', new FormControl(''));
          this.filterForm.addControl('λ' + 'CreateDate', new FormControl(''));
          for (const c of this.queryColumns) {
            if (['date', 'datetime'].indexOf(c.formControlType) > -1) {
              this.filterForm.addControl(
                'Ɵ' + c.formControlName,
                new FormControl(''),
              );
              this.filterForm.addControl(
                'λ' + c.formControlName,
                new FormControl(''),
              );
            } else {
              this.filterForm.addControl(
                c.formControlName,
                new FormControl(''),
              );
            }
          }
          this.getQueryColumns();
        }

        if (tableName) {
          this.getFormCommand.emit(tableName);
        }

        //   let current = JSON.parse(
        //     await this._idb.readData(
        //       `${tableName ? tableName : this.formKey}_columns`,
        //     ),
        //   );
        //   if (current && current.length > 0) {
        //     await this._idb.remove(
        //       `${tableName ? tableName : this.formKey}_columns`,
        //       null,
        //     );
        //   }
        //   this._idb.addData(`${tableName ? tableName : this.formKey}_columns`, {
        //     jsonData: resp.data,
        //     status: indexedDbDataStatus.stable,
        //   });
        // } else {
        //   if (resp.message.substring(0, 3) == 'msg') {
        //     this._messageBox.error(this.g[this._language.lang][resp.message]);
        //   } else {
        //     this._messageBox.error(resp.message);
        //   }
        // }
      } else {
        // let current = JSON.parse(
        //   await this._idb.readData(`${this.formKey}_columns`),
        // );
        // if (current && current.length > 0) {
        //   this.queryColumns = current[0].jsonData;
        //   this.columnsLenght = this.queryColumns.length;
        //   this.filterForm = new FormGroup({});
        //   this.filterForm.addControl('Ɵ' + 'CreateDate', new FormControl(''));
        //   this.filterForm.addControl('λ' + 'CreateDate', new FormControl(''));
        //   for (const c of this.queryColumns) {
        //     if (['date', 'datetime'].indexOf(c.formControlType) > -1) {
        //       this.filterForm.addControl(
        //         'Ɵ' + c.formControlName,
        //         new FormControl(''),
        //       );
        //       this.filterForm.addControl(
        //         'λ' + c.formControlName,
        //         new FormControl(''),
        //       );
        //     } else {
        //       this.filterForm.addControl(c.formControlName, new FormControl(''));
        //     }
        //   }
        //   this.getQueryColumns();
      }
    }
  }
  extractTitles(data: any): string {
    if (!data) return '';

    try {
      // اگر رشته است، پارس کن
      if (typeof data === 'string') {
        data = JSON.parse(data);
      }

      // اگر آرایه است
      if (Array.isArray(data)) {
        // همه Titleها را جمع کن
        const titles = data
          .filter((item) => item) // آیتم‌های null/undefined را حذف کن
          .map((item) => item.Title || item.title || '')
          .filter((title) => title.trim() !== ''); // عنوان‌های خالی را حذف کن

        return titles.join('، '); // با ویرگول فارسی جدا کن
      }

      // اگر شیء تکی است
      return data.Title || data.title || '';
    } catch (e) {
      console.error('Error extracting titles:', e);
      return '';
    }
  }
  editMod(isInsret?: boolean, index?: number, data?: any) {
    let item;
    if (!data) {
      item = this.setOfCheckedId;
    } else {
      item = data;
    }
    if (index == undefined) {
      index = this.setOfIndexId;
    }

    this.EditableEditItem = item;
    this.isEditMode = true;
    if (this.queryResult[0].insertMod && !isInsret) {
      this.queryResult.splice(0, 1);
      this.isEditMode = false;
    }
    if (item.isEditing == true) {
      item.isEditing = false;
      this.isEditMode = false;
      return;
    }
    let dataFromDataEntry = this.dataEntry.clearFieldFormats();
    for (var key in dataFromDataEntry) {
      if (dataFromDataEntry.hasOwnProperty(key)) {
        var split;
        if (
          dataFromDataEntry[key] &&
          (typeof dataFromDataEntry[key] === 'string' ||
            dataFromDataEntry[key] instanceof String)
        ) {
          split = dataFromDataEntry[key].split('***');
          if (split.length == 2) {
            dataFromDataEntry[`${key}`] = split[0];
          }
        }
      }
    }

    this.queryResult.forEach((t) => {
      t.isEditing = false;
    });
    item.isEditing = item.isEditing == undefined ? true : !item.isEditing;

    this.myForm = this.fb.group({});
    for (const key in this.queryResult[index]) {
      if (!Object.hasOwn(this.queryResult[index], key)) continue;

      const value = this.queryResult[index][key];
      var col = this.queryColumns.filter((t) => t.formControlName == key);

      if (col && col[0]?.formControlType == 'multiselect') {
        var list = value.split(',').map(Number);
        this.myForm.addControl(key, new FormControl(list));
      }

      if (col && col[0]?.formControlType == 'json') {
        if (value) {
          let data = JSON.parse(value);
          for (let index = 0; index < data.length; index++) {
            this.floatDetailed.push({
              Type: data[index].Type,
              Id: data[index].Id,
              EntityName: data[index].EntityName,
              Title: data[index].Title,
            });
            let setData = `${data[index].Id},${data[index].Type},${data[index].EntityName},${data[index].Title}`;
            this.ngModelBindings[data[index].EntityName] = setData;
          }
        }
      }
      if (
        col &&
        col[0]?.dependentField &&
        col[0]?.dependentField &&
        col[0]?.dependentDisplay
      ) {
        this.selectChange(value, col[0]);
      }
      if (col && col[0]?.formatTypes == 'Jalali') {
        if (col[0]?.formControlType == 'date') {
          var jalali = this._toJalaliPipe.transform(value);
          this.myForm.addControl(key, new FormControl(jalali));
        } else {
          var jalali = this._toJalaliPipe.transform(value, 'hasTime');
          this.myForm.addControl(key, new FormControl(jalali));
        }
      } else {
        this.myForm.addControl(
          key,
          new FormControl({
            value: col[0]?.fromBase
              ? dataFromDataEntry[col[0]?.fromBase]
              : value,
            disabled:
              key == 'IndicatorCode' || col[0]?.isReadOnly ? true : false,
          }),
        );
      }
      setTimeout(() => {
        const firstInput = document.querySelector(
          'td input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([disabled]):not([readonly])',
        ) as HTMLElement;
        if (firstInput) {
          firstInput.focus();
        }
      }, 500);
    }
    setTimeout(() => {
      this.prepareFormulaFields();
      this.setupEnterAsTabForRow(index);
    }, 100);
  }
  onSelectTable(data: any, item) {
    if (item.dependentDataField && item.dependentDataList && data) {
      var splitDataField = item.dependentDataField.split(',');
      var splitDataList = item.dependentDataList.split(',');
      for (let index = 0; index < splitDataField.length; index++) {
        this.myForm.controls[splitDataField[index]].setValue(
          data[splitDataList[index]],
        );
        this.myForm.controls[splitDataField[index]].markAsTouched();
        this.myForm.controls[splitDataField[index]].markAsDirty();
      }
    }
    //this.selectedProduct = data;
    if (data) {
      this.myForm.controls[item.formControlName].setValue(
        data[item.dependentField],
      );

      this.dateChanged(item.formControlName);
    }

    this.selectChange(data[item.dependentField].toString(), item);
  }
  addOnTable() {
    this.beforeOpenSubform.next(false);
    setTimeout(() => {
      if (this.queryResult[0]?.insertMod) {
        this.isEditMode = false;
        this.editMod(false);
        return;
      }
      if (this.queryResult[0]) {
        this.queryResult.unshift(
          Object.keys(this.queryResult[0]).reduce((obj, key) => {
            if (obj[key] != 'ParentId') {
              obj[key] = null;
            }
            if (key == 'ParentId' && obj[key] == null) {
              obj[key] = this.editId;
            }
            return obj;
          }, {}),
        );
      } else {
        this.queryResult[0] = this.dataEntry.myForm.getRawValue();
        //this.queryResult.unshift(
        this.queryResult[0] = Object.keys(this.queryResult[0]).reduce(
          (obj, key) => {
            if (obj[key] != 'ParentId') {
              obj[key] = null;
            }
            if (key == 'ParentId') {
              obj[key] = this.editId;
            }
            return obj;
          },
          {},
        );
        //  );
      }

      this.queryResult[0].insertMod = true;
      this.editMod(true, 0, this.queryResult[0]);
    }, 100);
  }
  async queryOnUdt(
    exportType: ExportType = ExportType.none,
    fileName: string = '',
    byFilter: boolean = false,
    selfId?: any,
  ) {
    this.hasTempData = false;
    if (this.editId == 0 && this.parentEntityName?.length > 0) {
      this.queryResult = [];
      this.totalRecords = 0;
      this.children = [];
      this.childrenData = [];
      this.appendTempData(true);
      return [];
    }
    //check is sys
    if (
      this.formKey != null &&
      this.formKey != '' &&
      this.formKey != undefined
    ) {
      let resp = await this._formsService.request({
        action: this._formsService.actions.getFormMetaData,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({
          FormKey: this.formKey,
        }),
      });
      if (resp.succeed) {
        this.IsSys = resp.data.isSys;
      }
    } else {
      return [];
    }
    this.provideFilters(selfId);
    this.loading = true;
    if (byFilter && this.isTotalRecord && !selfId) {
      (async () => {
        // let current = JSON.parse(
        //   await this._idb.readData(
        //     `${this.formKey}_query`,
        //     JSON.stringify({
        //       entityName: this.formKey,
        //       pageSize: this.pageSize,
        //       pageIndex: this.pageIndex,
        //       sorts: [],
        //       filters: [],
        //       exportType: 0,
        //     }),
        //   ),
        // );
        // if (current && current.length > 0) {
        //   this.totalRecords = current[0].jsonData.total;

        //   this.queryResult = JSON.parse(current[0].jsonData.list || '[]');
        // }

        var list = structuredClone(this.queryResult);
        let filter = this.filters;
        var newArray = list.filter((el) => {
          //return el.StartYear_Title == "1375"
          let result: boolean = false;
          for (var key in filter) {
            var itemKey = filter[key].key;
            if (filter[key].value === 1) {
              filter[key].value = true;
            }
            if (filter[key].value === 0) {
              filter[key].value = false;
            }
            if (itemKey.startsWith('Ɵ')) {
              new Date(el[filter[key].key.substring(1)]) >=
                new Date(filter[key].value);
            } else if (itemKey.startsWith('λ')) {
              new Date(el[filter[key].key.substring(1)]) <=
                new Date(filter[key].value);
            } else {
              result = `${el[filter[key].key]}`.includes(
                `${filter[key].value}`,
              );
            }
          }

          return result;
        });

        this.queryResult = newArray;
        this.loading = false;
      })();
      return;
    }
    //
    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      //sort in form      
      if (this.sorts.length == 0) {
        //for default
        if (this.formMetadataInput?.sortFieldName == null) {
          if (((!(this.formMetadataInput?.hierarchyKey)) && (this.parentEntityName == ''))) {
            this.sorts = [{ key: this.formKey.split('.')[1] + '_' + 'Id', value: 'descend' }];
          }
          //sort in sub form
          else if (!(this.parentEntityName == '')) {
            this.sorts = [{ key: this.formKey.split('.')[1] + '_' + 'Id', value: 'ascend' }]
          }
          //sort in  tree
          else if (this.formMetadataInput?.hierarchyKey) {
            this.sorts = [{ key: 'TotalCode', value: 'ascend' }]
          }
        }
        else {
          this.sorts = [{ key: this.formMetadataInput?.sortFieldName, value: this.formMetadataInput?.sortAsc ? 'ascend' : 'descend' }]
        }
      }
      if (exportType == ExportType.excel) {

        let resp = await this._udtService.request<HttpResponse<Blob>>({
          action: this._udtService.actions.queryOnUdt,
          method: ApiMethods.post,
          respType: 'blob',
          body: {
            entityName: this.formKey,
            pageSize: this.pageSize,
            pageIndex: byFilter ? 0 : this.pageIndex,
            sorts: this.sorts,
            filters: this.filters,
            exportType: exportType,
            hasChildren: true,
          },
        });
        this.loading = false;
        this._fileHelper.downloadBlob(resp as any, fileName);
      } else if (exportType == ExportType.word) {
        let resp = await this._udtService.request<HttpResponse<Blob>>({
          action: this._udtService.actions.queryOnUdt,
          method: ApiMethods.post,
          respType: 'blob',
          body: {
            entityName: this.formKey,
            pageSize: this.pageSize,
            pageIndex: byFilter ? 0 : this.pageIndex,
            sorts: this.sorts,
            filters: this.filters,
            exportType: exportType,
            hasChildren: true,
          },
        });
        this.loading = false;
        this._fileHelper.downloadBlob(resp as any, fileName);
      } else {
        // console.log('totalRecords --> ', this.totalRecords);
        // console.log('frontPagination --> ', this.frontPagination);
        let resp = await this._udtService.request({
          action: this._udtService.actions.queryOnUdt,
          method: ApiMethods.post,
          body: {
            entityName: this.formKey,
            pageSize: this.pageSize,
            pageIndex: byFilter ? 0 : this.pageIndex,
            sorts: this.sorts,
            filters: this.filters,
            exportType: exportType,
            allCols: true,
            hasChildren: this.frontPagination || this.useOffline,
          },
        });

        this.loading = false;
        if (resp.succeed) {
          if (selfId) {
            return JSON.parse(resp.data.list || '[]');
          }

          this.totalRecords = resp.data.total;
          // let array = JSON.parse(resp.data.list);
          ////////////////////////////////
          this.queryResult = JSON.parse(resp.data.list || '[]');
          this.children = JSON.parse(resp.data.children || '[]');
          //
          // if (this.queryResult[0]?.SelfId != undefined||this.queryResult[0]?.SelfId==null) {
          //   this.queryResult = this.reassignSelfIds(this.queryResult);
          // }
          console.log(this.queryResult);
          this.childrenData = JSON.parse(resp.data.childrenData || '[]');
          this.appendTempData();
          // for (const key in this.queryResult[0]) {
          //   if (!Object.hasOwn(this.queryResult[0], key)) continue;
          //   const value = this.queryResult[0][key];
          //   var col = this.queryColumns.filter(
          //     (t) => t.formControlName == key
          //   );
          //   if (col && col[0]?.formControlType == 'multiselect') {
          //     var list = value.split(',').map(Number);
          //     this.myForm.addControl(key, new FormControl(list));
          //   }
          //   if (col && col[0]?.formatTypes == 'Jalali') {
          //     if (col[0]?.formControlType == 'date') {
          //       var jalali = this._toJalaliPipe.transform(value);
          //       this.myForm.addControl(key, new FormControl(jalali));
          //     } else {
          //       var jalali = this._toJalaliPipe.transform(
          //         value,
          //         'hasTime'
          //       );
          //       this.myForm.addControl(key, new FormControl(jalali));
          //     }
          //   } else {
          //     this.myForm.addControl(key, new FormControl(value));
          //   }
          // }
          // let idbData = await this._idb.readData(
          //   `${this.formKey}_query`,
          //   JSON.stringify({
          //     entityName: this.formKey,
          //     pageSize: this.pageSize,
          //     pageIndex: this.pageIndex,
          //     sorts: this.sorts,
          //     filters: this.filters,
          //     exportType: exportType,
          //   }),
          // );
          // let current = JSON.parse(idbData);

          // if (current && current.length > 0) {
          //   await this._idb.remove(
          //     `${this.formKey}_query`,
          //     JSON.stringify({
          //       entityName: this.formKey,
          //       pageSize: this.pageSize,
          //       pageIndex: this.pageIndex,
          //       sorts: this.sorts,
          //       filters: this.filters,
          //       exportType: exportType,
          //     }),
          //   );
          // }
          // this._idb.addData(`${this.formKey}_query`, {
          //   jsonData: resp.data,
          //   status: indexedDbDataStatus.stable,
          //   request: JSON.stringify({
          //     entityName: this.formKey,
          //     pageSize: this.pageSize,
          //     pageIndex: this.pageIndex,
          //     sorts: this.sorts,
          //     filters: this.filters,
          //     exportType: exportType,
          //   }),
          // });
          /////HandelSubFormData////////////////////
          for (let index = 0; index < this.childrenData.length; index++) {
            let tableName = this.childrenData[index].t_name;
            let ChildData = JSON.parse(
              this.childrenData[index].jsonResult || '[]',
            );

            this.getColumns(true, tableName);
            // let current = JSON.parse(
            //   await this._idb.readData(
            //     `${tableName}_query`,
            //     JSON.stringify({
            //       entityName: tableName,
            //       pageSize: 1000,
            //       pageIndex: 0,
            //       sorts: [],
            //       filters: [],
            //       exportType: '',
            //     }),
            //   ),
            // );

            // if (current && current.length > 0) {
            //   await this._idb.remove(
            //     `${tableName}_query`,
            //     JSON.stringify({
            //       entityName: tableName,
            //       pageSize: 1000,
            //       pageIndex: 0,
            //       sorts: [],
            //       filters: [],
            //       exportType: '',
            //     }),
            //   );
            // }

            // this._idb.addData(`${tableName}_query`, {
            //   jsonData: ChildData,
            //   status: indexedDbDataStatus.stable,
            //   request: JSON.stringify({
            //     entityName: tableName,
            //     pageSize: 1000,
            //     pageIndex: 0,
            //     sorts: [],
            //     filters: [],
            //     exportType: '',
            //   }),
            // });
          }

          /////EndHandelSubFormData////////////////////
          if (this.totalRecords == this.queryResult.length && !byFilter) {
            this.isTotalRecord = true;
          } else {
            this.isTotalRecord = false;
          }
        } else {
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.error(this.g[this._language.lang][resp.message]);
          } else {
            this._messageBox.error(resp.message);
          }
        }
      }
    } else {
      this.loading = false;
      let current;
      if (this.parentEntityName?.length > 0) {
        // let child = JSON.parse(
        //   await this._idb.readData(
        //     `${this.formKey}_query`,
        //     JSON.stringify({
        //       entityName: this.formKey,
        //       pageSize: 1000,
        //       pageIndex: 0,
        //       sorts: [],
        //       filters: [],
        //       exportType: '',
        //     }),
        //   ),
        // );
        // if (child && child.length > 0) {
        //   this.indexDBChildData = child[0].jsonData.filter(
        //     (d) => d.ParentId == this.filters[0].value,
        //   );
        //   this.totalRecords = this.indexDBChildData.length;

        //   this.queryResult = this.indexDBChildData;
        // }
        this.appendTempData();
        return;
      } else {
        // current = JSON.parse(
        //   // await this._idb.readData(
        //   //   `${this.formKey}_query`,
        //   //   JSON.stringify({
        //   //     entityName: this.formKey,
        //   //     pageSize: this.pageSize,
        //   //     pageIndex: this.pageIndex,
        //   //     sorts: this.sorts,
        //   //     filters: this.filters,
        //   //     exportType: exportType,
        //   //   }),
        //   // ),
        // );
      }
      if (current && current.length > 0) {
        this.totalRecords = current[0].jsonData.total;
        this.queryResult = JSON.parse(current[0].jsonData.list || '[]');
      }
      if (this.totalRecords == this.queryResult.length) {
        this.isTotalRecord = true;
      } else {
        this.isTotalRecord = false;
      }
      this.appendTempData();
    }
  }
  selectChange(value: any, item: any) {
    let controlItem = this.dataEntry.formMetadata.fields.find(
      (f) => f.dependentFormControl == item.formControlName,
    );
    if (controlItem && controlItem?.fieldType == 'json') {
      let dependentEntity = controlItem.dependentJsonTo;
      let dependentField = controlItem.dependentJsonField;
      this.getDependentsJson({
        entityName: dependentEntity,
        dependentField: dependentField,
        recordId: `${value}`,
      });
      return;
    }
    if (item.formControlType == 'json' && value) {
      let temp = value.split(',');
      const index = temp[0];
      const type = temp[1];
      const entityName = temp[2];
      const title = temp[3];
      if (!Array.isArray(this.floatDetailed)) {
        this.floatDetailed = [];
      }
      const existingIndex = this.floatDetailed.findIndex(
        (item) => item.EntityName === entityName,
      );

      if (existingIndex !== -1) {
        this.floatDetailed[existingIndex].Type = type;
        this.floatDetailed[existingIndex].Id = index;
      } else {
        // insert new
        this.floatDetailed.push({
          Type: type,
          Id: index,
          EntityName: entityName,
          Title: title,
        });
      }
      this.dateChanged(item.formControlName);
    }
    let controlItemList = this.dataEntry.formMetadata.fields.filter(
      (f) => f.dependentFormControl == item.formControlName,
    );
    for (const element of controlItemList) {

      this.dataEntry.getDependents({
        controlName: element.formControlName,
        dependentDisplay: element.dependentDisplay,
        dependentField: element.dependentField,
        dependentFilter: element.dependentFilter.replaceAll(
          `@${element.dependentFormControl}`,
          value,
        ),
        dependentTo: element.dependentTo,
        dependentList: controlItem.dependentList,
      },
        controlItem.formControlType,).then((resp) => {
          this.dependentBatchGrid[element.formControlName] = this.dataEntry.dependents[element.formControlName];
        });
    }
  }
  async appendTempData(isSf?: boolean) {
    // let tempData = JSON.parse(
    //   await this._idb.readData(`${this.formKey}_tempSave`),
    // );
    // this.needToSynch = false;
    // if (tempData.length > 0) {
    //   this.needToSynch = true;

    //   for (const t of tempData) {
    //     this.hasTempData = true;
    //     let data = JSON.parse(t.jsonData);

    //     if (t.status == indexedDbDataStatus.add) {
    //       data.Id = t.tempKey;
    //     }
    //     if (!data.tempStatus) {
    //       data.tempStatus = t.status;
    //     }

    //     if (this.editId) {
    //       if (data.ParentId != this.editId && data.ParentId != 0) {
    //         return;
    //       }
    //     }
    //     let finalData = {};
    //     for (const key in data) {
    //       if (key != 'isEditing' && key != 'insertMod') {
    //         finalData[key] = data[key];
    //       }
    //     }
    //     this.queryResult = [...[finalData], ...(this.queryResult || [])];
    //   }
    //   this.queryResult;
    // }
  }
  async prepareFormulaFields(callForSubForm?) {
    let formulaFields = this.dataEntry.formMetadata.fields.filter(
      (f) => f.formula?.length > 0,
    );

    for (const field of formulaFields) {
      let parameters = field.formula.match(/\@[a-zA-Z\d\_]+/g);

      let hasAgg = /\b(sum|avg|min|max|count|variance)\b/gi.test(field.formula);
      let hasNumToLet = /numToLet/g.test(field.formula);

      let hasDateAdd = /\b(addDate)\b/gi.test(field.formula);

      const formula = field.formula;
      if (hasNumToLet) {
        field.formula = field.formula.replace(/numToLet/g, '');
      }
      for (const param of parameters) {
        let parameterControl = this.myForm.controls[param.replace('@', '')];
        if (parameterControl && !hasAgg) {
          parameterControl.valueChanges.subscribe((e) => {
            this.calculateFormulaValue(field, parameters, hasNumToLet);
          });
        }
      }
      if (hasNumToLet) {
        field.formula = formula;
      }
    }
  }
  calculateFormulaValue(
    field: any,
    parameters: string[],
    hasNumToLet?: boolean,
  ) {
    // Remove numToLet from formula
    let originalFormula = field.formula.replace(/numToLet/g, '');

    // Extract the date format suffix (D, M, or Y) if present
    let dateFormatSuffix = '';
    let formulaWithoutSuffix = originalFormula;
    if (
      originalFormula.endsWith(' D') ||
      originalFormula.endsWith(' M') ||
      originalFormula.endsWith(' Y')
    ) {
      dateFormatSuffix = originalFormula.slice(-1);
      formulaWithoutSuffix = originalFormula.slice(0, -2).trim();
    }

    // Collect parameter values and check for null/empty
    const paramValues: { [key: string]: string } = {};
    let hasDateParams = false;
    let dateParams: string[] = [];

    for (const param of parameters) {
      const fieldName = param.replace('@', '');
      let fieldValue = this.myForm.controls[fieldName]?.getRawValue();

      // Handle null or empty values - set to '0' immediately
      if (
        !fieldValue ||
        fieldValue === '' ||
        fieldValue === null ||
        fieldValue === undefined
      ) {
        paramValues[param] = '0';
        formulaWithoutSuffix = formulaWithoutSuffix.replaceAll(param, '0');
        continue;
      }

      const fieldValueStr = fieldValue.toString();

      // Check if it's a Jalali date
      if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(fieldValueStr)) {
        hasDateParams = true;
        dateParams.push(param);
        paramValues[param] = fieldValueStr;
      } else {
        // Handle non-date numeric values
        const numericValue = parseFloat(fieldValueStr.replaceAll(',', ''));
        paramValues[param] = isNaN(numericValue)
          ? '0'
          : numericValue.toString();
        formulaWithoutSuffix = formulaWithoutSuffix.replaceAll(
          param,
          paramValues[param],
        );
      }
    }

    // Regular calculation for non-date operations
    try {
      let evaluatedValueMath = evaluate(formulaWithoutSuffix);
      let roundedValue = math.round(evaluatedValueMath, 5);

      this.setFormValue(field, roundedValue, hasNumToLet);
    } catch (error) {
      console.log('parse error --> ', error);
      this.myForm.controls[field.formControlName].setValue('0');
    }
  }
  getInputFormat(item: any) {
    let format = this.dataEntry.formMetadata.fieldFormations.find(
      (f) => f.fieldConfigId == item.fieldId,
    );
    if (format != undefined && format.formatType == 'Gregorian') {
    }
    return format ? format.formatType : '';
  }
  setFormValue(field: any, value: number, hasNumToLet?: boolean) {
    let fieldFormations = this.getInputFormat(field);

    if (fieldFormations == 'Money') {
      this.myForm.controls[field.formControlName].setValue(
        this._moneyPipe.transform(value.toString()),
      );
    } else {
      if (hasNumToLet) {
        this.myForm.controls[field.formControlName].setValue(
          this._num2LetterPipe.transform(value.toString()),
        );
      } else {
        // Convert to integer if it's essentially a whole number
        if (Math.abs(value - Math.round(value)) < 0.00001) {
          value = Math.round(value);
        }
        this.myForm.controls[field.formControlName].setValue(value.toString());
      }
    }

    this.myForm.controls[field.formControlName].markAsDirty();
    this.myForm.controls[field.formControlName].markAsTouched();
  }
  toggle(item: any) {
    if (item.toggle) {
      let parameters = item.toggle.match(/\@[a-zA-Z\d\_]+/g);
      for (const param of parameters) {
        let formulaFields = this.columnsGrid.filter(
          (f) => f.formControlName == param.replace('@', ''),
        );
        this.myForm.controls[param.replace('@', '')].setValue(
          formulaFields[0].defaultValue ? formulaFields[0].defaultValue : '0',
        );
        this.dateChanged(param.replace('@', ''));
      }
    }
  }
  dateChanged(item: any) {
    let control = this.myForm.controls[item];
    control.markAsTouched();
    control.markAsDirty();
  }
  async saveRow() {
    if (this.isEditMode == false) {
      return;
    }
    this.isEditMode = false;
    let item = this.EditableEditItem;
    //let item = this.listOfData.filter(data => this.setOfCheckedId.has(data.id));
    var formData = this.dataEntry.clearFieldFormats(
      this.myForm.value,
      this.floatDetailed,
    );

    let editingFields: any[] = [];
    if (item.insertMod) {
      this.myForm.controls[`${this.formKey.split('.')[1]}_Id`].setValue(
        '{{id}}',
      );
      let preparedFormData = this.dataEntry.clearFieldFormats(
        this.myForm.value,
        this.floatDetailed,
      );
      let results = await this.dataEntry.checkSpecialConstraints(
        'insert',
        preparedFormData,
      );
      if (results) {
        //....................
        //console.log('continue........');

        if (preparedFormData.ParentId == 0) {
          const clone = structuredClone(preparedFormData);
          this.loading = false;
          let savingData = clone;
          savingData['tempStatus'] = indexedDbDataStatus.add;

          for (var key in savingData) {
            if (savingData.hasOwnProperty(key)) {
              if (
                savingData[key] &&
                (typeof savingData[key] === 'string' ||
                  savingData[key] instanceof String)
              ) {
                let data = savingData[key];

                var split = data.split('***');
                if (split.length == 2) {
                  savingData[`${key}`] = split[0];
                  savingData[`${key}_Name`] = split[1];
                }
              }
            }
          }
          savingData.CreateDate = new Date();
          // let id = await this._idb.addData(`${this.formKey}_tempSave`, {
          //   jsonData: JSON.stringify(savingData),
          //   status: indexedDbDataStatus.add,
          // });

          //savingData[`${this.formKey.split('.')[1]}_Id`] = id.toString();

          this._messageBox.info(
            this.g[this._language.lang].saveTemporary + ' . ',
          );
          this.queryResult[0] = savingData;
          this.queryResult[0].insertMod = false;
          this.isEditMode = false;
          this.editMod(false, 0, this.queryResult[0]);
          return;
        }

        let _ = await this._test.serverHeartbit(environment.loginPath);

        if (_) {
          let resp: IResponseModel = await this._udtService.request({
            action: this._udtService.actions.createUdt,
            method: ApiMethods.post,
            body: {
              entityName:
                this.dataEntry.formMetadata.schemaName +
                '.' +
                this.dataEntry.formMetadata.tableName,
              json: JSON.stringify(preparedFormData),
            },
          });
          if (resp.succeed) {
            this.floatDetailed = [];
            this.dependentsData = null;
            this._messageBox.success(this.g[this._language.lang][resp.message]);
            this.queryOnUdt();
          }
        }

        return;
      }
    } else {
      for (const controlName in this.myForm.controls) {
        let control = this.myForm.controls[controlName];
        if (!control.pristine && control.touched) {
          editingFields.push({
            name: controlName,
            value: formData[controlName],
          });
        }
      }

      let results = await this.dataEntry.checkSpecialConstraints(
        'edit',
        formData,
      );
      if (results) {
        let _ = await this._test.serverHeartbit(environment.loginPath);

        if (_) {
          this.loading = false;
          let resp = await this._udtService.request({
            action: this._udtService.actions.updateUdt,
            method: ApiMethods.put,
            body: {
              columns: editingFields.map((f) => f.name).join('Ɵ'),
              values: editingFields.map((f) => f.value).join('Ɵ'),
              id: formData[`${this.formKey.split('.')[1]}_Id`],
              entityName:
                this.dataEntry.formMetadata.schemaName +
                '.' +
                this.dataEntry.formMetadata.tableName,
            },
          });
          this.loading = false;
          if (resp.succeed) {
            if (resp.message.substring(0, 3) == 'msg') {
              this._messageBox.success(
                this.g[this._language.lang][resp.message],
              );
              this.queryOnUdt();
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
      }
    }
    this.isEditMode = false;
  }
  async collapse(array: readonly any[], data: any, $event: boolean) {
    if (!$event) {
      return;
    }
    var resp = await this.queryOnUdt(
      ExportType.none,
      '',
      true,
      data[`${this.formKey.split('.')[1]}_Id`],
    );
    if (resp.length > 0) {
      data.children = resp;
      if (data.children) {
        if (data.children) {
          data.children.forEach((child) => {
            child.expand = false;
            this.collapse(array, child, false);
          });
        }
      }
    } else {
      //alert('Not Found');
    }
  }
  // reassignSelfIds(data: any[]) {
  //
  //   const map = {};
  //   const roots = [];
  //   data
  //     .sort((a: { Id: number }, b: { Id: number }) => a.Id - b.Id)
  //     .reduce((_: { level: number }, node: { SelfId: any; level: number }) => {
  //       _.level = 0;
  //       if (!node.SelfId) {
  //         node.level = 0;
  //       } else {
  //         let parent = data.filter(
  //           (d) => d[`${this.formKey.split('.')[1]}_Id`] == node.SelfId
  //         )[0];
  //         node.level = parent?.level ? parent.level + 1 : 1;
  //       }
  //       return _;
  //     });
  //   data.forEach((item) => {
  //     map[item[`${this.formKey.split('.')[1]}_Id`]] = { ...item, children: [] };
  //     map[item[`${this.formKey.split('.')[1]}_Id`]].expand = false;
  //   });
  //   data.forEach((item: { SelfId: string; Id: string | number }) => {
  //     const parentId = parseInt(item.SelfId);
  //     if (parentId && map[parentId]) {
  //       map[parentId].children.push(
  //         map[item[`${this.formKey.split('.')[1]}_Id`]]
  //       );
  //     } else {
  //       roots.push(map[item[`${this.formKey.split('.')[1]}_Id`]]);
  //     }
  //   });

  //   return roots;
  // }
  // selectChange(e: any, item: any) {
  //   console.log(e);
  //   console.log(item);
  // }
  async deleteRow() {
    if (!this.setOfCheckedId) {
      return;
    }
    let data = this.setOfCheckedId; // this.listOfData.filter(data => this.setOfCheckedId.has(data.id));
    if (data.tempStatus == undefined || data.tempStatus == null) {
      this.loading = true;
      let resp = await this._formsService.request({
        action: this._formsService.actions.getSpecialAccess,
        method: ApiMethods.post,
        body: {
          formKey: this.formKey,
          recordId: data[`${this.formKey.split('.')[1]}_Id`],
        },
      });
      if (resp.succeed) {
        let access = JSON.parse(resp.data || '[]');
        this.specialAccesses = access;

        if (this.checkSpecialAccess('part.Forms.' + this.formKey + '.Delete')) {
          let resp = await this._udtService.request({
            action: this._udtService.actions.deleteUdt,
            method: ApiMethods.delete,
            query: this._udtService.encodeQueryData({
              Id: data[`${this.formKey.split('.')[1]}_Id`],
              EntityName: this.formKey,
            }),
          });
          this.loading = false;
          if (resp.succeed) {
            if (resp.message.substring(0, 3) == 'msg') {
              this._messageBox.success(
                this.g[this._language.lang][resp.message],
              );
            } else {
              this._messageBox.success(resp.message);
            }
            this.queryOnUdt();
          } else {
            if (resp.message.substring(0, 3) == 'msg') {
              this._messageBox.error(this.g[this._language.lang][resp.message]);
            } else {
              this._messageBox.error(resp.message);
            }
          }
        } else {
          this.loading = false;
          this._messageBox.error(
            this.g[this._language.lang].notAccessDeleteThisRecord,
          );
        }
      } else {
        this.loading = false;
        this._messageBox.info(this.g[this._language.lang].cannotDeleted);
        console.error('special access error --> ', resp);
      }
    } else {
      // this._idb.removeById(`${this.formKey}_tempSave`, data[`Id`]).then(() => {
      //   this.queryOnUdt();
      // });
    }
  }
  onQueryChange(params: NzTableQueryParams) {
    let sorts = [];

    for (const s of params.sort) {
      if (s.key && s.value) {
        sorts.push(s);
      }
    }

    if (sorts.length > 0) {
      console.log('grid query params --> ', sorts);
      this.sorts = sorts;
      this.queryOnUdt();
    }
  }
  isValidDate(dateString) {
    var checkSlash = dateString.split('/');
    if (checkSlash.length != 3) {
      return false;
    }
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  }
  findFilter(formcontrol) {
    let filter = this.filters?.find((element) => {
      return element.key === formcontrol;
    });
    return !!filter ? 'svg-custom' : 'svg-custom4';
  }
  provideFilters(selfId?) {
    this.filters = [];
    if (this.constantFilters?.length > 0) {
      this.filters = [...this.constantFilters];
    }
    for (const controlName in this.filterForm.controls) {
      let control = this.filterForm.controls[controlName];
      if (control.value === true) {
        control.setValue(`${1}`);
      }
      if (control.value === false) {
        control.setValue(`${0}`);
      }
      if (control.value.length > 0) {
        let relatedInfo = this.queryColumns.find(
          (c) => c.formControlName == controlName,
        );
        if (relatedInfo?.dependentTo) {
          this.filters.push({
            key: `${relatedInfo.formControlName}_${relatedInfo.dependentDisplay}`,
            value: control.value,
          });
        } else if (this.isValidDate(control.value)) {
          this.filters.push({
            key: controlName,
            value: moment
              .from(control.value as any, 'fa', 'YYYY/MM/DD')
              .locale('en')
              .format('YYYY-MM-DD'),
          });
        } else {
          this.filters.push({ key: controlName, value: control.value });
        }
      }
    }

    if (this.editId > 0) {
      this.filters.push({ key: 'ParentId', value: this.editId.toString() });
    }

    if (
      this.claims.filter(
        (c) =>
          c == 'Root' ||
          c == 'Administrator' ||
          c == 'part.Forms.' + this.formKey + '.Full' ||
          c == 'part.Forms.' + this.formKey + '.Read',
      ).length == 0
    ) {
      this.filters.push({ key: 'CreatorId', value: this.profile.id });
    }
    if (this.formMetadataInput?.hierarchyKey) {
      this.filters.push({
        key: 'SelfId',
        value: selfId ? selfId.toString() : null,
      });
    }
  }
  exportExcel() {
    this.queryOnUdt(ExportType.excel, `${this.formKey}.xlsx`);
  }
  openParent(parent, child) {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child,
        parentId: parent[`${this.formKey.split('.')[1]}_Id`],
      },
      nzTitle: child.Description,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '    ',
    });
  }
  openSubForm() {
    this.beforeOpenSubform.next(true);

    if (this.editId && this.editId > 0) {
      this.openModalInInterval();
      return;
    }

    const checkInterval = setInterval(() => {
      if (this.editId && this.editId > 0) {
        clearInterval(checkInterval);
        this.openModalInInterval();
      }
    }, 200);

    setTimeout(() => {
      clearInterval(checkInterval);
      if (!this.editId || this.editId === 0) {
        console.warn('Timeout: editId not set');
      }
    }, 10000);
  }
  private openModalInInterval() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: DataEntryComponent,
      nzData: {
        child: {
          ChildEntity: this.formKey,
          COLUMN_NAME: 'ParentId',
        },
        parentId: this.editId ? this.editId : 0,
        flowItem: {
          formMode: 'Insert',
          Id: (this.editId ? this.editId : 0).toString(),
        },
      },
      nzTitle: this.g[this._language.lang].AddRecord,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '',
    });

    window.setTimeout(() => {
      modal.updateConfig({
        nzTitle:
          this.g[this._language.lang].AddRecord +
          ` - ${modal.componentInstance.formMetadata.entityName}`,
      });
    }, 700);

    modal.afterClose.subscribe(() => {
      this.afterCloseSubform.next(true);
      this.queryOnUdt();
    });
  }
  checkSpecialAccess(key: string) {
    if (this.specialAccesses.length == 0) {
      return true;
    } else if (
      !this.specialAccesses.find((s) => s.targetForm == this.formKey)
    ) {
      return true;
    } else {
      let access = this.specialAccesses.find((s) => s.key == key);
      if (!access) {
        return true;
      } else {
        return access.value;
      }
    }
  }
  async getPrintTemplates() {
    let resp = await this._udtService.request({
      action: this._udtService.actions.getPrintTemplates,
      method: ApiMethods.get,
      query: this._udtService.encodeQueryData({ entityName: this.formKey }),
    });
    if (resp.succeed) {
      this.printTemplates = resp.data;
    }
  }
  showReportViewerModal(template: IPrintTemplate) {
    let item = this.setOfCheckedId; // this.listOfData.filter(data => this.setOfCheckedId.has(data.id));
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ReportViewerComponent,
      nzTitle: this.g[this._language.lang].printReport, // 'بارگذاری اکسل',
      nzWrapClassName: 'import-excel-modal',
      nzFooter: '   ',
      nzWidth: '100vw',
      nzStyle: {
        height: '100vh',
        padding: 0,
        margin: 0,
        overflow: 'hidden',
        top: '10px',
      },
      nzBodyStyle: {
        height: 'calc(100vh - 55px)',
        overflow: 'auto',
      },
    });
    modal.componentInstance.templateId = template.id;
    let id: string[] = this.formKey.split('.');
    let idName = id[1] + '_Id';

    modal.componentInstance.dataId = item[idName].value
      ? item[idName].value
      : item[idName];
    modal.afterClose.subscribe(() => { });
  }
  async renderPrint(template: IPrintTemplate, item: any, isWord?: boolean) {
    this.loading = true;
    let container = document.createElement('div');
    container.innerHTML = template.templateBody;
    let containerParameters =
      container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g) || [];
    let tables = container.querySelectorAll('table[data-source]');
    let resp = await this._udtService.request({
      action: this._udtService.actions.getSeperatedQuery,
      method: ApiMethods.post,
      body: {
        templateId: template.id,
        recordId: item[`${this.formKey.split('.')[1]}_Id`],
      },
    });
    if (resp.succeed) {
      let data = JSON.parse(resp.data);
      if (data.length != 0) {
        for (const jsonItem of data) {
          if (jsonItem.entityName == this.formKey) {
            let formData = JSON.parse(jsonItem.jsonText || '[]');
            for (const param of containerParameters) {
              if (formData[0][param.replace('@', '')]) {
                container.innerHTML = container.innerHTML.replaceAll(
                  param,
                  formData[0][param.replace('@', '')],
                );
              }
            }
          } else {
            //bind children data
            let childData = JSON.parse(jsonItem.jsonText || '[]');
            //console.log('child data --> ', childData, jsonItem.entityName);
            let table = container.querySelectorAll(
              `table[data-source="${jsonItem.entityName}"]`,
            );
            if (!table || table.length == 0) {
              continue;
            }
            let tempRow = table[0].querySelectorAll('tr')[1];

            let index = 1;
            for (const childDataItem of childData) {
              let tempRowHtml = tempRow.innerHTML;
              // console.log('row data --> ', childDataItem);
              // console.log('temp row --> ', tempRowHtml);
              for (const param of containerParameters) {
                if (
                  childDataItem[
                  param
                    .replace(jsonItem.entityName + '.', '')
                    .replace('@', '')
                  ]
                ) {
                  tempRowHtml = tempRowHtml.replaceAll(
                    `${param}`,
                    childDataItem[
                    param
                      .replace(jsonItem.entityName + '.', '')
                      .replace('@', '')
                    ],
                  );
                } else if (param == `@${jsonItem.entityName}.rowNumber`) {
                  tempRowHtml = tempRowHtml.replaceAll(
                    `@${jsonItem.entityName}.rowNumber`,
                    index.toString(),
                  );
                }
              }
              let tr = document.createElement('tr');
              tr.innerHTML = tempRowHtml;
              table[0].querySelector('tbody').append(tr);
              index++;
            }
            tempRow.remove();
          }
        }

        let remainingParameters =
          container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g);
        if (remainingParameters?.length > 0) {
          for (const param of remainingParameters) {
            container.innerHTML = container.innerHTML.replaceAll(param, '');
          }
        }
        //console.log('container html --> ', container.innerHTML);
        let html = document.createElement('html');
        html.innerHTML = container.innerHTML;
        console.log(html);
        if (isWord) {
          this.getWord(html.outerHTML);
        } else {
          this.printFromHtml(container.innerHTML);
        }
      }
      this.loading = false;
    }
  }
  getWord(htmlStr: string) {
    var htmlContent = htmlStr;
    var blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword',
    });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'SampleDocument.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  printFromHtml(html: string) {
    let printWindow = window.open('', 'PRINT', 'height=1600,width=1400;');
    printWindow.document.body.innerHTML = html;
    printWindow.print();
    printWindow.document.close();
    printWindow.close();
  }
  importExcelClick() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ImportExcelModalComponent,
      nzTitle: this.g[this._language.lang].UploadExcell,
      nzWrapClassName: 'import-excel-modal',
      nzFooter: '   ',
      nzWidth: '90vw',
      nzStyle: { height: '80%', overflow: 'auto' },
    });

    modal.componentInstance.formKey = this.formKey;
    modal.afterClose.subscribe(() => {
      this.queryOnUdt();
    });
  }
  importExcelChange(e: { target: { files: any[] } }) {
    let file = e.target.files[0];
    if (file) {
      alert(file.name);
    }
  }
  onManageAttachments() {
    if (this.selectedRowId > 0) {
      let item = this.setOfCheckedId; // this.listOfData.filter(data => this.setOfCheckedId.has(data.id));
      let modal = this._modal.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: ManageAttachmentsComponent,
        nzTitle: this.g[this._language.lang].manageAttachments,
        nzWrapClassName: 'attachs-modal',
        nzFooter: '   ',
        nzWidth: '80%', // Set the width of the modal
        nzStyle: { height: '80%' }, // Set the height of the modal
      });

      modal.componentInstance.record = item;
      modal.componentInstance.formKey = this.formKey;
      modal.componentInstance.parentId = this.editId;
      modal.afterClose.subscribe(() => {
        this.ngOnInit();
      });
    } else {
      this._messageBox.warning(this.g[this._language.lang].selectAnItem);
    }
  }
  recordHistoryModal() {
    let item = this.setOfCheckedId;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: recordHistoryModalComponent,
      nzTitle: this.g[this._language.lang].recordHistory,
      nzWrapClassName: 'attachs-modal',
      nzFooter: '   ',
      nzWidth: '100%', // Set the width of the modal
      nzStyle: { height: '80%' }, // Set the height of the modal
    });

    modal.componentInstance.record = item;
    modal.componentInstance.formKey = this.formKey;
    modal.componentInstance.parentId = this.editId;
    modal.afterClose.subscribe(() => {
      this.ngOnInit();
    });
  }
//     validatorField(item){
//        
//     var result=false;
//     let validators = this.formMetadataInput.validators.filter(
//           (f) => f.fieldConfigId == item.fieldId,
//         );
//          for (const v of validators) {
//           if(v.isRequired){
//             result= true;
//           }
//          }
        
// return result;
//   }
  sendEmailModal() {
    let item = this.setOfCheckedId;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: SendEmailModalComponent,
      nzTitle: this.g[this._language.lang].sendEmail,
      nzFooter: '   ',
      nzWidth: '70%', // Set the width of the modal
      nzStyle: { height: '60%' }, // Set the height of the modal
    });

    modal.componentInstance.record = item;
    modal.componentInstance.recordId = this.selectedRowId;
    modal.componentInstance.formKey = this.formKey;
    modal.componentInstance.parentId = this.editId;

    modal.afterClose.subscribe(() => {
      this.ngOnInit();
    });
  }
  onEnterKey(
    event: any,
    rowIndex: number,
    controlName: string,
    head: any,
    item: any,
  ): void {
    event.preventDefault();
    event.stopPropagation();

    // برای textarea با shift+enter اجازه بده
    if ((event.target as any).tagName === 'TEXTAREA' && event.shiftKey) {
      return;
    }

    // دریافت تمام کنترل‌های قابل focus در این ردیف
    const row = (event.target as any).closest('tr');
    if (!row) return;

    // انتخابگر برای تمام کنترل‌های ویرایشی
    setTimeout(() => {
    const selector = `
  input.enter-as-tab:not([disabled]), 
  select.enter-as-tab:not([disabled]), 
  nz-select.enter-as-tab:not(:has(input[disabled])),
  [nz-select].enter-as-tab:not(:has(input[disabled])), 
  .enter-as-tab input:not([disabled]), 
  .enter-as-tab select:not([disabled]),
  jalali-date-picker.enter-as-tab:not(:has(input[disabled])),
  .enter-as-tab jalali-date-picker:not(:has(input[disabled])),
  nz-switch.enter-as-tab:not([nzDisabled]),
  app-grid-select
`;
 
    const allFocusableElements = Array.from(row.querySelectorAll(selector));

    // Filter out hidden, display:none, and disabled elements
    const focusableElements = allFocusableElements.filter((element: any) => {
      const htmlElement = element as HTMLElement;

      // Check if element is hidden
      if (htmlElement.hidden) return false;

      // Check if element has display:none
      if (htmlElement.style.display === 'none') return false;

      // Check computed style for display:none
      const computedStyle = window.getComputedStyle(htmlElement);
      if (
        computedStyle.display === 'none' ||
        computedStyle.visibility === 'hidden'
      )
        return false;

      // Check if element has zero dimensions (hidden)
      if (
        htmlElement.offsetParent === null &&
        htmlElement.offsetWidth === 0 &&
        htmlElement.offsetHeight === 0
      )
        return false;

      // Check if it's an input and is disabled
      if (htmlElement.tagName === 'INPUT' || htmlElement.tagName === 'SELECT') {
        if ((htmlElement as HTMLInputElement).disabled) return false;
        if ((htmlElement as HTMLInputElement).readOnly) return false;
      }

      // Check for hidden type input
      if (
        htmlElement.tagName === 'INPUT' &&
        (htmlElement as HTMLInputElement).type === 'hidden'
      )
        return false;

      // Check if parent is hidden (for nested elements like nz-select inputs)
      let parent = htmlElement.parentElement;
      while (parent) {
        if (parent.hidden) return false;
        if (parent.style.display === 'none') return false;
        const parentStyle = window.getComputedStyle(parent);
        if (
          parentStyle.display === 'none' ||
          parentStyle.visibility === 'hidden'
        )
          return false;
        parent = parent.parentElement;
      }

      return true;
      
    });

    const currentIndex = focusableElements.indexOf(event.target);

    if (currentIndex > -1) {
      if (currentIndex < focusableElements.length - 1) {
        const nextElement = focusableElements[currentIndex + 1] as HTMLElement;

        if (nextElement.classList.contains('ant-select')) {
          const selectInput = nextElement.querySelector(
            'input, .ant-select-selection-search-input',
          ) as HTMLElement;
          if (selectInput) {
            selectInput.focus();
          } else {
            nextElement.focus();
          }
        } else {
          nextElement.focus();
        }
  if (nextElement.tagName === 'APP-GRID-SELECT') {
  setTimeout(() => {
    const trigger = nextElement.querySelector('.select-trigger') as HTMLElement;
    (trigger || nextElement).click();
  }, 10);
}
        if (
          nextElement.tagName === 'INPUT' &&
          (nextElement as HTMLInputElement).type !== 'checkbox'
        ) {
          setTimeout(() => {
            (nextElement as HTMLInputElement).select();
          }, 10);
        }
      } else {
        setTimeout(() => {
          this.saveRow();
          var jalali = document.getElementsByTagName('jdp-container') as any;

          for (var i = 0; i < jalali.length; i++) {
            jalali[i].style.display = 'none';
          }
          if (jalali.length > 0) {
            jalali[0].style.display = 'none';
          }
          Array.from(jalali).forEach((element: any) => {
            element.style.display = 'none';
          });

          setTimeout(() => {
            const modal = this._modal.confirm({
              nzTitle: `${this.g[this._language.lang].addToTable}`,
              nzContent: `<b>${this.g[this._language.lang].msg71}</b>`,
              nzOkText: `${this.g[this._language.lang].yes}`,
              nzCancelText: `${this.g[this._language.lang].no}`,
              nzOkDanger: true,
              nzIconType: 'info-circle',
              nzOnOk: () => {
                this.addOnTable();
              },
              nzOnCancel: () => { },
            });

            // Add keyboard event listener for Enter key
            const handleKeyDown = (event: KeyboardEvent) => {
              if (event.key === 'Enter') {
                setTimeout(() => {
                  event.preventDefault();
                  modal.triggerOk(); // Trigger the OK action
                  document.removeEventListener('keydown', handleKeyDown); // Clean up
                }, 500);
              }
            };

            document.addEventListener('keydown', handleKeyDown);

            // Focus on first visible and enabled input after modal closes
            modal.afterClose.subscribe(() => {
              document.removeEventListener('keydown', handleKeyDown); // Clean up listener

              // Focus on the first input element in a td that is visible and enabled
              setTimeout(() => {
                const allInputs = document.querySelectorAll('td input');

                // Find the first input that is visible and enabled
                const firstValidInput = Array.from(allInputs).find(
                  (input: any) => {
                    const htmlInput = input as HTMLElement;

                    // Check if input itself is hidden
                    if (htmlInput.hidden) return false;
                    if (htmlInput.style.display === 'none') return false;
                    if ((htmlInput as HTMLInputElement).type === 'hidden')
                      return false;
                    if ((htmlInput as HTMLInputElement).type === 'checkbox')
                      return false;
                    if ((htmlInput as HTMLInputElement).type === 'radio')
                      return false;
                    if ((htmlInput as HTMLInputElement).disabled) return false;
                    if ((htmlInput as HTMLInputElement).readOnly) return false;

                    // Check computed style
                    const computedStyle = window.getComputedStyle(htmlInput);
                    if (
                      computedStyle.display === 'none' ||
                      computedStyle.visibility === 'hidden'
                    )
                      return false;

                    // Check if element is actually visible (has dimensions)
                    if (htmlInput.offsetParent === null) return false;

                    // Check parent elements (td, tr, table, etc.)
                    let parent = htmlInput.parentElement;
                    while (parent) {
                      if (parent.hidden) return false;
                      if (parent.style.display === 'none') return false;
                      const parentStyle = window.getComputedStyle(parent);
                      if (
                        parentStyle.display === 'none' ||
                        parentStyle.visibility === 'hidden'
                      )
                        return false;
                      parent = parent.parentElement;
                    }

                    return true;
                  },
                ) as HTMLElement;

                if (firstValidInput) {
                  firstValidInput.focus();
                  // Optionally select text in the input
                  if (
                    firstValidInput.tagName === 'INPUT' &&
                    (firstValidInput as HTMLInputElement).type === 'text'
                  ) {
                    (firstValidInput as HTMLInputElement).select();
                  }
                }
              }, 500);
            });
          }, 200);
        }, 100);
      }
    }
    }, 150);
  }
  private setupEnterAsTabForRow(rowIndex: number): void {
    const row = document.querySelector(
      `tr[formgroup]:nth-of-type(${rowIndex + 1})`,
    );
    if (!row) return;

    const focusableElements = row.querySelectorAll(
      'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
    );

    focusableElements.forEach((element: any, index: number) => {
      element.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();

          // اگر textarea با shift+enter بود، اجازه بده
          if (
            (event.target as HTMLElement).tagName === 'TEXTAREA' &&
            event.shiftKey
          ) {
            return;
          }

          if (index < focusableElements.length - 1) {
            // رفتن به فیلد بعدی
            const nextElement = focusableElements[index + 1] as HTMLElement;
            nextElement.focus();

            // برای inputها متن را انتخاب کن
            if (
              nextElement.tagName === 'INPUT' &&
              (nextElement as HTMLInputElement).type !== 'checkbox'
            ) {
              (nextElement as HTMLInputElement).select();
            }
          } else {
            // آخرین فیلد - ذخیره ردیف
            this.saveRow();
          }
        }
      });
    });
  }
  formLinkClick(item: any) {
    setTimeout(() => {
      if (this.selectedRowId > 0) {
        let modal = this._modal.create({
          nzMask: true,
          nzClosable: true,
          nzCloseOnNavigation: true,
          nzMaskClosable: false,
          nzContent: RendererComponent,
          nzData: {
            child: {
              ChildEntity: item.dependentTo,
              COLUMN_NAME: item.dependentField,
            },
            parentId: this.selectedRowId ? this.selectedRowId : 0,
            flowItem: {
              formMode: 'Insert',
              Id: (this.selectedRowId ? this.selectedRowId : 0).toString(),
            },
          },
          nzWrapClassName: 'data-entry-modal',
          nzFooter: '   ',
        });
        modal.componentInstance.formKey = item.dependentTo;
        modal.componentInstance.constantFilters.push({
          key: `=${item.dependentField}`,
          value: (this.selectedRowId ? this.selectedRowId : 0).toString(),
        });
        modal.afterClose.subscribe(() => { });
      } else {
        this._messageBox.warning(
          this.g[this._language.lang].mustSaveRecordFirst,
        );
      }
    }, 200);
  }
  flowHistory() {
    // console.log('this --> ', this);
    let selectedRowItem = this.queryResult.find(
      (row) => row[this.formKey.split('.')[1] + '_Id'] == this.selectedRowId,
    );

    this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: FlowDesignerCamundaComponent,
      nzData: {
        isOpenWorkflow: true,
        processId: selectedRowItem.ProcessId,
        referenceCode: selectedRowItem.IndicatorCode,
        componentName: 'modal'
      },
      nzTitle: ' ',
      nzWrapClassName: 'flow-history-modal',
      nzFooter: '   ',
    });
  }
}
