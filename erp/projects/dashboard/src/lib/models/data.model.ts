import { IChartConfig } from './chart-config.model';

export interface IWidgetsModel {
  id: string;
  colSpan?: number;
  rowSpan?: number;
  priority?: number;
  cartType: string;
  icon?: string;
  caption?: string;
  title: string;
  route?: string;
  chartConfigId?: number;
  gridConfigId?: number;
  chartCategory?: any;
  categoryId?: number;
  chartConfig?: IChartConfig[];
  gridConfig?:any;
  data: any;
  numberConfig?:any;
  hasFilter?: boolean;
  resourceIds?: string;
  templateCode?: string;
  filterConfig?: any;
  isModal?: boolean;
  description?: string;
  widgetPrompt?: string;
  reportConfig?:any;
}

export const widgetSize = {
  colSpan_1: 'col-xl-1 col-lg-2 col-md-4 col-12',
  colSpan_2: 'col-xl-2 col-lg-3 col-md-6 col-12',
  colSpan_3: 'col-xl-3 col-lg-4 col-md-6 col-12',
  colSpan_4: 'col-xl-4 col-lg-6 col-md-6 col-12',
  colSpan_5: 'col-xl-5 col-lg-6 col-md-6 col-12',
  colSpan_6: 'col-lg-6 col-12',
  colSpan_7: 'col-lg-7 col-12',
  colSpan_8: 'col-lg-8 col-12',
  colSpan_9: 'col-lg-9 col-12',
  colSpan_10: 'col-lg-10 col-12',  
  colSpan_11: 'col-lg-11 col-12',
  colSpan_12: 'col-12',
};
