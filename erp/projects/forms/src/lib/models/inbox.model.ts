export interface IInboxModel {
  actionTime: string;
  branchId: number;
  createTime: string;
  creatorName: string;
  deadline: number;
  id: string;
  isActive: boolean;
  isLast: boolean;
  isArchive: boolean;
  isSeen: boolean;
  processId: string;
  processName: string;
  selfRef?: boolean;
  referenceCode: string;
  roleName: string;
  status: number;
  taskId: string;
  title: string;
  creatorDisplayName: string;
  formName: string;
  description: string;
  companyName: string;
  decisions: string;
  isCamundaTask: boolean;
}

export const InboxHeaders = [
    { name: 'creatorDisplayName', displayName:  'sender', type: 'string', i:0}
    , { name: 'createTime', displayName:  'recieveDate', type: 'date', i:1 }
    , {name: 'referenceCode', displayName:  'docNumber', type: 'string', i:2}
    , {name: 'processName', displayName:  'title', type: 'string', i:3}
    , {name: 'title', displayName:  'status', type: 'string', i:4}
    , {name: 'formName', displayName: 'formName', type: 'string', i:5}
    , {name: 'action', displayName:  'operation', type: 'action', i:6}
];