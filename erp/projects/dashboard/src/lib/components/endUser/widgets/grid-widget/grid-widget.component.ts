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
import { Subject } from 'rxjs';

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
// Import the plugin so the prototype gets extended
import 'jspdf-autotable';
import autoTable from 'jspdf-autotable';
import { PrivateFilterComponent } from '../private-Filter/private-Filter.component';
import { WidgetHttpService } from 'shareFormsArchive';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import {
  ApiMethods,
  ArraysService,
  globalization,
  LanguageService,
} from 'common-services';
import { ToGregorianPipe } from 'common-modules';
import { ChatbotComponent } from 'chat';
import { AddGridComponent } from '../../../admin/components/addGrid/addGrid.component';
import { IWidgetsModel } from '../../../../models/data.model';
import { RendererComponent } from 'forms';

@Component({
  selector: 'grid-widget',
  templateUrl: 'grid-widget.component.html',
  styleUrls: ['./grid-widget.component.scss'],
  standalone: false,
})
export class GridWidgetComponent implements OnInit {
  private startX = 0;
  private startWidth = 0;
  private currentCol: string | null = null;
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;
  countGridHeader: number = 0;
  //************************ */
  @Input() widgetItem: any;
  @Input() widget: any;
  @Output() updateWidget = new EventEmitter<any>();
  @Output() deleteWidget = new EventEmitter<any>();
  @Output() updatePrivateFilter = new EventEmitter<any>();
  @Input() filter: any = [];
  @Input() filterRemove: any;
  isFirstLoad: boolean = true;
  jsonConfig: any;
  privateFilter: Array<any> = [];
  currentPageIndex: number = 1;
  tableData: any;
  tableHeaders: any;
  // tableData1: any;
  // tableHeaders1: any;
  g = globalization;
  privateFilterWidget: Array<any> = [];
  JsonData: string;
  constructor(
    private _widgets: WidgetHttpService,
    private _messageBox: NzMessageService,
    private _modal: NzModalService,
    private _toGregorianPipe: ToGregorianPipe,
    private _array: ArraysService,
    public _language: LanguageService,
    //*********** */
    private renderer: Renderer2,
    private elRef: ElementRef,
  ) {}

  ngOnInit() {
    let configId = this.widgetItem.gridConfig[0].id;
    this.jsonConfig = JSON.parse(this.widgetItem.gridConfig[0].jsonConfig);
    let filter = this.widget.filter((t) => t.cartType == 'Filter');
    this.privateFilterWidget = filter.filter(
      (t) => t.filterConfig[0].configIdFilter == configId,
    );
  }

  initResize(event: MouseEvent, column: string) {
    //setTimeout(() => {
    event.preventDefault();
    this.currentCol = column;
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
    //}, 300);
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
  formLinkClick(item: any, row) {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RendererComponent,
      nzData: {},
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '   ',
    });
    modal.componentInstance.formKey = item.formName;
    if (item.filterForm) {
      var split = item.filterForm.split(',');
      split.forEach((element) => {
        var squerSplit = element.split('=');
        var key = squerSplit[1];
        // this.jsonConfig.columns.forEach((element2) => {
        //   if (element2.title == '[' + squerSplit[1] + ']') {
        //     key = element2.name.match(/\[(.*?)\]/)[1];
        //   }
        // });
        modal.componentInstance.constantFilters.push({
          key: `=${key}`,
          value: `${row[squerSplit[0]]}`,
        });
      });
    }

    modal.afterClose.subscribe(() => {});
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

