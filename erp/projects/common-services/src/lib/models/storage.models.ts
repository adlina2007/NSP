
export enum storageTypes {
    localStorage,
    sessionStorage,
    indexedDb
}

export enum indexedDbDataStatus {
    add,
    update,
    delete,
    stable,
    upload
}

export interface IIndexedDbRecordModel {
    jsonData: string,
    status: indexedDbDataStatus,
    request?: string,
    tempKey?: any,
    fileData?: any
}