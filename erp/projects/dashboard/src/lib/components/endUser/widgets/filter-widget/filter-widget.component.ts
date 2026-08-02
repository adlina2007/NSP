import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { firstValueFrom, Subject } from 'rxjs';

import { FormControl } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ApiMethods, ArraysService, globalization, LanguageService } from 'common-services';
import { WidgetHttpService } from "shareFormsArchive";
import { AddFilterComponent } from '../../../admin/components/addFilter/addFilter.component';
import { toJalaliPipe } from 'common-modules';

@Component({
  selector: 'filter-widget',
  templateUrl: 'filter-widget.component.html',
  standalone:false
})
export class FilterWidgetComponent implements OnInit {
  @Input() widgetItem: any;
  @Input() filter: any;
  @Input() filterRemove: any;
  @Input() chartClick: any;
  @Input() privateFilterWidget: any;
  @Output() dataItemClick = new EventEmitter<any>();
  @Output() updateWidget = new EventEmitter<any>();
  @Output() deleteWidget = new EventEmitter<any>();

  filterData: any;
  selectData: any = [];
  filterValue: FormControl = new FormControl([], []);
  filterValueFrom: FormControl = new FormControl('', []);
  filterValueTo: FormControl = new FormControl('', []);
   g = globalization;
  constructor(
    private _widgets: WidgetHttpService,
    private _messageBox: NzMessageService,
    private _modal: NzModalService,
    private _arraysService: ArraysService,
    public _language: LanguageService,
        private _toJalaliPipe: toJalaliPipe,
  
    
  ) {}
  ngOnChanges(changes: SimpleChanges) {
    if (changes['filterRemove']) {
      if (
        this.filterRemove &&
        this.widgetItem.filterConfig[0].id == this.filterRemove
      ) {
        this.filterValue.setValue(null);
        this.filterValueFrom.setValue(null);
        this.filterValueTo.setValue(null);
      
      }
    }
    if (changes['filter']) {
      this.filterChart();
    }
    if (changes['chartClick']) {
      if (this.chartClick) {
        if (this.widgetItem.filterConfig[0].id == this.chartClick.filterName) {
          if (this.widgetItem.filterConfig[0].type == 'comboBox'||this.widgetItem.filterConfig[0].type == 'comboBoxSingle') {
            const newValue = [...this.filterValue.value];
            newValue.push(this.chartClick.value);
            this.filterValue.setValue(newValue);
          } else {
            this.filterValue.setValue(this.chartClick.value);
          }
          this.filterChart();
        }
      }
    }
    if (changes['privateFilterWidget']) {
       
      this.addValue();
    }
  }
  ngOnInit(): void {
    //filterValue
    //console.log(this.widgetItem.filterConfig[0])
    if (this.widgetItem.filterConfig[0].type == 'comboBox') {
      this.getWidgetData(this.widgetItem);
      var split = this.widgetItem.filterConfig[0].defultValue
        ? this.widgetItem.filterConfig[0].defultValue.split(',')
        : null;
      this.filterValue.setValue(
        this.widgetItem.filterConfig[0].defultValue ? split : null
      );
      // this.filterChart();
    }
    if(this.widgetItem.filterConfig[0].type == 'comboBoxSingle'){
      this.getWidgetData(this.widgetItem);
      this.filterValue.setValue(
        this.widgetItem.filterConfig[0].defultValue
        ? this.widgetItem.filterConfig[0].defultValue
        : null
      );
    }
    if (this.widgetItem.filterConfig[0].type == 'text') {
      this.filterValue.setValue(
        this.widgetItem.filterConfig[0].defultValue
          ? this.widgetItem.filterConfig[0].defultValue
          : null
      );
      // this.filterChart();
    }
 if (this.widgetItem.filterConfig[0].type == 'Date' || this.widgetItem.filterConfig[0].type == 'number') {
    // Handle defultValue - convert @today to current date
    let defultValue = this.widgetItem.filterConfig[0].defultValue;
    if (defultValue === '@today') {
        defultValue = this.getCurrentJalaliDate();
    }
    this.filterValueFrom.setValue(defultValue ? defultValue : null);
    
    // Handle defultValueTo - convert @today to current date
    let defultValueTo = this.widgetItem.filterConfig[0].defultValueTo;
    if (defultValueTo === '@today') {
        defultValueTo = this.getCurrentJalaliDate();
    }
    this.filterValueTo.setValue(defultValueTo ? defultValueTo : null);
}
    if (this.widgetItem.filterConfig[0].type) {
      // setTimeout(() => {
      this.filterChart();

      //}, 2000);
    }

    if (this.privateFilterWidget.length > 0) {
      this.addValue();
    }
  }
  getCurrentJalaliDate(): string {
   return this._toJalaliPipe.transform(new Date().toISOString().split('T')[0].replace(/-/g, '/'))
}
  getValue() {
    if (this.widgetItem.filterConfig[0].type == 'comboBox'||this.widgetItem.filterConfig[0].type == 'comboBoxSingle') {
      return {
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      };
    }
    if (this.widgetItem.filterConfig[0].type == 'text') {
      return {
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      };
    }
    if (
      this.widgetItem.filterConfig[0].type == 'Date' ||
      this.widgetItem.filterConfig[0].type == 'number'
    ) {
      return {
        Name: this.widgetItem.filterConfig[0].name,
        valueFrom: this.filterValueFrom.value,
        valueTo: this.filterValueTo.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      };
    } else {
      return false;
    }
  }
  filterChart() {
    if (this.widgetItem.filterConfig[0].type == 'comboBox'||this.widgetItem.filterConfig[0].type == 'comboBoxSingle') {
      var selected = this.selectData.filter((t) =>
        this.filterValue.value?.includes(t.value)
      );
      const titles = selected.map((item) => item.Title);
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        label: titles,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    }
    if (this.widgetItem.filterConfig[0].type == 'text') {
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    } else if (
      this.widgetItem.filterConfig[0].type == 'Date' ||
      this.widgetItem.filterConfig[0].type == 'number'
    ) {
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        valueFrom: this.filterValueFrom.value,
        valueTo: this.filterValueTo.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    }
  }
  filterChartPrivate() {
     
    let isExist = this.privateFilterWidget.some(
      (t) => t.Id == this.widgetItem.filterConfig[0]?.id
    );
    if (!isExist) {
      return;
    }
    if (this.widgetItem.filterConfig[0].type == 'comboBox'||this.widgetItem.filterConfig[0].type == 'comboBoxSingle') {
      var selected = this.selectData.filter((t) =>
        this.filterValue.value?.includes(t.value)
      );
      const titles = selected.map((item) => item.Title);
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        label: titles,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    }
    if (this.widgetItem.filterConfig[0].type == 'text') {
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        value: this.filterValue.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    } else if (
      this.widgetItem.filterConfig[0].type == 'Date' ||
      this.widgetItem.filterConfig[0].type == 'number'
    ) {
      this.dataItemClick.emit({
        Name: this.widgetItem.filterConfig[0].name,
        valueFrom: this.filterValueFrom.value,
        valueTo: this.filterValueTo.value,
        Id: this.widgetItem.filterConfig[0].id,
        Type: this.widgetItem.filterConfig[0].type,
        Title: this.widgetItem.title,
        isPrivate:
          this.widgetItem.filterConfig[0].configIdFilter == null ? false : true,
      });
    }
  }
  addValue() {
    if (this.privateFilterWidget && this.privateFilterWidget.length > 0) {
      this.privateFilterWidget.forEach((element) => {
        if (this.widgetItem.filterConfig[0].id == element.Id) {
          if (
            this.widgetItem.filterConfig[0].type == 'comboBox' ||
            this.widgetItem.filterConfig[0].type == 'text'||this.widgetItem.filterConfig[0].type == 'comboBoxSingle'
          ) {
            this.filterValue.setValue(element.value);
          } else {
            this.filterValueFrom.setValue(element.valueFrom);
            this.filterValueTo.setValue(element.valueTo);
          }
        }
      });
      this.filterChartPrivate();
    }
  }

