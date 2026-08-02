import { array, JSONParser } from '@amcharts/amcharts5';
import {
  Component,
  EventEmitter,
  forwardRef,
  Host,
  Inject,
  input,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Subject } from 'rxjs';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { DomSanitizer } from '@angular/platform-browser';
import { AddNumberComponent } from '../../../admin/components/addNumber/addNumber.component';
import { ToGregorianPipe } from 'common-modules';
import { PrivateFilterComponent } from '../private-Filter/private-Filter.component';
import { IWidgetsModel } from '../../../../models/data.model';
import { WidgetHttpService } from 'shareFormsArchive';

@Component({
  selector: 'number-widget',
  templateUrl: 'number-widget.component.html',
  styleUrl: 'number-widget.component.scss',
  standalone: false,
})
export class NumberWidgetComponent implements OnInit {
  @Input() widgetItem: any;
  @Output() updateWidget = new EventEmitter<any>();
  @Output() updatePrivateFilter = new EventEmitter<any>();
  @Input() widget: any;
  @Input() filter: any = [];
  @Input() allNode: any = [];
  @Input() filterRemove: any;
  @Output() deleteWidget = new EventEmitter<any>();
  @Output() openCategurie = new EventEmitter<any>();
  privateFilter: Array<any> = [];
  privateFilterWidget: Array<any> = [];
  ChartTitle: string = '';
  isPrivateLoad: boolean = false;
  numberItem: any;
  color: any;
  colorNumber: any;
  numberShow: number = 0;
  numberConfig: any;
  isFirstLoad: boolean = true;
  g = globalization;
  backGroundColor: string = '#fff';
  spinner: boolean = true;
  constructor(
    private _widgets: WidgetHttpService,
    private _messageBox: NzMessageService,
    private _modal: NzModalService,
    public _Sanetizer: DomSanitizer,
    private _toGregorianPipe: ToGregorianPipe,
    public _language: LanguageService,
  ) {}

