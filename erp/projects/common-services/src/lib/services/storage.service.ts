
import { Injectable, inject } from '@angular/core';
import { IIndexedDbRecordModel, storageTypes } from '../models/storage.models';
//import { IDBService } from './idb-service';

@Injectable({providedIn: 'root'})
export class StorageService {
   // private _indexedDb: IDBService;
    constructor(public storageType: storageTypes = storageTypes.localStorage) { 
        // if (storageType == storageTypes.indexedDb) {
        //     this._indexedDb = new IDBService();
        // }
    }    
    save(data: any, key: string) { 
        switch (this.storageType) {
            case storageTypes.localStorage:
                this.saveLocalStorage(data, key);
                break;
            case storageTypes.sessionStorage:
                throw new Error('Not Implemented!');
            // case storageTypes.indexedDb:
            //     this.saveIndexedDbStorage(data, key);
            //     break;
            default:
                this.saveLocalStorage(data, key);
                break;
        }
    }

    read(key: string) {
        switch (this.storageType) {
            case storageTypes.localStorage:
                return this.readLocalStorage(key);
            case storageTypes.sessionStorage:
                throw new Error('Not Implemented!');
            case storageTypes.indexedDb:
                throw new Error('Not Implemented!');
            default:
                return this.readLocalStorage(key);
        }
    }
    async readAsync(key: string) {  
        // if (this.storageType == storageTypes.indexedDb) {
        //     return await this.readFromIndexedDb(key);
        // }
        // else {
        //     return null;
        // }
    }
    remove(key: string) {
        switch (this.storageType) {
            case storageTypes.localStorage:
                this.removeLocalStorage(key);
                break;
            case storageTypes.sessionStorage:
                throw new Error('Not Implemented!');
            // case storageTypes.indexedDb:
            //     this.truncateIndexedDbStorage(key);
            //     break;
            default:
                this.removeLocalStorage(key);
                break;
        }
    }
//////////////////////////////////////////local storage methods//////////////////////////////////////////
    private saveLocalStorage(data: any, key: string) {
        window.localStorage.setItem(key, data);
    }
    private readLocalStorage(key: string) {
        return window.localStorage.getItem(key);
    }
    private removeLocalStorage(key: string) {
        window.localStorage.removeItem(key);
    }
//////////////////////////////////////////////////////////////////////////////////////////////////////////

//////////////////////////////////////indexed db methods/////////////////////////////////////////////////
    // private saveIndexedDbStorage(data: IIndexedDbRecordModel, key: string) {
    //     this._indexedDb.addData(key, data);
    // }

    // private readFromIndexedDb(key: string) { 
    //     return this._indexedDb.readData(key);
    // }

    // private truncateIndexedDbStorage(key: string) {
    //     this._indexedDb.truncate(key);
    // }
//////////////////////////////////////////////////////////////////////////////////////////////////////////
}