export interface ICodeList {
    CFG_CodesList_Id: number;
    Title: string
}

export interface ICodeStructure {
    cfG_CodeStructure_Id: number;
    cfG_CodesList_Id: number;
    code: string;
    createdAt: Date;
    title: string;
    isActive: boolean;
    isSys: boolean;
    levelsNumber: number;
    lookup_Id: number;
    structure: string;
}