  ngOnInit() {
    this.color = JSON.parse(this.widgetItem.numberConfig[0].configJson);
    this.numberConfig = this.widgetItem.numberConfig[0];
    this.ChartTitle = '';
    if (this.color[6]?.backGroundColor) {
      this.backGroundColor = this.color[6].backGroundColor;
    }
    let configId = this.widgetItem.numberConfig[0].id;
    let filter = this.widget.filter((t) => t.cartType == 'Filter');
    this.privateFilterWidget = filter.filter(
      (t) => t.filterConfig[0].configIdFilter == configId,
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['filter'] && !this.widgetItem.numberConfig[0].localFormula) {
      if ((changes['filterRemove'] && !this.isFirstLoad )) {
        this.widgetFilter(true, this.filterRemove);
        return;
      }
      if((changes['filter'].currentValue?.length==0&&changes['filter'].previousValue?.length>0)){
        this.widgetFilter(true, changes['filter'].previousValue[0]?.Id);
return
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
    setTimeout(() => {
      if (this.widgetItem.numberConfig[0].localFormula) {
        this.numberItem = [{ NumberValue: null }];
        this.numberShow = null;
        this.spinner = true;

        this.handleFormulaEvaluation();
      }
    }, 300);
  }

  async handleFormulaEvaluation() {
    try {
      const formula = this.widgetItem.numberConfig[0].localFormula;
      if (!isNaN(parseFloat(formula))) {
        this.numberItem = [{ NumberValue: parseFloat(formula) }];
      } else {
        const evaluatedValue = await this.evaluateFormula(formula);
        this.numberItem = [{ NumberValue: evaluatedValue }];
      }
      this.spinner = false;

      this.colorNumber = this.getColorForNumber(
        this.numberItem[0].NumberValue,
        this.color,
      );
      this.countNumber();
    } catch (error) {
      this.spinner = false;

      console.error('Error evaluating formula:', error);
      this.numberItem = [{ NumberValue: 0 }];
      this.colorNumber = this.getColorForNumber(0, this.color);
      this.countNumber();
    }
  }

  async evaluateFormula(formula) {
    const cleanFormula = formula.replace(/\s+/g, '');
    const variableRegex = /@(\d+)/g;
    const variables = [];
    let match;

    while ((match = variableRegex.exec(cleanFormula)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }

    const valuePromises = variables.map((variableId) =>
      this.getVariableValueAsync(variableId),
    );

    const values = await Promise.all(valuePromises);

    let expression = cleanFormula;

    variables.forEach((variableId, index) => {
      const variableName = `@${variableId}`;
      const variableValue = values[index];
      expression = expression.replaceAll(
        variableName,
        variableValue?.toString()||'0',
      );
    });

    return this.safeEval(expression);
  }

  getVariableValueAsync(variableId): Promise<number> {
    return new Promise((resolve) => {
      const variableKey = `${variableId}_number`;
      let attempts = 0;
      const maxAttempts = 300;

      const interval = setInterval(() => {
        attempts++;
        const element = document.getElementById(variableKey) as any;
        if (
          element &&
          element.value !== undefined &&
          element.value !== null &&
          element.value !== ''
        ) {
          clearInterval(interval);
          resolve(parseFloat(element.value) || 0);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          resolve(0);
        }
      }, 200);
    });
  }

  safeEval(expression) {
    try {
      const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
      const result = Function(`'use strict'; return (${sanitized})`)();

      if (!isFinite(result)) {
        return 0;
      }

      return parseFloat(result.toFixed(6));
    } catch (error) {
      console.error('Error evaluating expression:', expression, error);
      return 0;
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
    let filterListJson;
    let filterValue;
    let shamsi;
    if (this.widgetItem.numberConfig[0].filterListJson) {
      filterListJson = JSON.parse(
        this.widgetItem.numberConfig[0].filterListJson,
      );
    }

    this.filter.forEach((item: any) => {
      if (item.value) {
        item.value = this.replaceAtSymbol(item.value);
      }
      if (filterListJson) {
        filterListJson.forEach((li) => {
          if (parseInt(li.name) == item.Id) {
            if (item.Type == 'text') {
              filterValue = filterValue
                ? filterValue + ` AND [@${li.field}] like N'%${item.value}%'`
                : `[@${li.field}] like N'%${item.value}%'`;
            }
            if (item.Type == 'comboBox') {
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
              if (li.shamsi) {
                shamsi = true;
              }
              if (item.Type == 'Date') {
                vT = this._toGregorianPipe.transform(
                  item.valueTo ? item.valueTo : '1500/01/01',
                  'datetime',
                );
                vF = this._toGregorianPipe.transform(
                  item.valueFrom ? item.valueFrom : '1278/10/11',
                  'datetime',
                );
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
      return;
    } else if (isRemove == false && this.isFirstLoad == true) {
      (await this.getWidgetDataByFilter(this.widgetItem, '', '')).subscribe({
        next: (widgetData) => {
          currentWidget.data = JSON.parse(widgetData);
        },
        error: (err) => {},
      });
      return;
    }
    if (forceLoadId) {
      if (filterListJson.find((t) => t.name == forceLoadId)) {
        (await this.getWidgetDataByFilter(this.widgetItem, '', '')).subscribe({
          next: (widgetData) => {
            currentWidget.data = JSON.parse(widgetData);
          },
          error: (err) => {},
        });
        return;
      }
    }
  }
  findNodeByKey(tree: any[], key: any): any | null {
    const searchNode = (nodes: any[]): any | null => {
      for (const node of nodes) {
        if (node.key == key) {
          return node; // Found the node
        }
        if (node.children && node.children.length > 0) {
          const result = searchNode(node.children); // Recursively search in children
          if (result) {
            return result; // Return the found node
          }
        }
      }
      return null; // Return null if not found
    };

    return searchNode(tree); // Start the search
  }
  getSubCategory() {
    this.filter;
    var find = this.findNodeByKey(
      this.allNode,
      this.widgetItem.numberConfig[0].subCategorieId,
    );
    var model = {
      key: this.widgetItem.numberConfig[0].subCategorieId,
      subFilterId: this.widgetItem.numberConfig[0].subFilterId,
      value: this.numberItem[0].NumberValue,
      filter: this.filter,
    };

    var route =
      '/dashboard/openCategurie*' +
      find._title +
      '/' +
      find._title +
      '/θ' +
      JSON.stringify(model);
    this.openCategurie.emit(route);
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

  async getWidgetDataByFilter(
    item: IWidgetsModel,
    fildName: string,
    expressionData?: any,
    Shamsi: boolean = false,
  ) {
    this.spinner = true;
    var expression = [
      {
        Key: fildName,
        Shamsi: Shamsi,
        fields: [
          {
            fieldDisplayName: '',
            fieldName: fildName,
            id: 0,
            resourceId: item.numberConfig[0].resourceId,
          },
        ],
        Expression: expressionData,
      },
    ];
    let subject = new Subject<string>();
    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.numberConfig[0].id,
        cartType: item.cartType,
        expression: expression,
        resourceId: item.numberConfig[0].resourceId,
      },
    });
    if (resp.succeed && resp.data?.length > 0) {
            this.numberItem = [{ NumberValue: null }];
      this.numberShow = null;
      this.spinner = false;
      this.numberItem = JSON.parse(resp.data[0].jsonText);
      this.colorNumber = this.getColorForNumber(
        this.numberItem[0].NumberValue,
        this.color,
      );
      this.countNumber();
    } else {
            this.numberItem = [{ NumberValue: null }];
      this.numberShow = null;
      this._messageBox.error(
        this.g[this._language.lang].errorOccurred +
          ' ' +
          this.g[this._language.lang].in +
          ' ' +
          item.caption,
      );
      this.spinner = false;
    }

    return subject;
  }

  async getWidgetData(item: any) {
    this.spinner = true;

    let subject = new Subject<string>();
    let expression = [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.numberConfig[0].id,
        cartType: item.cartType,
        expression: expression,
        resourceId: item.numberConfig[0].resourceId,
      },
    });

    if (resp.succeed && resp.data?.length > 0) {
      this.spinner = false;
      this.numberItem = [{ NumberValue: null }];
      this.numberShow = null;
      this.numberItem = JSON.parse(resp.data[0].jsonText);
      this.colorNumber = this.getColorForNumber(
        this.numberItem[0].NumberValue,
        this.color,
      );
      this.countNumber();
    } else {
            this.numberItem = [{ NumberValue: null }];
      this.numberShow = null;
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

  getColorForNumber(number, ranges) {
    for (let range of ranges) {
      if (number >= range.from && number <= range.to) {
        return range.color;
      }
    }
    return '#000';
  }

  countNumber() {
    var t = this.numberItem[0].NumberValue;
    var duration =500;
    var intervalTime = 50;
    var steps = duration / intervalTime;
    var increment = t / steps;

    this.numberShow = 0;

    var interval = setInterval(() => {
      if (this.numberShow < this.numberItem[0].NumberValue) {
        this.numberShow += increment;
        this.numberShow = Number(this.numberShow.toFixed(2));
        if (this.numberShow >= this.numberItem[0].NumberValue) {
          this.numberShow = this.numberConfig.floatingPoint
            ? this.numberItem[0].NumberValue.toFixed(
                this.numberConfig.floatingPoint,
              )
            : this.numberItem[0].NumberValue;
          clearInterval(interval);
        }
      } else {
        this.numberShow = this.numberItem[0].NumberValue?.toFixed(2);
        clearInterval(interval);
      }
    }, intervalTime);
  }

  async deleteNumber() {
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
    } else {
      this._messageBox.success('remove error!');
    }
  }

  openModal() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddNumberComponent,
      nzData: {
        widgetData: this.widgetItem,
        categoryFieldId: this.widgetItem.categoryId,
        widgetFilter: this.widget,
      },
      nzTitle: this.g[this._language.lang].formNumber,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.updateWidget.emit(true);
    });
  }
}
