export interface IOutboxModel {
    actionTime: string;
    branchId: number;
    createTime: string;
    creatorName: string;
    deadline: number;
    id: string;
    isActive: boolean;
    isArchive: boolean;
    isSeen: boolean;
    processId: string;
    processName: string;
    referenceCode: string;
    roleName: string;
    status: number;
    taskId: string;
    title: string;
    creatorDisplayName: string;
    formName: string;
    companyName: string;
    isCamundaTask: boolean;
    localRoleName: string;
}
export const OutboxHeaders = [
      { name: 'localRoleName',       displayName: 'reciever',    type: 'string', i:0 }
    , { name: 'createTime',     displayName: 'sendDate',    type: 'date'    , i:1}
    , { name: 'referenceCode',  displayName: 'docNumber',   type: 'string' , i:2 }
    , { name: 'processName',    displayName: 'title',       type: 'string' , i:3 }
    , { name: 'title',          displayName: 'status',      type: 'string' , i:4 }
    , { name: 'action',         displayName: 'operation',   type: 'action' , i:5 }
];