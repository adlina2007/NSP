export interface IWbs {
  id: number;
  selfId?: number;
  categoryId?: number;
  title: string;
  createDate?: string;
  planedStartDate?: string;
  planedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
  startDelay?: number;
  endDelay?: number;
  planedAdvancement?: number;
  actualAdvancement?: number;
  hasChild?: boolean;
  expand?: boolean;
  levelLink?: string;
  icon?: string;
  nodeValue?: number;
  weight?: number;
  wbsLevel?: number;
  planedCost?: number;
}
