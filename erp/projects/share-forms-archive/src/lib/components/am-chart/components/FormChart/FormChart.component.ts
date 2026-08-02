import { Component, inject, OnInit } from '@angular/core';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import { WidgetHttpService } from '../../../../services/widgets.http.service';

@Component({
  selector: 'formChart',
  styleUrl: 'FormChart.component.scss',
  templateUrl: 'FormChart.component.html',
  standalone: false,
})
export class FormChartComponent implements OnInit {
  widgets: any = [];
  currentLevel = 0;
  chartFilters: any = [];
  readonly _modalRef: any = null;
  readonly modalData: {
    filter: any;
    id: any;
  };
  g = globalization;
  constructor(
    public _widgets: WidgetHttpService,
modal: NzModalService,
    public _language: LanguageService,
  ) {
    try {
      this.modalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);
      
       
    } catch (error) {}
  }
  ngOnInit(): void {
    this.getWidgets();
  }
  async getWidgets() {
    this.widgets = [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.get,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        widgetsId: this.modalData.id,
      }),
    });
    {
      if (resp.succeed) {
        this.widgets = resp.data;
        this._modalRef.config.nzTitle=this.widgets[0].chartConfig[0].title;
        this.widgets[0].chartConfigId =
          this.widgets[0].chartConfig[this.currentLevel].id;
        this.loadWidgetWithCombinedFilters(this.widgets[0]);
        // this.reportWidgets = resp.data.filter(w => w.cartType == 'Report');
      } else {
        console.error('widget resp error --> ', resp);
      }
    }
  }
  getWidgetActiveChartType(widget: any) {
    return widget.chartConfig.find((c) => c.id == widget.chartConfigId)
      ?.chartType;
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
  async loadWidgetWithCombinedFilters(widget: any) {
    // Build combined expression
    let combinedExpression = '';
    let shamsi = false;

    // 1. Get main filter bar filters
    if (widget.chartConfig[this.currentLevel].filterListJson) {
      let filterListJson = JSON.parse(
        widget.chartConfig[this.currentLevel].filterListJson,
      );

      if (this.modalData.filter.length > 0) {
        this.modalData.filter.forEach((item: any) => {
          if (item.value) {
            let filterClause = this.buildFilterClause(item);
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
  }
  async getWidgetDataByFilter(
    item: any,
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
        id: item.chartConfig[this.currentLevel].id,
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
      // this._messageBox.error(this.g[this._language.lang].errorOccurred+' '+this.g[this._language.lang].in+' ' +item.title);

      subject.next([]);
    }

    return firstValueFrom(subject);
  }
  private buildFilterClause(
    item: any,
  ): { expression: string; shamsi?: boolean } | null {
    let expression = '';
    let shamsi = false;
    expression = `[@${item.chartFieldValue}] like N'%${item.value}%'`;

    return expression ? { expression, shamsi } : null;
  }
}
