export interface ITableRole {
    cfG_TablesRole_Id: number;
    code?: string;
    title: string;
    isActive: boolean;
    createdAt: Date;
}

export interface ITblTableRole {
    cfG_TblTablesRole_Id: number;
    cfG_TblTables_Id: number;
    cfG_TablesRole_Id: number;
    createdAt: Date;
}