import { inject, Injectable } from '@angular/core';
import { IResponseModel } from '../models/api.models';
import { firstValueFrom, Subject } from 'rxjs';
import { IIndexedDbRecordModel } from '../models/storage.models';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../environment/environment';

const actions = {
    getUdtSfTable: 'GetUdtSfTable',
}

@Injectable({ providedIn: 'root' })
export class IDBService {
    name: string = 'Forms';
    private readonly dbName: string = 'myDb1';
    static _dbContext: IDBDatabase = null;
    static _dbLock: boolean = false;
    private httpClient: HttpClient;
    entities: string[] = [];
    version: number = 0;
    constructor() {
        this.httpClient = inject(HttpClient);
        this.checkDb();
        console.log('indexDB constructor run.');
    }
    public async checkDb() {

        try {
            let _db = await this.openDb(1);
            if (!IDBService._dbContext) {
                IDBService._dbContext = _db;
            }
            //_db.close();
            //IDBService._dbContext.close();
            let entities = await this.loadEntities();

            let notexists = this.checkEntitiesExistance(entities);

            if (notexists && IDBService._dbContext.objectStoreNames.length > 0) {

                this.dropDatabase();

                this.checkDb();
            }
            if (IDBService._dbContext.version == 1) {

                if (entities?.length > 0) {
                    this.entities = entities.map(e => `${e.schemaName}.${e.tableName}`);
                    await this.provideCollections();
                }
                //IDBService._dbContext.close();
            }
        } catch (error) {
            console.error('open db error --> ', error);
        }
    }

