import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { IWidgetsModel, widgetSize } from '../../../../../models/data.model';
@Component({
  selector: 'maximize-chart',
  templateUrl: './maximize-chart-component.html',
  styleUrl: './maximize-chart-component.css',
  standalone:false
})
export class MaximizeChartComponent implements OnChanges, OnInit {
  @Input() item: IWidgetsModel = {
    id: '',
    cartType: '',
    data: {},
    title: ''
  }
  chartType: string = '';
  
  ngOnInit(): void {
    if (this.item.chartConfig) {
      this.chartType = this.item.chartConfig.find(c => c.id == this.item.chartConfigId).chartType;      
    }
  }
  
  ngOnChanges(changes: SimpleChanges): void {
      
    if (changes['item'].currentValue != changes['item'].previousValue) {
      this.chartType = this.item.chartConfig.find(c => c.id == this.item.chartConfigId).chartType;
    }
  }  
}
