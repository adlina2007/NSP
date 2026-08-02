import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { firstValueFrom, ReplaySubject } from 'rxjs';

import {
  ApiMethods,
  globalization,
  IDBCoreTablesService,
  indexedDbDataStatus,
  LanguageService,
} from 'common-services';

import { NzModalService } from 'ng-zorro-antd/modal';
import { ResourceFiltersContainerComponent } from '../../../resource-filters-container/resource-filters-container.component';

import { NzTreeNode } from 'ng-zorro-antd/tree';
import { NzMessageService } from 'ng-zorro-antd/message';
import { IWidgetsModel, widgetSize } from '../../../../../models/data.model';
import { ToGregorianPipe } from 'common-modules';
import { ChatbotComponent } from 'chat';
import { PrivateFilterComponent } from '../../../widgets/private-Filter/private-Filter.component';
import { MaximizeChartComponent } from '../maximize-chart-component/maximize-chart-component';
import { IGroupedFields } from '../../../../../models/resource.model';
import { ChartPickerComponent } from '../../../../admin/components/chartPicker/chartPicker.component';
import { WidgetHttpService } from 'shareFormsArchive';

@Component({
  selector: 'container',
  styleUrl: 'container.component.scss',
  templateUrl: 'container.component.html',
  standalone: false,
})
export class ContainerComponent implements OnInit {
  @Input() selectedNode?: NzTreeNode = null;
  @Input() widgetItem: any = null;
  @Input() filter: any = [];
  @Input() filterRemove: any;
  @Output() dataIChartClick = new EventEmitter<any>();
  @Output() openCategurie = new EventEmitter<any>();
  privateFilterWidget: Array<any> = [];

  widgets: IWidgetsModel[] = [];
  widgetSizeClasses: any = widgetSize;
  selectedChart: any;
  g = globalization;
  isFirstLoad: boolean = true;
  ChartTitle: string = '';
  isInit: boolean = false;
  currentLevel: number = 0;
  filterWidget: Array<any> = [];
  @Output() updatePrivateFilter = new EventEmitter<any>();
  privateFilter: Array<any> = [];
  categoryField: number = 0;
  JsonData: string;
  constructor(
    private _modal: NzModalService,
    private _widgets: WidgetHttpService,
    private _idb: IDBCoreTablesService,
    private _messageBox: NzMessageService,
    private _toGregorianPipe: ToGregorianPipe,
    public _language: LanguageService,
  ) {}

  async ngOnInit() {
    this.filterWidget = this.widgetItem.filter((t) => t.cartType == 'Filter');

    let k = this.selectedNode;
  }
  async ngOnChanges(changes: SimpleChanges) {
    if (changes['filter']) {
      if (changes['filterRemove'] && !this.isFirstLoad) {
        this.widgetFilter(true, this.filterRemove);
        return;
      }
    
      if (!this.isInit) {
        let _ = await this.getWidgets();
        this.isInit = true;
      }
  if (
        changes['filter'].currentValue?.length == 0 &&
        changes['filter'].previousValue?.length > 0
      ) {
        this.widgetFilter(true, changes['filter'].previousValue[0]?.Id);
        return;
      }
      if (this.filter.length > 0) {
        if (this.isFirstLoad) {
          await this.widgetFilter(false);
          this.isFirstLoad = false;
        } else {
          await this.widgetFilter(true);
          this.isFirstLoad = false;
        }
      } else {
        if (this.isFirstLoad) {
          await this.widgetFilter(false);
          this.isFirstLoad = false;
        } else {
          await this.widgetFilter(true);
        }
      }
    }
  }