    private async openDb(version: number, upgradeCallback?: Function) {
        return await (new Promise<IDBDatabase>((res, rej) => {
            window.indexedDB.databases().then(async dbInfo => {
                setTimeout(() => {
                let myDb = dbInfo.find(d => d.name == this.dbName);
                    
                if (myDb && version < myDb.version) {
                    version = myDb.version;
                    this.version = version;
                }
                let request = window.indexedDB.open(this.dbName, version);
                request.onsuccess = (e: any) => {
                    let db = e.target.result;
                    //this.version =IDBService._dbContext.version;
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
                }, 100);

            });
        }));
    }
    private async loadEntities() {
        let subject = new Subject<any>();
        let profile = JSON.parse(window.localStorage.getItem('profile'));
        const httpOptions = {
            headers: new HttpHeaders(),
            withCredentials: false
        };
        if (profile) {
            httpOptions.headers = httpOptions.headers.set('Authorization', `Bearer ${profile.accessToken}`);
        }

        this.httpClient.get<IResponseModel>(`${environment.path}/${this.name}/${actions.getUdtSfTable}`,
            httpOptions
        ).subscribe({
            next: resp => {
                if (resp.succeed) {

                    subject.next(resp.data);
                }
                else {
                    subject.error(resp);
                }
            },
            error: err => {
                subject.error(err);
            }
        });
        return firstValueFrom(subject);
    }
    private checkEntitiesExistance(entities: any[]) {
        let names: string[] = [];
        for (const name of IDBService._dbContext.objectStoreNames) {
            names.push(name);
        }
        let notExists = entities.some(i => !names.some(x => x.indexOf(i.schemaName + '.' + i.tableName) > -1));
        return notExists;
    }
    private async upgradeDb() {
        let version = IDBService._dbContext.version;
        return await (new Promise(async (resolve, reject) => {
            IDBService._dbContext.close();
            try {
                IDBService._dbLock = true;
                IDBService._dbContext = null;
                await this.openDb(version + 1, e => {
                    IDBService._dbContext = e.target.result;
                    IDBService._dbLock = false;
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
        //  
        // if (!IDBService._dbContext.objectStoreNames.contains('AppMenu')) {
        //     IDBService._dbContext.createObjectStore('AppMenu', { autoIncrement: true });
        // }
        // if (!IDBService._dbContext.objectStoreNames.contains('Permissions')) {
        //     IDBService._dbContext.createObjectStore('Permissions', { autoIncrement: true });
        // }
        // if (!IDBService._dbContext.objectStoreNames.contains('Profile')) {
        //     IDBService._dbContext.createObjectStore('Profile', { autoIncrement: true });
        // }
        // if (!IDBService._dbContext.objectStoreNames.contains('Filters')) {
        //     IDBService._dbContext.createObjectStore('Filters', { autoIncrement: true });
        // }

        //add forms entities

        for (const item of this.entities) {

            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_columns`)) {

                IDBService._dbContext.createObjectStore(`${item}_columns`, { autoIncrement: true });
            }
            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_deps`)) {
                IDBService._dbContext.createObjectStore(`${item}_deps`, { autoIncrement: true });
            }
            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_meta`)) {
                IDBService._dbContext.createObjectStore(`${item}_meta`, { autoIncrement: true });
            }
            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_query`)) {
                IDBService._dbContext.createObjectStore(`${item}_query`, { autoIncrement: true });
            }
            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_tempFiles`)) {
                IDBService._dbContext.createObjectStore(`${item}_tempFiles`, { autoIncrement: true });
            }
            if (!IDBService._dbContext.objectStoreNames.contains(`${item}_tempSave`)) {
                IDBService._dbContext.createObjectStore(`${item}_tempSave`, { autoIncrement: true });
            }


            //window.location.reload();
        }
    }
    private async readFromStore(key: string, request?: string) {

        return new Promise<IDBObjectStore>(async (res, rej) => {
            let timerHandler = window.setInterval(async () => {
                if (IDBService._dbLock) {
                    //  
                    return;
                }
                else {
                    window.clearInterval(timerHandler);
                }
                let store: IDBObjectStore = null;
                //  
                try {
                    if (key.substring(0, 3).toString() == 'ct.') { }
                    else {
                        store = IDBService._dbContext.transaction(key, 'readwrite').objectStore(key);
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
                    }
                } catch (error) {
                    console.log('readFromStore error : ' + key + '-->', error);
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
            store = IDBService._dbContext.transaction(key, 'readwrite').objectStore(key);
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
        store = IDBService._dbContext.transaction(key, 'readwrite').objectStore(key);

        await store.clear();
    }
    async remove(key: string, request?: string) {
        let store: IDBObjectStore = null;
        store = IDBService._dbContext.transaction(key, 'readwrite').objectStore(key);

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
        let store: IDBObjectStore = IDBService._dbContext.transaction(key, 'readwrite').objectStore(key);
        await store.delete(id);
    }
    dropDatabase(): Promise<any> {
        return new Promise((resolve, reject) => {
            IDBService._dbContext.close();
            let request = window.indexedDB.deleteDatabase(this.dbName);
            request.onsuccess = () => {
                console.log("Deleted database successfully");
                resolve('Deleted database successfully');
            };
            request.onerror = () => {
                console.log("Couldn't delete database");
                reject("Couldn't delete database");
            }
            request.onblocked = () => {
                console.log("Couldn't delete database due to the operation being blocked");
                reject("Couldn't delete database due to the operation being blocked");
            };
        });
    }
    public dropDatabaseWithName(dbName): Promise<any> {
        return new Promise((resolve, reject) => {
            IDBService._dbContext.close();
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
    async checkAndCreateStores(baseStoreName: string) {
        //     const storeNames = [
        //         baseStoreName,
        //         `${baseStoreName}_columns`,
        //         `${baseStoreName}_deps`,
        //         `${baseStoreName}_meta`,
        //         `${baseStoreName}_query`,
        //         `${baseStoreName}_tempFiles`,
        //         `${baseStoreName}_tempSave`
        //     ];

        //     let db = await this.openDb(1, (e: any) => {
        //         let db = e.target.result;
        //         storeNames.forEach(name => {
        //             if (!db.objectStoreNames.contains(name)) {
        //                 db.createObjectStore(name, { keyPath: "id", autoIncrement: true });
        //             }
        //         });
        //     });

        //     let missingStores = storeNames.filter(name => !db.objectStoreNames.contains(name));

        //     if (missingStores.length === 0) {
        //         console.log(`All stores exist: ${storeNames.join(', ')}`);
        //     } else {
        //         console.log(`Missing stores detected: ${missingStores.join(', ')}. Creating missing stores...`);
        //         db.close();
        //         db = await this.openDb(db.version + 1, (e: any) => {
        //             let db = e.target.result;
        //             missingStores.forEach(name => {
        //                 if (!db.objectStoreNames.contains(name)) {
        //                     db.createObjectStore(name, { keyPath: "id", autoIncrement: true });
        //                 }
        //             });
        //         });
        //         console.log(`Missing stores created: ${missingStores.join(', ')}`);
        //     }
        // }    
    }
}