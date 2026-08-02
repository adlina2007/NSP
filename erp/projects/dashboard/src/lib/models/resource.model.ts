export enum resourceType {
    Sql = 1,
    Excel = 2,
    Query = 3,
}
export interface IResourceType {
    resourceType: resourceType;
    title: string;
    icon: string;
}
export enum dataTransferType {
    immediate = 1,
    scheduled = 2,
    online = 3, //DirectSource
}
export interface IDataTransferType {
    dataTransferType: dataTransferType;
    title: string;
    icon: string;    
}
export enum resourceTypeItem {
    query = 1,
    table = 2,
    view = 3,
    form = 4
}
export interface IResourceTypeItem {
    resourceTypeItem: resourceTypeItem;
    title: string;
    icon: string;
}
export interface IExcelInfo {
    key: string;
    value: string;
}
export interface IResource {
    name: string;
    resourceTypeId: number;
    dataTransferType: number;
    sqlDbConnectionInfoId: number;
    categoryId: number;
    resourceTypeItemId: number;
    originResourceName: string;
    originDatabaseName: string;
    resourceAlias: string;
    query: string;
    geoInformationId: number;

    cronExpression: string;

    excelInfoes: IExcelInfo[];
    fileName: string;

}

export interface IResourceFields {
    id: number;
    resourceId: number;
    fieldName: string;
    fieldDisplayName: string;
}
export interface IGroupedFields {
    key: any;
    fields: IResourceFields[];
    expression?: string;
    parameters?: any[];
}
export interface IExpressionModel {
    expression: string;
    parameters: any[];
}