export interface IFormsMetadata {
  tableName: string;
  schemaName: string;
  entityName?: string;
  serverDate?: string;
  formName?: string;
  fields: IFieldsMetadata[];
  validators: IValidatorsModel[];
  fieldFormations: IFieldFormationModel[];
  specialConstraints: ISpecialConstraints[];
  isSys: boolean;
}

export interface IFieldsMetadata {
  fieldId: number;
  cssClass: string;
  columnLength: number;
  formControlName: string;
  formControlType: string;
  labelTitle: string;
  priority: number;
  dependentTo: string;
  dependentField: string;
  dependentFilter: string;
  dependentDisplay: string;
  dependentFormControl: string;
  formatCount: number;
  showByFormControl: string;
  showByValue: string;
  isReadOnly: boolean;
  readOnlyMode: string;
  fromFlow: string;
  baseLink: string;
  inherited: boolean;
  accessByTask: string;
  dependentGroup: string;
  dataEntryHidden: boolean;
  accessByRole: string;
  accessByGroup: string;
  fieldDescription: string;
  fromBase: string;
  formula: string;
  icon: string;
  defaultValue: string;
  fieldType: string;
  toggle: string;
  dependentJsonTo: string;
  dependentJsonField: string;
  isWorkFlowVariable: boolean;
  isFinancialDocument: boolean;
  isInboxTitle: boolean;
  dependentList: string;
  virtualField:boolean;
}

export interface IGetDependentsRequestModel {
  controlName: string;
  dependentTo: string;
  dependentField: string;
  dependentFilter: string;
  dependentDisplay: string;
  dependentList: string;
}

export interface IValidatorsModel {
  id: number;
  fieldConfigId: number;
  isRequired: boolean;
  pattern: string;
  maxLength: number;
  minLength: number;
  maxVariable: string;
  minVariable: string;
  actionName: string;
  maxValue: number;
  minValue: number;
}

export interface IFieldFormationModel {
  id: number;
  formatType: string;
  fieldConfigId: number;
  pattern: string;
}

export interface ISpecialConstraints {
  id: number;
  constraintMode: string;
  constraintFields: string;
  constraintFields2: string;
  constraintFields3: string;
  baseField: string;
  formKey: string;
}

export interface IMatrixModel {
  hFactor: any[];
  vFactor: any[];
}

export interface IMatrixDataModel {
  hFactorId: number;
  vFactorId: number;
  Value: string;
}

export interface IFormFileModel {
  file: File;
  controlName: string;
  archiveId: number;
  archiveTitle: string;
}

export enum ExportType {
  none,
  excel,
  pdf,
  word,
  jpeg,
}

export interface IPrintTemplate {
  id: number;
  entityName: string;
  templateName: string;
  templateCode: string;
  templateBody: string;
}

export const FlowHistoryHeaders = [
  { name: 'senderFullname', displayName: 'senderName', type: 'string' },
  { name: 'senderRoleName', displayName: 'senderRole', type: 'string' },
  { name: 'recieverFullname', displayName: 'recieverName', type: 'string' },
  { name: 'recieverRoleName', displayName: 'recieverRole', type: 'string' },
  { name: 'createTime', displayName: 'recieveDate', type: 'date' },
  { name: 'referenceCode', displayName: 'docNumber', type: 'string' },
  { name: 'actionTime', displayName: 'responseDate', type: 'date' },
  { name: 'processTitle', displayName: 'processTitle', type: 'string' },
  { name: 'title', displayName: 'status', type: 'string' },
];