  private getColumnIndex(column: string): number {
    let r = -1;
    for (let i = 0; i < this.countGridHeader; i++) {
      if (column === this.tableHeaders[i].header) {
        r = i;
      }
    }
    return r;
  }
  //********************* */
  openChatbotModal() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChatbotComponent,
      nzData: {
        inputData: this.JsonData,
        widgetPrompt: this.widgetItem.widgetPrompt,
      },
      nzTitle: this.g[this._language.lang].chatbot,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe(() => {});
  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes['filter']) {
      if (changes['filterRemove'] && !this.isFirstLoad) {
        this.widgetFilter(true, this.filterRemove);
        return;
      }
      if (
        changes['filter'].currentValue?.length == 0 &&
        changes['filter'].previousValue?.length > 0
      ) {
        this.widgetFilter(true, changes['filter'].previousValue[0]?.Id);
        return;
      }
      if (this.filter.length > 0) {
        this.widgetFilter(false);
        this.isFirstLoad = false;
      } else {
        if (this.isFirstLoad) {
          this.widgetFilter(false);
          this.isFirstLoad = false;
        } else {
          this.widgetFilter(true);
        }
      }
    }
  }
  async getWidgetData(item: any) {
    let subject = new Subject<string>();
    let expression = [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.gridConfig[0].id,
        cartType: item.cartType,
        expression: expression,
        resourceId: item.gridConfig[0].resourceId,
      },
    });

    if (resp.succeed && resp.data?.length > 0) {
      this.tableData = JSON.parse(resp.data[0].jsonText);
      this.JsonData = resp.data[0].jsonText;
      this.tableHeaders = this.getHeaders(this.tableData);

      this.countGridHeader = this.getHeaders(this.tableData).length;
      //t
      //
      // for (let i = 0; i < this.tableData.length; i++) {
      //   for (let j = 0; j < this.tableHeaders.length; j++) {
      //     let value = this.tableData[i][this.tableHeaders[j].header.toString()];
      //     if (value.toString().length > 100) {
      //       this.tableData[i][this.tableHeaders[j].header.toString()] = value.toString().substring(0, 100);
      //     }
      //   }
      // }
    } else {
      this._messageBox.error(
        this.g[this._language.lang].errorOccurred +
          ' ' +
          this.g[this._language.lang].in +
          ' ' +
          item.title,
      );
    }
    return subject;
  }

  sortData(sortOrder: string, column: string): void {
    if (sortOrder === 'ascend') {
      this.tableData = [
        ...this.tableData.sort((a, b) => (a[column] > b[column] ? 1 : -1)),
      ];
    } else if (sortOrder === 'descend') {
      this.tableData = [
        ...this.tableData.sort((a, b) => (a[column] < b[column] ? 1 : -1)),
      ];
    } else {
      this.tableData = [...this.tableData];
    }
  }
  filterModal() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: PrivateFilterComponent,
      nzData: {
        widgetFilter: this.privateFilterWidget,
        filterValue: this.privateFilter,
      },
      nzTitle: this.g[this._language.lang].privateFilter,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.privateFilter = [];
      modal.componentInstance.filterWidgets.forEach((widget) => {
        if (widget.getValue() != false) {
          this.privateFilter.push(widget.getValue());
        }
      });

      this.updatePrivateFilter.emit(this.privateFilter);
    });
  }
  openModal() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddGridComponent,
      nzData: {
        widgetData: this.widgetItem,
        categoryFieldId: this.widgetItem.categoryId,
        widgetFilter: this.widget,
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
  getHeaders(data: any[]): any[] {
    return data.length > 0
      ? Object.keys(data[0]).map((d) => {
          return {
            header: d,
            length: this._array.getMaxLength(data, d),
          };
        })
      : [];
  }
  async deleteGrid() {
    let id = this.widgetItem.id;
    let resp = await this._widgets.request({
      action: this._widgets.actions.deleteWidget,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        id: id,
      }),
    });

    if (resp.succeed) {
      this.deleteWidget.emit(id);

      this._messageBox.success('remove succeeded!');
      //this.getWidgets();
    } else {
      this._messageBox.success('remove error!');
    }
  }
  replaceAtSymbol(itemValue) {
    const placeholders = [
      '@UserId',
      '@RoleId',
      '@UserName',
      '@NameAndRole',
      '@FullName',
      '@GroupId',
    ];

    if (placeholders.includes(itemValue)) {
      return itemValue.replace('@', 'Ɵ');
    }

    return itemValue;
  }
  async widgetFilter(isRemove?, forceLoadId?) {
    let currentWidget = this.widgetItem;
    let filterValue;
    var filterListJson;
    var shamsi;
    filterListJson = JSON.parse(this.widgetItem.gridConfig[0].filterListJson);
    this.filter.forEach((item: any) => {
      if (item.value) {
        item.value = this.replaceAtSymbol(item.value);
      }
      if (this.widgetItem.gridConfig[0].filterListJson) {
        filterListJson.forEach((li) => {
          if (parseInt(li.name) == item.Id) {
            item.v;
            if (item.Type == 'text') {
              filterValue = filterValue
                ? filterValue + ` AND [@${li.field}] like N'%${item.value}%'`
                : `[@${li.field}] like N'%${item.value}%'`;
            }
            if (item.Type == 'comboBox') {
              debugger
              var x = item.value.map((f) => `N'${f}'`).join(',');
              filterValue = filterValue
                ? filterValue + ` AND [@${li.field}] IN(${x})`
                : `[@${li.field}] IN(${x})`;
            }
            if (item.Type == 'comboBoxSingle') {
              var y = `N'${item.value}'`;
              filterValue = filterValue
                ? filterValue + ` AND [@${li.field}] IN(${y})`
                : `[@${li.field}] IN(${y})`;
            }
            if (item.Type == 'Date' || item.Type == 'number') {
              let vT;
              let vF;
              if (item.Type == 'Date') {
                vT = this._toGregorianPipe.transform(
                  item.valueTo ? item.valueTo : '1500/01/01',
                  'datetime',
                );
                vF = this._toGregorianPipe.transform(
                  item.valueFrom ? item.valueFrom : '1278/10/11',
                  'datetime',
                );
                if (li.shamsi) {
                  shamsi = true;
                }
              } else {
                vT = item.valueTo;
                vF = item.valueFrom;
              }
              if (item.valueFrom == null && item.valueTo != null) {
                filterValue = filterValue
                  ? filterValue + ` AND [@${li.field}] >= '${vT}'`
                  : `[@${li.field}] <= '${vT}'`;
              }
              if (item.valueFrom != null && item.valueTo == null) {
                filterValue = filterValue
                  ? filterValue + ` AND [@${li.field}] =<N' ${vF}'`
                  : `[@${li.field}] >=N' ${vF}'`;
              } else {
                filterValue = filterValue
                  ? filterValue +
                    ` AND [@${li.field}] BETWEEN '${vF}' AND '${vT}'`
                  : `[@${li.field}] BETWEEN '${vF}' AND '${vT}'`;
              }
            }
          }
        });
      }
    });
    if (filterValue) {
      (
        await this.getWidgetDataByFilter(
          this.widgetItem,
          filterListJson[0].name,
          filterValue,
          shamsi,
        )
      ).subscribe({
        next: (widgetData) => {
          currentWidget.data = JSON.parse(widgetData || '[]');
        },
        error: (err) => {},
      });
    } else if (isRemove == false && this.isFirstLoad == true) {
      (await this.getWidgetDataByFilter(this.widgetItem, '', '')).subscribe({
        next: (widgetData) => {
          currentWidget.data = JSON.parse(widgetData || '[]');
        },
        error: (err) => {},
      });
      return;
    }
    if (forceLoadId) {
      if (filterListJson.find((t) => t.name == forceLoadId)) {
        (await this.getWidgetDataByFilter(this.widgetItem, '', '')).subscribe({
          next: (widgetData) => {
            currentWidget.data = JSON.parse(widgetData || '[]');
          },
          error: (err) => {},
        });
        return;
      }
    }
    // });
  }
  async getWidgetDataByFilter(
    item: IWidgetsModel,
    fildName: string,
    expressionData?: any,
    Shamsi: boolean = false,
  ) {
    var expression = [
      {
        Key: fildName,
        Shamsi: Shamsi,
        fields: [
          {
            fieldDisplayName: '',
            fieldName: fildName,
            id: 0,
            resourceId: item.gridConfig[0].resourceId,
          },
        ],
        Expression: expressionData,
      },
    ];

    let subject = new Subject<string>();
    // let expression = expressionData;
    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.gridConfig[0].id,
        cartType: item.cartType,
        expression: expression,
        resourceId: item.gridConfig[0].resourceId,
      },
    });
    if (resp.succeed && resp.data?.length > 0) {
      //this.chartJson = resp.data[0].jsonText;
      this.tableData = JSON.parse(resp.data[0].jsonText || '[]');
      this.JsonData = resp.data[0].jsonText;
      this.tableHeaders = this.getHeaders(this.tableData);

      this.countGridHeader = this.getHeaders(this.tableData).length;
      // for (let i = 0; i < this.tableData1.length; i++) {
      //   for (let j = 0; j < this.tableHeaders1.length; j++) {
      //     if (!(!this.tableHeaders1[j].header.toString())) {
      //       if (!(!this.tableData1[i][this.tableHeaders1[j].header.toString()])){
      //       let value = this.tableData1[i][this.tableHeaders1[j].header.toString()];
      //       if (value.toString().length > 60) {
      //         value = value.toString().substring(0, 60);
      //         this.tableData1[i][this.tableHeaders1[j].header.toString()] = value;
      //       }
      //     }
      //   }
      // }
    } else {
      this._messageBox.error(
        this.g[this._language.lang].errorOccurred +
          ' ' +
          this.g[this._language.lang].in +
          ' ' +
          item.title,
      );
    }
    //this.tableData = this.tableData1;
    // this.tableHeaders = this.tableHeaders1;
    //}
    return subject;
  }
  exportExcel() {
    const fileName = 'test.xlsx';

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.tableData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'test');

    XLSX.writeFile(wb, fileName);
  }
  exportPdf() {
    const vazirBase64 =
      'AAEAAAAQAQAABAAAR1NVQifcOBsAAAEMAAAG+E9TLzK2Rt/mAAAIBAAAAFZQQ0xUOrDphQAACFwAAAA2Y21hcBsEsYcAAAiUAAAD7mN2dCBpY8t1AAAMhAAAAHRmcGdtgzPCTwAADPgAAAAUZ2x5Zi8PiocAAA0MAADE1mhkbXh3Ey5bAADR5AAADghoZWFk1shs4AAA3+wAAAA2aGhlYQw1Ao4AAOAkAAAAJGhtdHiidEi8AADgSAAAA3Rsb2NhAEoVUgAA47wAAAN4bWF4cAGKAh0AAOc0AAAAIG5hbWX0mKxeAADnVAAAAoJwb3N0dvBTjwAA6dgAAAYWcHJlcLAxLGMAAO/wAAAAdQABAAAACgAmAGgAAWFyYWIACAAEAAAAAP//AAUAAAABAAIAAwAEAAVpbml0ACBtZWRpACZmaW5hACxsaWdhADJtc2V0ADoAAAABAAAAAAABAAEAAAABAAIAAAACAAMABAAAAAIABQAHAAkAFACSAQwBygIyApgERgSMBnYAAQABAAEACAACADwAGwBXAF0AYQBlAGkAbQBxAHUAeQB7AIcAiwCPAJMAlwCbAJ8AowCnAKsArwCzALcAuwC/AMUAywABABsAVQBbAF8AYwBnAGsAbwBzAHcAewCFAIkAjQCRAJUAmQCdAKEApQCpAK0AsQC1ALkAvQDDAMkAAQABAAEACAACADoAGgBYAF4AYgBmAGoAbgByAHYAegCIAIwAkACUAJgAnACgAKQAqACsALAAtAC4ALwAwADGAMwAAQAaAFUAWwBfAGMAZwBrAG8AcwB3AIUAiQCNAJEAlQCZAJ0AoQClAKkArQCxALUAuQC9AMMAyQABAAEAAQAIAAIAXAArAE4AUABSAFQAVgBaAFwAYABkAGgAbABwAHQAeAB8AH4AgACCAIQAhgCKAI4AkgCWAJoAngCiAKYAqgCuALIAtgC6AL4AwgDEAMgAygDUAM4A0ADSANYAAQArAE0ATwBRAFMAVQBZAFsAXwBjAGcAawBvAHMAdwB7AH0AfwCBAIMAhQCJAI0AkQCVAJkAnQChAKUAqQCtALEAtQC5AL0AwQDDAMcAyQDTAM0AzwDRANUABAAJAAEACAABAFgAAgAKADYABQAMABIAGAAeACQAzQACAE4AzwACAFAA0QACAFQA0wACAFoA1wADALgAxAAEAAoAEAAWABwAzgACAE4A0AACAFAA0gACAFQA1AACAFoAAQACALcAuAAEAAcAAQAIAAEAVgACAAoAPAAGAA4AFAAaACAAJgAsAEgAAgAwAEkAAgAxAEYAAgAzAEcAAgA0AEoAAgA1AEsAAgAyAAMACAAOABQA2wACADAA2QACADMA3AACADIAAQACADYANwAFAAEAAQAIAAIAHAE2AAMAAAAAAA4AAQAEAAIAAQABAAEABgABAIsATABNAE4ATwBQAFEAUgBTAFQAVQBWAFcAWABZAFoAWwBcAF0AXgBfAGAAYQBiAGMAZABlAGYAZwBoAGkAagBrAGwAbQBuAG8AcABxAHIAcwB0AHUAdgB3AHgAeQB6AHsAfAB9AH4AfwCAAIEAggCDAIQAhQCGAIcAiACJAIoAiwCMAI0AjgCPAJAAkQCSAJMAlACVAJYAlwCYAJkAmgCbAJwAnQCeAJ8AoAChAKIAowCkAKUApgCnAKgAqQCqAKsArACtAK4ArwCwALEAsgCzALQAtQC2ALcAuAC5ALoAuwC8AL0AvgC/AMAAwQDCAMMAxADFAMYAxwDIAMkAygDLAMwAzQDOAM8A0ADRANIA0wDUANUA1gACABIATABMAAIATQBaAAEAVwBkAAIAawB2AAIAewB8AAIAfwB/AAIAgQCBAAIAhQCKAAIAjQCSAAIAnQCgAAIAogCiAAEApQCmAAIAsQCyAAIArQCuAAIAuQC8AAIAwQDGAAIAyQDMAAIA1QDWAAIAAQABAAEACAACACAADQA7ADwAOAA5AD0AOgBCAEMARQBAAEEARADaAAEADQAwADEAMwA0ADYANwBIAEkASwBGAEcASgDZAAUAAQABAAgAAgAcATYAAwAAAAAADgABAAQAAgABAAEAAQAIAAEAiwBMAE0ATgBPAFAAUQBSAFMAVABVAFYAVwBYAFkAWgBbAFwAXQBeAF8AYABhAGIAYwBkAGUAZgBnAGgAaQBqAGsAbABtAG4AbwBwAHEAcgBzAHQAdQB2AHcAeAB5AHoAewB8AH0AfgB/AIAAgQCCAIMAhACFAIYAhwCIAIkAigCLAIwAjQCOAI8AkACRAJIAkwCUAJUAlgCXAJgAmQCaAJsAnACdAJ4AnwCgAKEAogCjAKQApQCmAKcAqACpAKoAqwCsAK0ArgCvALAAsQCyALMAtAC1ALYAtwC4ALkAugC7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AAAAAAICAwMDAwICAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwIDAgMDBAIDBgYCAwECBwcCAwcHAgMHBwIDBwcCAwUGBQUFBgUFBQYFBQUGBQUEBQQFAwQDBAMECQkFBgkJBQYJCgYGCQoGBgYHBQUGBwUFBAUDBAQFAwQHBwMDBgYDAwgIBAQICAQEBQYCAgQFAwQFBgIDAwQDBAQEAwQGBgIDBQYFBgUGBQYGBgcCAAAAAAALCwYAAwMCBQMDBgQCBAICBQUFBQUFBQUFBQIEAwMFBQUFBAUAAAAAAwMDAwMDAgIEAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMCAwQEAgMHBwIDAgMHCAIDBwgCAwcIAgMHCAIDBgYGBgYGBgYGBgYGBgYGBgQFBAUDBAMEAwQKCgYGCgoGBgoLBgcKCwYHBwgFBgcIBQYFBgQEBQYEBAcIAwQGBwMECQkEBQkJBAUGBwIDBAYEBQYHAgMEBAMFBAQDBQcHAgMFBgUGBQYFBgcHCAIAAAAAAAwMBgADAwIFAwMGBAIEAgIGBgYGBgYFBgYGAgQEBAYGBQUEBgAAAAADAwQEAwMCAgQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDBAMDBAUDAwgHAgQCAwgJAgQICQMECAkDBAgJAwQGBwYHBgcGBwYHBgcGBwYHBQYFBgQFBAUEBQoLBgcKCwYHCwwHBwsMBwcICAYGCAgGBgUGBAQFBgQECAkDBAcHAwQKCgQFCgoEBQYHAgMFBgQFBwcCBAQFBAUFBQQFCAcDBAYHBgcGBwYHCAcIAgAAAAAADQwHAAMDAgYEBAcFAwUCAwYGBgYGBgYGBgYCBQQEBgYFBQUGAAAAAAMDBAQDAwMDBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMEAwMEBQMDCAgCBAIDCQoCBAkKAwQJCgMECQoDBAcHBwcHBwcHBwcHBwcHBwcFBgUGBAUEBQQFCwwHBwsMBwcMDAcIDAwHCAgJBgcICQYHBgcEBQYHBAUJCQMEBwgDBAoLBQYKCwUFBwgCAwUHBAYHCAIEBAUEBQUFBAUICAMEBgcGBwYHBgcICAkDAAAAAAAODQcAAwMCBgQEBwUDBQIDBwcHBwcHBgcHBwIFBAQHBwYGBQYAAAAAAwMEBAQEAwMFBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAwQDBAUFAwQJCQIEAgMJCgIECQoDBAkKAwQJCgMEBwgHCAcIBwgHCAcIBwgHCAUHBQcEBQQFBAUMDQcIDA0HCA0NCAgNDQgICQoHBwkKBwcGBwUFBgcFBQkKBAUICQQFCwwFBgsMBQYICAIDBgcFBggJAgQFBQQGBgUEBgkJAwQHCAcIBwgHCAkJCgMAAAAAAA8OCAAEBAIHBAQIBgMGAgMHBwcHBwcHBwcHAgYFBQcHBgYGBwAAAAAEBAUFBAQDAwUFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEBAMEBQYDBAoJAgUCBAoLAgUKCwMFCgsDBQoLAwUICAgICAgICAgICAgICAgIBgcGBwUGBQYFBg0OCAkNDggJDg4ICQ4OCAkKCgcICgoHCAcIBQUHCAUFCgsEBQgJBAUMDQYGDA0GBggJAgMGCAUHCAkCBQUGBQYGBgUGCgkDBQcJBwkHCQcJCgkKAwAAAAAAEA8IAAQEAwcFBQgGAwYDAwgICAgICAcICAgDBgUFCAgHBwYHAAAAAAQEBQUEBAMDBQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQQFAwQFBgMECgoDBQIECwwDBQsMBAULDAMFCwwDBQgJCAkICQgJCAkICQgJCAkGCAYIBQYFBgUGDg8ICQ4PCAkPDwkKDw8JCgoLCAgKCwgIBwgGBgcIBgYLDAQFCQoEBQ0OBgcNDgYHCQoDBAYIBQcJCgMFBQYFBwYGBQcKCgQFCAkICQgJCAkKCgsDAAAAAAAREAkABAQDBwUFCQYDBgMECAgICAgIBwgICAMGBQUICAcHBggAAAAABAQFBQQEAwMGBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBAUEBAUGBAQLCwMFAgQMDQMFDA0EBQwNBAUMDQQFCQoJCQkKCQkJCgkJCQoJCQYIBggFBgUGBQYPEAkKDxAJChAQCQoQEAkKCwwICQsMCAkICQYGCAkGBgsMBAYKCgQGDQ4GBw0OBgcJCgMEBwkFCAkLAwUFBgUHBwcFBwsLBAUICggKCAoICgsLDAMAAAAAABIRCQAEBAMIBQUJBwQHAwQICAgICAgICAgIAwcGBgkJCAgHCAAAAAAEBAYGBQUEBAYFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYEBQQFBgcEBQwLAwYDBAwNAwYMDQQGDA0EBgwNBAYJCgkKCQoJCgkKCQoJCgkKBwkHCQYHBgcGBxARCQoQEQkKEREKCxERCgsMDAkKDAwJCggJBgYICQYGDA0FBgoLBQYODwcIDg8HCAoLAwQHCQYICgsDBgYHBgcHBwYHDAsEBgkKCQoJCgkKDAsMBAAAAAAAExIKAAUFAwgFBQoHBAcDBAkJCQkJCQgJCQkDBwYGCQkICAcJAAAAAAUFBgYFBQQEBgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgUGBAUGBwQFDAwDBgMEDQ4DBg0OBAYNDgQGDQ4EBgoLCgoKCwoKCgsKCgoLCgoHCQcJBgcGBwYHEBIKCxASCgsREgsLERILCwwNCQoMDQkKCQoHBwkKBwcNDgUGCwwFBg8QBwgPEAcICgsDBAgKBggKDAMGBgcGCAcHBggMDAQGCQsJCwkLCQsMDA0EAAAAAAAUEwoABQUDCQYGCgcEBwMECQkJCQkJCQkJCQMHBgYKCggIBwkAAAAABQUGBgUFBAQHBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGBQYEBQYIBAUNDAMGAwUODwMGDg8EBg4PBAYODwQGCgsKCwoLCgsKCwoLCgsKCwgJCAkGCAYIBggREwoMERMKDBITCwwSEwsMDQ4KCw0OCgsJCgcHCQoHBw0PBQcLDAUHEBEHCRARBwgLDAMFCAoGCQsMAwYGCAYICAgGCA0MBAYKCwoLCgsKCw0MDgQAAAAAABUUCwAFBQMJBgYLCAQIAwQKCgoKCgoJCgoKAwgHBwoKCQkICgAAAAAFBQcHBQUEBAcGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcFBgQGBwgEBQ4NAwYDBQ4PAwYODwUGDg8EBg4PBAYLDAsLCwwLCwsMCwsLDAsLCAoICgcIBwgHCBIUCwwSFAsMExQMDRMUDA0ODgoLDg4KCwkLBwcJCwcHDg8FBwwNBQcREggJERIICQsNAwUICwcJCw0DBgcIBwkICAcJDg0FBgoMCgwKDAoMDg0PBAAAAAAAFhULAAUFBAoGBgsIBAgEBQoKCgoKCgoKCgoECAcHCwsJCQgKAAAAAAUFBwcGBgQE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AaMBpAGlAaYBpwGoAakBqgGrAawBrQGuAa8BsAGxAMMAAAAAAAAAAAp6ZXJvbm9qb2luCHplcm9qb2luC2xlZnR0b3JpZ2h0C3JpZ2h0dG9sZWZ0BXUwNjBDBXUwNjFCBXUwNjFGBXUwNjQwBXUwNjRCBXUwNjRDBXUwNjREBXUwNjRFBXUwNjRGBXUwNjUwBXUwNjUxBXUwNjUyBXVFODIwBXVFODIxBXVFODIyBXVFODIzBXVFODI0BXVFODI1BXVFODI2BXVFODI3BXVFODI4BXVFODI5BXVFODJBBXVFODJCBXVFODJDBXVFODJEBXVGQzYwBXVGQzYxBXVFODE4BXVGQzVFBXVGQzYyBXVGQzVGBXUwNjIxBXUwNjIyC0hjaXJjdW1mbGV4BXUwNjIzBXVGRTg0BXUwNjI0BXVGRTg2BXUwNjI1BXVGRTg4BXUwNjI2BXVGRThBBXVGRThCBXVGRThDBXUwNjI3BXVGRThFBXUwNjI4BXVGRTkwBXVGRTkxBXVGRTkyBXUwNjdFBXVGQjU3BXVGQjU4BXVGQjU5BXUwNjJBBXVGRTk2BXVGRTk3BXVGRTk4BXUwNjJCBXVGRTlBBXVGRTlCBXVGRTlDBXUwNjJDBXVGRTlFBXVGRTlGBXVGRUEwBXUwNjg2BXVGQjdCBXVGQjdDBXVGQjdEBXUwNjJEBXVGRUEyBXVGRUEzBXVGRUE0BXUwNjJFBXVGRUE2BXVGRUE3BXVGRUE4BXUwNjJGBXVGRUFBBXUwNjMwBXVGRUFDBXUwNjMxBXVGRUFFBXUwNjMyBXVGRUIwBXUwNjk4BXVGQjhCBXUwNjMzBXVGRUIyBXVGRUIzBXVGRUI0BXUwNjM0BXVGRUI2BXVGRUI3BXVGRUI4BXUwNjM1BXVGRUJBBXVGRUJCBXVGRUJDBXUwNjM2BXVGRUJFBXVGRUJGBXVGRUMwBXUwNjM3BXVGRUMyBXVGRUMzBXVGRUM0BXUwNjM4BXVGRUM2BXVGRUM3BXVGRUM4BXUwNjM5BXVGRUNBBXVGRUNCBXVGRUNDBXUwNjNBBXVGRUNFBXVGRUNGBXVGRUQwBXUwNjQxBXVGRUQyBXVGRUQzBXVGRUQ0BXUwNjQyBXVGRUQ2BXVGRUQ3BXVGRUQ4BXUwNjQzBXVGRURBBXVGRURCBXVGRURDBXUwNkFGBXVGQjkzBXVGQjk0BXVGQjk1BXUwNjQ0BXVGRURFBXVGRURGBXVGRUUwBXUwNjQ1BXVGRUUyBXVGRUUzBXVGRUU0BXUwNjQ2BXVGRUU2BXVGRUU3BXVGRUU4BXUwNjQ4BXVGRUVFBXUwNjQ3BXVGRUVBBXVGRUVCBXVGRUVDBXUwNjI5BXVGRTk0BXUwNjRBBXVGRUYyBXVGRUYzBXVGRUY0BXVGRUY1BXVGRUY2BXVGRUY3BXVGRUY4BXVGRUY5BXVGRUZBBXVGRUZCBXVGRUZDBXUwNjQ5BXVGRUYwBXVGREYyAABAIxQUExMSEhEREBAPDw4ODQ0MDAsLCgoJCQgIBwcGBgUFAAABjbgB/4VFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaERFaESzAgFGACuzBANGACuxAQFFaESxAwNFaEQAAAA=';
    const doc = new jsPDF();
    doc.addFileToVFS('Vazir.ttf', vazirBase64);
    doc.addFont('Vazir.ttf', 'Vazir', 'normal');
    doc.setFont('Vazir');
    doc.setFontSize(12);

    const columns = Array.from(
      new Set(this.tableData.flatMap((item) => Object.keys(item) as string[])),
    );
    const rows = this.tableData.map((item: { [key: string]: any }) => {
      return columns.map(
        (col) => (item as { [key: string]: any })[col as string] || '',
      );
    });

    autoTable(doc as any, {
      head: [columns],
      body: rows,
      styles: { font: 'Vazir', cellPadding: 3 },
      headStyles: {
        font: 'Vazir',
        halign: 'right',
        fillColor: [220, 220, 220],
      },
      bodyStyles: { font: 'Vazir', halign: 'right' },
      footStyles: { halign: 'right' },
      didDrawPage: (data) => {
        data.doc.setFont('Vazir');
      },
    });
    doc.save('json-data.pdf');
  }
}
