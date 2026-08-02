import {
  Component,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiMethods } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { globalization } from 'common-services';
import { LanguageService } from 'common-services';
import { ChartHttpService } from '../../services/chart.http.service';
import { ResourcesService } from '../../services/resources.service';
import { FormsHttpService } from 'common-services';
import { FormWidgetService } from '../../../services/FormWidget.service';

@Component({
  selector: 'form-chart',
  templateUrl: './form-chart.component.html',
  styleUrls: ['./form-chart.component.scss'],
  standalone: false,
})
export class FormChartComponent {
  @Input() entityName: string = '';
  @Output() formDataChange = new EventEmitter<any>();

  tableName: string = '';
  schema: string = '';
  g = globalization;
  mainForm!: FormGroup;
  chartOptions: any[] = [];
  fieldOptions: any[] = [];
  formWidgetData: any[] = [];
  chartFieldOptionsMap: Map<number, any[]> = new Map();

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private _chartHttpService: ChartHttpService,
    private resourcesService: ResourcesService,
    private _formsService: FormsHttpService,
    public _language: LanguageService,
    public _formWidgetService: FormWidgetService,
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    var split = this.entityName.split('.');
    this.schema = split[0];
    this.tableName = split[1];
    this.getAllChart();
    this.getField();
    this.getFormWidget();
  }

  async getAllChart() {
    let resp = await this._chartHttpService.request({
      action: this._chartHttpService.actions.getAllChart,
      method: ApiMethods.get,
      query: this._chartHttpService.encodeQueryData({}),
    });
    if (resp.data) {
      this.chartOptions = resp.data;
    }
  }

  async getField() {
    let resp = await this._formsService.request({
      action: this._formsService.actions.getFormFieldMetadata,
      method: ApiMethods.get,
      query: this._formsService.encodeQueryData({
        TableName: this.tableName,
        Schema: this.schema,
      }),
    });
    if (resp.succeed) {
      this.fieldOptions = resp.data.fields;
    }
  }

  async getFormWidget() {
    let resp = await this._formWidgetService.request({
      action: this._formWidgetService.actions.getFormWidget,
      method: ApiMethods.get,
      query: this._formWidgetService.encodeQueryData({
        entityName: this.entityName,
      }),
    });
    if (resp.succeed) {
      this.formWidgetData = resp.data;
      this.resetFormAndReload();
    }
  }

  resetFormAndReload(): void {
    this.chartsArray.clear();
    this.chartFieldOptionsMap.clear();
    
    if (this.formWidgetData && this.formWidgetData.length > 0) {
      this.loadWidgetsToForm();
    } else {
      this.addChart();
    }
  }

  loadWidgetsToForm(): void {
    this.chartsArray.clear();
    this.chartFieldOptionsMap.clear();

    this.formWidgetData.forEach((widget, index) => {
      const chartForm = this.createChartForm();
      
      chartForm.patchValue({
        WidgetId: widget.widgetId,
        id: widget.id
      });

      if (widget.filterConfigJson) {
        try {
          const filters = JSON.parse(widget.filterConfigJson);
          const filtersArray = chartForm.get('filters') as FormArray;
          
          while (filtersArray.length !== 0) {
            filtersArray.removeAt(0);
          }
          
          filters.forEach((filter: any) => {
            filtersArray.push(this.fb.group({
              fieldName: [filter.fieldName, Validators.required],
              chartFieldValue: [filter.chartFieldValue, Validators.required],
            }));
          });
        } catch (e) {
          console.error('Error parsing filters JSON:', e);
        }
      }

      this.chartsArray.push(chartForm);
      
      if (widget.widgetId) {
        this.getResourceField(index, widget.widgetId);
      }
    });
  }

  async getResourceField(chartIndex: number, event: any) {
    const chartId = event;
    const chart = this.chartOptions.find((t) => t.id == chartId);

    if (chart && chart.resourceId) {
      let resp = await this.resourcesService.request({
        action: this.resourcesService.actions.getFields,
        method: ApiMethods.post,
        body: { resourceId: chart.resourceId },
      });

      this.chartFieldOptionsMap.set(chartIndex, resp.data || []);
    } else {
      this.chartFieldOptionsMap.set(chartIndex, []);
    }
  }

  getChartFieldOptions(chartIndex: number): any[] {
    return this.chartFieldOptionsMap.get(chartIndex) || [];
  }

  initForm(): void {
    this.mainForm = this.fb.group({
      charts: this.fb.array([]),
    });
    this.addChart();
  }

  get chartsArray(): FormArray {
    return this.mainForm.get('charts') as FormArray;
  }

  addChart(): void {
    const chartForm = this.createChartForm();
    this.chartsArray.push(chartForm);
  }

  removeChart(index: number): void {
    if (this.chartsArray.length > 1) {
      const chartGroup = this.chartsArray.at(index) as FormGroup;
      const widgetId = chartGroup.get('id')?.value;
      
      if (widgetId) {
        this.deleteFromDatabase(index);
      } else {
        this.removeChartFromFront(index);
      }
    } else {
      this.message.warning(this.g[this._language.lang].atLeastOneChartRequired);
    }
  }