  getWidgetActiveChartType(widget: IWidgetsModel) {
    return widget.chartConfig.find((c) => c.id == widget.chartConfigId)
      ?.chartType;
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
  async widgetFilter(isRemove?: boolean, forceLoadId?: any) {
     
    for (const el of this.widgets) {
      let currentWidget = this.widgets.find((w) => w.id == el.id);

      // Build combined filter expression
      let combinedExpression = '';
      let shamsi = false;

      // 1. Get main filter bar filters
      if (el.chartConfig[this.currentLevel]?.filterListJson) {
        let filterListJson = JSON.parse(
          el.chartConfig[this.currentLevel].filterListJson,
        );

        if (this.filter.length > 0) {
          this.filter.forEach((item: any) => {
            if (item.value) {
              item.value = this.replaceAtSymbol(item.value);
            }
            filterListJson.forEach((li: any) => {
              if (parseInt(li.name) == item.Id) {
                let filterClause = this.buildFilterClause(item, li);
                if (filterClause) {
                  if (combinedExpression) {
                    combinedExpression += ' AND ' + filterClause.expression;
                  } else {
                    combinedExpression = filterClause.expression;
                  }
                  shamsi = filterClause.shamsi || shamsi;
                }
              }
            });
          });
        }

        // 2. Get chart-specific filters (drill-down)
        const chartFilter = this.chartFilters.find(
          (f) => f.reportItem.id === el.id,
        );
        if (chartFilter?.expression?.length > 0) {
          chartFilter.expression.forEach((filterItem: any) => {
            if (filterItem.expression) {
              if (combinedExpression) {
                combinedExpression += ' AND ' + filterItem.expression;
              } else {
                combinedExpression = filterItem.expression;
              }
            }
          });
        }

        // Load data with combined expression
        const filterName = el.chartConfig[this.currentLevel]?.filterListJson
          ? JSON.parse(el.chartConfig[this.currentLevel].filterListJson)[0]
              ?.name || ''
          : '';

        if (
          combinedExpression ||
          (isRemove === false && this.isFirstLoad === true)
        ) {
          let widgetData = await this.getWidgetDataByFilter(
            el,
            filterName,
            combinedExpression || undefined,
            shamsi,
          );

          if (widgetData.length > 0) {
            if (widgetData.length == 1) {
              currentWidget.data = JSON.parse(widgetData[0]);
            } else {
              currentWidget.data = widgetData.map((item) => JSON.parse(item));
            }
          }
        }

        // Handle forceLoadId
        if (forceLoadId) {
          let filterListJson = el.chartConfig[this.currentLevel].filterListJson
            ? JSON.parse(el.chartConfig[this.currentLevel].filterListJson)
            : [];

          if (filterListJson.find((t: any) => t.name == forceLoadId)) {
            let widgetData = await this.getWidgetDataByFilter(el, '', '');
            if (widgetData.length > 0) {
              if (widgetData.length == 1) {
                currentWidget.data = JSON.parse(widgetData[0]);
              } else {
                currentWidget.data = widgetData.map((item) => JSON.parse(item));
              }
            }
          }
        }
      }
    }
  }

  private buildFilterClause(
    item: any,
    li: any,
  ): { expression: string; shamsi?: boolean } | null {
    let expression = '';
    let shamsi = false;

    if (item.Type == 'text') {
      expression = `[@${li.field}] like N'%${item.value}%'`;
    } else if (item.Type == 'comboBox') {
      const x = item.value.map((f: any) => `N'${f}'`).join(',');
      expression = `[@${li.field}] IN(${x})`;
    } else if (item.Type == 'comboBoxSingle') {
      const x = `N'${item.value}'`;
      expression = `[@${li.field}] IN(${x})`;
    } else if (item.Type == 'Date' || item.Type == 'number') {
      let vT, vF;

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

      if (vF && vT) {
        expression = `[@${li.field}] BETWEEN '${vF}' AND '${vT}'`;
      } else if (vF && !vT) {
        expression = `[@${li.field}] >= '${vF}'`;
      } else if (!vF && vT) {
        expression = `[@${li.field}] <= '${vT}'`;
      }
    }

    return expression ? { expression, shamsi } : null;
  }

  hasPrivateFilter(item): Array<any> {
    return this.filterWidget.filter(
      (t) => t.filterConfig[0].configIdFilter == item.chartConfig[0].id,
    );
  }

  filterModal(item) {
    let configId = item.chartConfig[this.currentLevel].id;
    this.privateFilterWidget = this.filterWidget.filter(
      (t) => t.filterConfig[0].configIdFilter == configId,
    );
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
      modal.componentInstance.filterWidgets.forEach((widget) => {
        const widgetValue = widget.getValue();
        if (widgetValue !== false) {
          const widgetId = widgetValue.Id;
          const existingIndex = this.privateFilter.findIndex(
            (item) => item.id === widgetId,
          );

          if (existingIndex >= 0) {
            this.privateFilter[existingIndex] = widgetValue;
          } else {
            this.privateFilter.push(widgetValue);
          }
        }
      });

      this.updatePrivateFilter.emit(this.privateFilter);
    });
  }
  getSubCategory(e) {
    var split = e.split('θ');
    split[1] = JSON.parse(split[1]);
    split[1].filter = this.filter;
    var route = split[0] + 'θ' + JSON.stringify(split[1]);
    this.openCategurie.emit(route);
  }
  async widgetDataItemClick(dataItem: any) {
    let currentLevel = dataItem.widget.chartConfig.find(
      (c) => c.id == dataItem.widget.chartConfigId,
    )?.configLevel;

    if (currentLevel != undefined) {
      let nextConfig = dataItem.widget.chartConfig.find(
        (c) => c.configLevel == currentLevel + 1,
      );
      this.currentLevel = currentLevel + 1;

      if (nextConfig != undefined) {
        let currentWidget = this.widgets.find(
          (w) => w.id == dataItem.widget.id,
        );
        currentWidget.chartConfigId = nextConfig.id;
        currentWidget.title = nextConfig.title;

        // Create drill-down filter expression
        const fieldName = dataItem.config.categoryField
          ? dataItem.config.categoryField
          : dataItem.config.valueXField
            ? dataItem.config.valueXField
            : dataItem.config.valueField;

        const fieldValue = dataItem.selectedData[fieldName];
        const drillDownExpression = `[@${fieldName}]=N'${fieldValue}'`;

        // Add to chartFilters array
        const existingFilterIndex = this.chartFilters.findIndex(
          (f) => f.reportItem.id === currentWidget.id,
        );

        if (existingFilterIndex !== -1) {
          // Check if this filter already exists at this level
          const levelFilters =
            this.chartFilters[existingFilterIndex].expression;
          const filterExists = levelFilters.some(
            (f: any) => f.expression === drillDownExpression,
          );

          if (!filterExists) {
            this.chartFilters[existingFilterIndex].expression.push({
              key: fieldName,
              fields: [
                {
                  fieldName: fieldName,
                  resourceId: nextConfig.resourceId,
                  id: 0,
                  fieldDisplayName: '',
                },
              ],
              expression: drillDownExpression,
            });
          }
        } else {
          this.chartFilters.push({
            reportItem: currentWidget,
            expression: [
              {
                key: fieldName,
                fields: [
                  {
                    fieldName: fieldName,
                    resourceId: nextConfig.resourceId,
                    id: 0,
                    fieldDisplayName: '',
                  },
                ],
                expression: drillDownExpression,
              },
            ],
          });
        }

        // Clear data and reload with combined filters
        currentWidget.data = [];
        await this.loadWidgetWithCombinedFilters(currentWidget);
      }
    }
  }

  async loadWidgetWithCombinedFilters(widget: IWidgetsModel) {
    // Build combined expression
    let combinedExpression = '';
    let shamsi = false;

    // 1. Get main filter bar filters
    if (widget.chartConfig[this.currentLevel].filterListJson) {
      let filterListJson = JSON.parse(
        widget.chartConfig[this.currentLevel].filterListJson,
      );

      if (this.filter.length > 0) {
        this.filter.forEach((item: any) => {
          filterListJson.forEach((li: any) => {
            if (parseInt(li.name) == item.Id) {
              let filterClause = this.buildFilterClause(item, li);
              if (filterClause) {
                if (combinedExpression) {
                  combinedExpression += ' AND ' + filterClause.expression;
                } else {
                  combinedExpression = filterClause.expression;
                }
                shamsi = filterClause.shamsi || shamsi;
              }
            }
          });
        });
      }
    }

    // 2. Get chart-specific filters (drill-down)
    const chartFilter = this.chartFilters.find(
      (f) => f.reportItem.id === widget.id,
    );
    if (chartFilter?.expression?.length > 0) {
      chartFilter.expression.forEach((filterItem: any) => {
        if (filterItem.expression) {
          if (combinedExpression) {
            combinedExpression += ' AND ' + filterItem.expression;
          } else {
            combinedExpression = filterItem.expression;
          }
        }
      });
    }

    // Get filter name for API call
    const filterName = widget.chartConfig[this.currentLevel].filterListJson
      ? JSON.parse(widget.chartConfig[this.currentLevel].filterListJson)[0]
          ?.name || ''
      : '';

    // Load data with combined expression
    let widgetData = await this.getWidgetDataByFilter(
      widget,
      filterName,
      combinedExpression || undefined,
      shamsi,
    );

    if (widgetData.length > 0) {
      if (widgetData.length == 1) {
        widget.data = JSON.parse(widgetData[0]);
      } else {
        widget.data = widgetData.map((item) => JSON.parse(item));
      }
    }
  }

  async backChartConfig(item: IWidgetsModel) {
    let currentLevel = item.chartConfig.find(
      (c) => c.id == item.chartConfigId,
    )?.configLevel;
    if (currentLevel > 0) {
      let previouseConfig = item.chartConfig.find(
        (c) => c.configLevel == currentLevel - 1,
      );
      this.currentLevel = currentLevel - 1;

      let currentWidget = this.widgets.find((w) => w.id == item.id);
      currentWidget.chartConfigId = previouseConfig.id;
      currentWidget.title = previouseConfig.title;

      // Remove the last drill-down filter
      const existingFilterIndex = this.chartFilters.findIndex(
        (f) => f.reportItem.id === item.id,
      );

      if (existingFilterIndex !== -1) {
        const chartFilter = this.chartFilters[existingFilterIndex];
        if (chartFilter.expression.length > 0) {
          chartFilter.expression.pop(); // Remove last filter

          if (chartFilter.expression.length === 0) {
            // Remove the entire filter entry if no filters left
            this.chartFilters.splice(existingFilterIndex, 1);
          }
        }
      }

      currentWidget.data = [];
      await this.loadWidgetWithCombinedFilters(currentWidget);
    }
  }

  async getWidgets(forceLoadData?) {
    let sub = new ReplaySubject<boolean>();

    let resp = await this._widgets.request({
      action: this._widgets.actions.get,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        categoryId: this.selectedNode.key,
        cartType: 'chart',
      }),
    });
    if (resp.succeed) {
      this.ChartTitle = resp.data[0].chartConfig[0].title;

      this.widgets = resp.data;
      this.JsonData = resp.data[0].jsonText;
      for (const w of this.widgets) {
        w.chartConfigId = w.chartConfig[0]?.id;
        w.title = w.chartConfig.find((c) => c.id == w.chartConfigId)?.title;
        w.gridConfigId = w.gridConfig[0]?.id;
      }
      if (forceLoadData) {
        this.provideWidgetData();
        this.widgetFilter();
      }
      sub.next(true);
    } else {
      sub.next(false);
    }
    return firstValueFrom(sub);
  }

  async getWidgetDataByFilter(
    item: IWidgetsModel,
    fildName: string,
    expression?: string,
    Shamsi: boolean = false,
  ) {
    let subject = new ReplaySubject<string[]>();

    // Prepare the expression array
    let expressionArray: any[] = [];

    if (expression && expression.trim() !== '') {
      expressionArray = [
        {
          Key: fildName || '',
          Shamsi: Shamsi,
          fields: [
            {
              fieldDisplayName: '',
              fieldName: fildName || '',
              id: 0,
              resourceId: item.chartConfig[0].resourceId,
            },
          ],
          Expression: expression,
        },
      ];
    }

    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.chartConfigId,
        cartType: item.cartType,
        expression: expressionArray,
        resourceId: item.chartConfig[0].resourceId,
      },
    });

    if (resp.succeed && resp.data?.length > 0) {
      subject.next(resp.data.map((item) => item.jsonText));
    } else {
      var erromode = {
        id: item.chartConfigId,
        cartType: item.cartType,
        expression: expressionArray,
        resourceId: item.chartConfig[0].resourceId,
      };
      console.log('error chart-->', erromode);
      this._messageBox.error(
        this.g[this._language.lang].errorOccurred +
          ' ' +
          this.g[this._language.lang].in +
          ' ' +
          item.title,
      );

      subject.next([]);
    }

    return firstValueFrom(subject);
  }

  async getWidgetData(item: IWidgetsModel, expressionData?: any) {
    if (item) {
    }
    let subject = new ReplaySubject<string[]>();
    let expression = this.chartFilters?.find(() => true)?.expression ?? [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.loadWidgetData,
      method: ApiMethods.post,
      body: {
        id: item.chartConfigId,
        cartType: item.cartType,
        expression: expression,
        resourceId: item.chartConfig[0].resourceId,
      },
    });

    if (resp.succeed && resp.data?.length > 0) {
      subject.next(resp.data.map((item) => item.jsonText));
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

  async provideWidgetData() {
    for (const item of this.widgets) {
      (await this.getWidgetData(item)).subscribe(async (x) => {
        if (x.length == 1) item.data = JSON.parse(x[0]);
        else item.data = x.map((items) => JSON.parse(items));
        await this.checkReportFilters(item);
      });
    }
  }

  // Maximize chart modal
  openMaximizeModal(item: IWidgetsModel) {
    const modal = this._modal.create({
      nzTitle: item.title,

      nzContent: MaximizeChartComponent,
      nzFooter: '   ',
      nzWidth: '100%',
    });

    modal.componentInstance.item = {
      ...item,
      id: item.id + '-maximized',
      isModal: true,
    };

    modal.afterClose.subscribe(() => {});
  }

  // Filter management
  chartFilters: { reportItem: IWidgetsModel; expression: any[] }[] = [];

  openFields(item: IWidgetsModel) {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ResourceFiltersContainerComponent,
      nzData: {
        fromModal: true,
        resourceIds: item.chartConfig[0].resourceId,
        expressions: this.chartFilters.find((f) => f.reportItem.id == item.id)
          ?.expression,
      },
      nzTitle: ' ',
      nzWrapClassName: 'resource-filter-modal',
      nzFooter: '   ',
    });
    modal.afterClose.subscribe(async (e) => {
      if (!e) {
        return;
      } else {
        if (e?.length > 0) {
          if (this.chartFilters.find((f) => f.reportItem.id === item.id))
            this.chartFilters.find(
              (f) => f.reportItem.id === item.id,
            ).expression = e;
          else this.chartFilters.push({ reportItem: item, expression: e });

          if (e[0].expression === '') {
            item.hasFilter = false;
            this.chartFilters.length = 0;
          } else item.hasFilter = true;

          await this.saveFilter(item, e);
        }
      }
    });
  }

  async saveFilter(widget: IWidgetsModel, filters: IGroupedFields[]) {
    let existing = JSON.parse(
      await this._idb.readData('Filters', widget.id.toString()),
    );
    if (existing && existing.length > 0) {
      await this._idb.remove('Filters', widget.id.toString());
    }
    this._idb.addData('Filters', {
      jsonData: JSON.stringify(filters),
      status: indexedDbDataStatus.stable,
      request: widget.id.toString(),
    });
    this.getWidgets();
  }

  async checkReportFilters(item: IWidgetsModel) {
    let existing = JSON.parse(
      await this._idb.readData('Filters', item.id.toString()),
    );
    if (existing && existing.length > 0) {
      this.chartFilters.push({
        reportItem: item,
        expression: JSON.parse(existing[0].jsonData),
      });
      item.hasFilter = true;
    }
  }
  openChatbotModal(item: IWidgetsModel) {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChatbotComponent,
      nzData: {
        inputData: JSON.stringify(item.data),
        widgetPrompt: item.widgetPrompt,

        // chartData: this.selectedChart,
        // categoryFieldId: this.categoryField,
        // widgetFilter: this.widgetItem,
        // widgetData: item,
      },
      nzTitle: this.g[this._language.lang].chatbot,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe(() => {});
  }
  openModal(item: IWidgetsModel) {
    this.categoryField = item.categoryId;
    this.selectedChart = item;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChartPickerComponent,
      nzData: {
        chartData: this.selectedChart,
        categoryFieldId: this.categoryField,
        widgetFilter: this.widgetItem,
        widgetData: item,
      },
      nzTitle: item.title,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.getWidgets(true);
    });
  }

  async deleteChart(id) {
    let resp = await this._widgets.request({
      action: this._widgets.actions.deleteWidget,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        id: id,
      }),
    });

    if (resp.succeed) {
      this._messageBox.success(
        this.g[this._language.lang][resp.message] || 'SuccessMessage',
      );
      this.widgets = this.widgets.filter((t) => t.id != id);
    } else {
      this._messageBox.error(
        this.g[this._language.lang][resp.message] || 'ErrorMessage',
      );
    }
  }
}
