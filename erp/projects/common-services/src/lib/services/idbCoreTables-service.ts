import { Injectable } from '@angular/core';
import { IIndexedDbRecordModel } from '../models/storage.models';
// import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class IDBCoreTablesService {
    name: string = 'Forms';
    private readonly dbName: string = 'myDb2';
    static _dbContext: IDBDatabase = null;
    static _dbLock: boolean = false;
    // private httpClient: HttpClient;
    entities: string[] = [];
    constructor() {
        // this.httpClient = inject(HttpClient);
        this.checkDb();
        console.log('indexDB core tables constructor run.');
    }
    private async checkDb() {
        try {
            
            let _db = await this.openDb(1);
            if (!IDBCoreTablesService._dbContext) {
                IDBCoreTablesService._dbContext = _db;
            }
            // let entities = await this.loadEntities();
            // let notexists = true;// this.checkEntitiesExistance(entities);             
            // if (notexists &&  IDBCoreTablesService._dbContext.objectStoreNames.length > 0) {                 
            //     this.dropDatabase();
            //     this.checkDb();
            // }
            if (IDBCoreTablesService._dbContext.version == 1) {
                //if (entities?.length > 0) {
                //  this.entities = entities.map(e => `${e.schemaName}.${e.tableName}`);
                await this.provideCollections();
                // }
            }
        } catch (error) {

            console.error('open db error --> ', error);
        }
    }
    private async openDb(version: number, upgradeCallback?: Function) {
        return new Promise<IDBDatabase>((res, rej) => {
            window.indexedDB.databases().then(async dbInfo => {
                
                let myDb = dbInfo.find(d => d.name == this.dbName);                
                if (myDb && version < myDb.version) {
                    version = myDb.version;
                    //let deleteRequest = await this.dropDatabase();
                }
                let request = window.indexedDB.open(this.dbName, version);
                request.onsuccess = (e: any) => {
                    let db = e.target.result;
                    res(db);
                };
                request.onerror = (e: any) => {
                    rej(e);
                }
                request.onupgradeneeded = (e: any) => {
                    if (upgradeCallback) {
                        upgradeCallback(e);
                    }
                };
            }).catch(err => {
                this.dropDatabaseWithName('myDb1');
                this.dropDatabaseWithName('myDb2');
                window.location.reload();
                console.error('databases error --> ', err);
            });
        });
    }
    private async upgradeDb() {
        let version = IDBCoreTablesService._dbContext.version;
        return await (new Promise(async (resolve, reject) => {
            
            IDBCoreTablesService._dbContext.close();
            try {
                IDBCoreTablesService._dbLock = true;
                IDBCoreTablesService._dbContext = null;
                await this.openDb(version + 1, e => {
                    IDBCoreTablesService._dbContext = e.target.result;
                    IDBCoreTablesService._dbLock = false;
                    resolve(true);
                });

            } catch (error) {
                reject(error);
            }
        }));
    }
    private async provideCollections() {
        await this.upgradeDb();
        //add constant entities
        if (!IDBCoreTablesService._dbContext.objectStoreNames.contains('AppMenu')) {
            IDBCoreTablesService._dbContext.createObjectStore('AppMenu', { autoIncrement: true });
        }
        if (!IDBCoreTablesService._dbContext.objectStoreNames.contains('Permissions')) {
            IDBCoreTablesService._dbContext.createObjectStore('Permissions', { autoIncrement: true });
        }
        if (!IDBCoreTablesService._dbContext.objectStoreNames.contains('Profile')) {
            IDBCoreTablesService._dbContext.createObjectStore('Profile', { autoIncrement: true });
        }
        if (!IDBCoreTablesService._dbContext.objectStoreNames.contains('Filters')) {
            IDBCoreTablesService._dbContext.createObjectStore('Filters', { autoIncrement: true });
        }

        //add forms entities

        // for (const item of this.entities) {

        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_columns`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_columns`, { autoIncrement: true });
        //     }
        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_deps`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_deps`, { autoIncrement: true });
        //     }
        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_meta`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_meta`, { autoIncrement: true });
        //     }
        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_query`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_query`, { autoIncrement: true });
        //     }
        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_tempFiles`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_tempFiles`, { autoIncrement: true });
        //     }
        //     if (! IDBCoreTablesService._dbContext.objectStoreNames.contains(`${item}_tempSave`)) {
        //          IDBCoreTablesService._dbContext.createObjectStore(`${item}_tempSave`, { autoIncrement: true });
        //     }

        //     //
        //     window.location.reload();
        // }
    }
    private async readFromStore(key: string, request?: string) {
        return new Promise<IDBObjectStore>(async (res, rej) => {
            let timerHandler = window.setInterval(async () => {
                if (IDBCoreTablesService._dbLock) {
                    //  
                    return;
                }
                else if (!IDBCoreTablesService._dbContext) {
                    return;
                }
                else {
                    window.clearInterval(timerHandler);
                }
                let store: IDBObjectStore = null;
                //  
                try {
                    
                    store = IDBCoreTablesService._dbContext.transaction(key, 'readwrite').objectStore(key);
                    let readRequest = store.getAll();
                    //  
                    readRequest.onsuccess = (e: any) => {
                        if (!request) {
                            res(e.target.result.filter((d: { request: any; }) => !d.request));
                        }
                        else {
                            res(e.target.result.filter((d: { request: string; }) => d.request == request));
                        }
                    };
                } catch (error) {
                    this.dropDatabaseWithName('myDb1');
                    this.dropDatabaseWithName('myDb2');
                    window.location.reload();
                    console.log('readFromStore error --> ', error);
                }
            }, 313);
        });
    }
    ///////////////////////////////////////////////////////////////////////////////////////////////////
    async readData(key: string, request?: string) {
        let result = await this.readFromStore(key, request);
        let json = JSON.stringify(result);
        return json;
    }
    async readObjectData(key: string, request?: string) {
        let result = await this.readFromStore(key, request);
        return result;
    }
    async addData(key: string, data: IIndexedDbRecordModel) {
         
        return new Promise<number>(async (resolve, reject) => {
            let store: IDBObjectStore = null;
            
            store = IDBCoreTablesService._dbContext.transaction(key, 'readwrite').objectStore(key);
            store.add(data).onsuccess = (e: any) => {
                let savedDataRequest = store.get(e.target.result);
                savedDataRequest.onsuccess = (se: any) => {
                    savedDataRequest.result.tempKey = e.target.result;
                    store.put(savedDataRequest.result, e.target.result);
                };
                resolve(e.target.result);
            };
        });
    }
    async truncate(key: string) {
        let store: IDBObjectStore = null;
        
        store = IDBCoreTablesService._dbContext.transaction(key, 'readwrite').objectStore(key);

        await store.clear();
    }
    async remove(key: string, request?: string) {
        let store: IDBObjectStore = null;
        
        store = IDBCoreTablesService._dbContext.transaction(key, 'readwrite').objectStore(key);

        let keyRequest = store.openKeyCursor();
        keyRequest.onsuccess = (e: any) => {
            let cursor = keyRequest.result;
            if (!cursor) {
                return;
            }
            let recordRequest = store.get(cursor.primaryKey);
            recordRequest.onsuccess = () => {
                let record = recordRequest.result;
                //  
                if (!request && !record.request) {
                    store.delete(cursor.primaryKey);
                }
                else if (record.request == request) {
                    store.delete(cursor.primaryKey);
                }
            };
            cursor.continue();
        };
    }
    async removeById(key: string, id: number) {
        
        let store: IDBObjectStore = IDBCoreTablesService._dbContext.transaction(key, 'readwrite').objectStore(key);
        await store.delete(id);
    }
    dropDatabase(): Promise<any> {
        return new Promise((resolve, reject) => {
            
            if (!!IDBCoreTablesService._dbContext) {
                IDBCoreTablesService._dbContext.close();
            }

            let request = window.indexedDB.deleteDatabase(this.dbName);
            request.onsuccess = () => {

                console.log("Deleted database successfully");
                resolve('Deleted database successfully');
            };
            request.onerror = () => {

                console.log("Couldn't delete database");
                reject("Couldn't delete database");
                
                if (!!IDBCoreTablesService._dbContext) {
                    IDBCoreTablesService._dbContext.close();
                }
                let request2 = window.indexedDB.deleteDatabase(this.dbName);
                request2.onsuccess = () => {

                    console.log("Deleted database successfully");
                    resolve('Deleted database successfully');
                };
                request2.onerror = () => {

                    console.log("Couldn't delete database");
                    reject("Couldn't delete database");
                };
                request2.onblocked = () => {

                    console.log("Couldn't delete database due to the operation being blocked");
                    reject("Couldn't delete database due to the operation being blocked");
                };
            }
            request.onblocked = () => {

                console.log("Couldn't delete database due to the operation being blocked");
                reject("Couldn't delete database due to the operation being blocked");


                let request2 = window.indexedDB.deleteDatabase(this.dbName);
                request2.onsuccess = () => {

                    console.log("Deleted database successfully");
                    resolve('Deleted database successfully');
                };
                request2.onerror = () => {

                    console.log("Couldn't delete database");
                    reject("Couldn't delete database");
                };
                request2.onblocked = () => {

                    console.log("Couldn't delete database due to the operation being blocked");
                    reject("Couldn't delete database due to the operation being blocked");
                };
            };
        });
    }
    async checkAndCreateStores(baseStoreName: string) {

    }
    public dropDatabaseWithName(dbName): Promise<any> {
        return new Promise((resolve, reject) => {
            
            if (!!IDBCoreTablesService._dbContext) {
                IDBCoreTablesService._dbContext.close();
            }
            let request = window.indexedDB.deleteDatabase(dbName);
            request.onsuccess = () => {
                console.log("Deleted database successfully db:" + dbName);
                resolve('Deleted database successfully db:' + dbName);
            };
            request.onerror = () => {
                console.log("Couldn't delete database db:" + dbName);
                reject("Couldn't delete database db:" + dbName);
            }
            request.onblocked = () => {
                console.log("Couldn't delete database due to the operation being blocked db:" + dbName);
                reject("Couldn't delete database due to the operation being blocked db:" + dbName);
            };
        });
    }
}