removeChartFromFront(index: number): void {
  this.chartsArray.removeAt(index);
  this.chartFieldOptionsMap.delete(index);
  this.reindexChartFieldOptionsMap(index);
  this.message.success(this.g[this._language.lang].chartSuccessfullyDeleted);
}

private reindexChartFieldOptionsMap(removedIndex: number): void {
  const newMap = new Map<number, any[]>();
  this.chartFieldOptionsMap.forEach((value, key) => {
    if (key > removedIndex) {
      newMap.set(key - 1, value);
    } else if (key < removedIndex) {
      newMap.set(key, value);
    }
  });
  this.chartFieldOptionsMap = newMap;
}

  createChartForm(): FormGroup {
    return this.fb.group({
      id: [null],
      WidgetId: ['', Validators.required],
      filters: this.fb.array([]),
    });
  }

  getFilters(chartIndex: number): FormArray {
    return this.chartsArray.at(chartIndex).get('filters') as FormArray;
  }

  addFilter(chartIndex: number): void {
    const filters = this.getFilters(chartIndex);
    const filterForm = this.createFilterForm();
    filters.push(filterForm);
  }

  removeFilter(chartIndex: number, filterIndex: number): void {
    const filters = this.getFilters(chartIndex);
    if (filters.length > 0) {
      filters.removeAt(filterIndex);
      this.message.success(this.g[this._language.lang].filterSuccessfullyDeleted);
    }
  }

  createFilterForm(): FormGroup {
    return this.fb.group({
      fieldName: ['', Validators.required],
      chartFieldValue: ['', Validators.required],
    });
  }

  async saveSingleChart(chartIndex: number) {
    const chartGroup = this.chartsArray.at(chartIndex) as FormGroup;

    if (chartGroup.valid) {
      const chartValue = chartGroup.value;
      const widgetId = chartGroup.get('id')?.value;
      
      const filtersAsJsonString = JSON.stringify(chartValue.filters || []);

      const saveData = {
        widgetType: 'chart',
        widgetId: chartValue.WidgetId,
        filterConfigJson: filtersAsJsonString,
        entityName: this.entityName,
      };

      let resp;
      if (widgetId) {
        resp = await this._formWidgetService.request({
          action: this._formWidgetService.actions.updateFormWidget,
          method: ApiMethods.post,
          body: { id: widgetId, ...saveData },
        });
      } else {
        resp = await this._formWidgetService.request({
          action: this._formWidgetService.actions.addFormWidget,
          method: ApiMethods.post,
          body: saveData,
        });
      }

      if (resp.succeed) {
        if (resp.data && resp.data.id) {
          chartGroup.patchValue({ id: resp.data.id });
        }
        
        if (resp.message && resp.message.substring(0, 3) == 'msg') {
          this.message.success(this.g[this._language.lang][resp.message]);
        } else {
          this.message.success(`${this.g[this._language.lang].chart} ${chartIndex + 1} ${this.g[this._language.lang].saveChart}`);
        }
        
        await this.getFormWidget();
      } else {
        this.message.error(this.g[this._language.lang].errorInSaving);
      }
    } else {
      this.message.error(
        `${this.g[this._language.lang].pleaseCompleteRrequiredAmount} ${this.g[this._language.lang].chart} ${chartIndex + 1}`,
      );
      this.markFormGroupTouched(chartGroup);
    }
  }

  async deleteFromDatabase(chartIndex: number) {
    const chartGroup = this.chartsArray.at(chartIndex) as FormGroup;
    const widgetId = chartGroup.get('id')?.value;
    
    if (widgetId) {
      const resp = await this._formWidgetService.request({
        action: this._formWidgetService.actions.deleteFormWidget,
        method: ApiMethods.post,
        body: { id: widgetId },
      });
      if (resp.succeed) {
        this.message.success(this.g[this._language.lang].successfullyDeleted);
        await this.getFormWidget();
      }
    } else {
      this.message.warning(this.g[this._language.lang].thisWidgetNotSavedInDatabase);
      this.removeChartFromFront(chartIndex);
    }
  }

  resetForm(): void {
    this.mainForm.reset();
    this.chartsArray.clear();
    this.chartFieldOptionsMap.clear();
    this.addChart();
    this.message.info(this.g[this._language.lang].formResetSuccessfully);
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        control.controls.forEach((group) => {
          if (group instanceof FormGroup) {
            this.markFormGroupTouched(group);
          }
        });
      }
    });
  }

  getFormValues(): any {
    return this.mainForm.value;
  }
}