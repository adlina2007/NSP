
export interface IReportsModel {
    id: number;
    templateName?: string;
    templateCode?: string;
    templateBody?: string;
    description?: string;
    resourceIds?: string;

    hasFilter?: boolean;
}

export interface IReportDataModel {
    alias: string;
    entityName: string;
    jsonText: string;
}