  openModal() { 
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddFilterComponent,
      nzData: {
        categoryFieldId: this.widgetItem.categoryFieldId,
        widgetData: this.widgetItem,
      },
      nzTitle: this.g[this._language.lang].createFilter,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.updateWidget.emit(true);

      if (e && e.refresh) {
        //this.getWidgets();
      } else {
        // this.selectedParentNode = e;
      }
    });
  }
 async deleteFilter() {
  let resp = await   this._widgets
      .request({
        action: this._widgets.actions.deleteWidget,
        method: ApiMethods.get,
        query: this._widgets.encodeQueryData({
          id: this.widgetItem.id,
        }),
      })
      
        if (resp.succeed) {
          this.deleteWidget.emit(this.widgetItem.id);

          if (resp.message.substring(0, 3) == 'msg')
            this._messageBox.success(this.g[this._language.lang][resp.message]);
          else
            this._messageBox.success(
              this.g[this._language.lang].SuccessMessage  || 'SuccessMessage');
        } else {
          if (resp.message.substring(0, 3) == 'msg')
            this._messageBox.error(this.g[this._language.lang][resp.message]);
          else
            this._messageBox.error(
              this.g[this._language.lang][resp.message]  || 'ErrorMessage');
        }
      ;
  }
 async getWidgetData(item: any) {
    let subject = new Subject<boolean>();
    let expression = [];
  let resp = await   this._widgets
      .request({
        action: this._widgets.actions.loadWidgetData,
        method: ApiMethods.post,
        body: {
          id: item.filterConfig[0].id,
          cartType: item.cartType,
          expression: expression,
          resourceId: item.filterConfig[0].resourceId,
        },
      })
      
        if (resp.succeed && resp.data?.length > 0) {
          this.filterData = JSON.parse(resp.data[0].jsonText);

          var dd = this.widgetItem.filterConfig[0].dependentDisplay;
          var df = this.widgetItem.filterConfig[0].dependentField;
          this.filterData.forEach((el) => {
            var obj = {
              Title: `${el[dd]}`,
              value: `${el[df]}`,
            };

            this.selectData.push(obj);
          });
          this.selectData = this._arraysService.getDistinctByField(
            this.selectData,
            'Title'
          );
          this.selectData = this._arraysService.getDistinctByField(
            this.selectData,
            'value'
          );
          subject.next(true);
          // this.filterChart();
        } else {
          subject.next(false);
        }
      ;

    return firstValueFrom(subject);
  }
  onlyUnique(value, index, array) {
    return array.indexOf(value) === index;
  }
}
