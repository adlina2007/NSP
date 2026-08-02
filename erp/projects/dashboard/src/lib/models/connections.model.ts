
export interface IConnectionType {
    key: string;
    title: string;
    icon: string;
}

export interface ISqlConnectionModel {
    id?: number;
    name?: string;
    databaseName?: string;
    dataSource?: string;
    userName?: string;
    password?: string;
    connected?: boolean;
}