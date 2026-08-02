export interface IChartConfig {
    id: number;
    configJson: string;
    title: string;
    resourceId: number;
    chartType: string;
    widgetId?: number;
    actionName?: string;
    actionType?: string;
    configLevel?: number;
    filterListJson?:string;
    isMultiResource?:boolean;
    showDiffrent?:boolean;
  localFormula?:string;
backGroundColor?:string;
  }
  