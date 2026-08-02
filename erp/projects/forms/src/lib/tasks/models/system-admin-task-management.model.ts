export interface IListTaskListModel {
  id: string;
  taskId: string;
  title: string;
  userId: string;
  lastStatus: number;
  lastStatusTitle: string;
  lastStatusColor: string;
  description: string;
  formName: string;
  reminder: string;
  PlanTime: string
  RealTime: string;
  category: string;
  categoryId: number;
  PriorityId: number;
  PriorityTitle: string;
  DoningPercent: number;
  RepeatType: string;
  DependencyType: number;
  DependencyTask: number;

  fromDate: string;
  toDate: string;

  months: string;
  daysWeek: string;
  daysMonth: string;
  fromYear: string;
  toYear: string;
  realDoDate: string;

}
export interface ITaskListModel {
  id: string;
  taskId: string;
  title: string;
  userId: string;
  lastStatus: number;
  lastStatusTitle: string;
  lastStatusColor: string;
  description: string;
  formName: string;
  reminder: string;
  PlanTime: string
  RealTime: string;
  category: string;
  categoryId: number;
  PriorityId: number;
  PriorityTitle: string;
  DoningPercent: number;
  RepeatType: string;
  DependencyType: number;
  DependencyTask: number;

  fromDate: string;
  toDate: string;

  months: string;
  daysWeek: string;
  daysMonth: string;
  fromYear: string;
  toYear: string;

  jobs?: IJobListModel[];
  fileupload: string;
  realDoDate: string;
  fullname:string;
}
export interface IUsersTaskModel {
  id: string,
  firstname?: string,
  lastname?: string,
  checked: boolean
}
export const TaskListTitles = [

   { name: 'title', displayName: 'title', type: 'string', i: 0 },
  { name: 'lastStatusTitle', displayName: 'lastStatusTitle', type: 'string', i: 1 },
  { name: 'toDate', displayName: 'deadline', type: 'string', i: 2 },
  { name: 'fullName', displayName: 'name', type: 'string', i: 3 },
  { name: 'realTime', displayName: 'RealTime', type: 'string', i: 4 },
  { name: 'description', displayName: 'description', type: 'string', i: 5 },
  { name: 'actions', displayName: 'operation', type: 'action', i: 6 },
]
export interface IJobListModel {
  id: number;
  taskId: number;
  doDate: string;
  fromHour: number;
  toHour: number;
  isDelete: Boolean;
}

export interface Task_View {
  taskId: string;
  userId: string;
  startDate: string;
  enddate: string;
  title: string;
  lastStatus: number;
  description: string;
  formName: string;
}
