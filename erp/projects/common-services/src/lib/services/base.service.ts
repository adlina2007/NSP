
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { ApiMethods, IRequestModel, IResponseModel } from '../models/api.models';
import { StorageService } from './storage.service';
import { catchError, firstValueFrom, Observable, of, Subject } from 'rxjs';
import { environment } from '../environment/environment';
import { IDBCoreTablesService } from './idbCoreTables-service';
//import { IDBService } from './idb-service';

@Injectable({ providedIn: 'root' })
export class BaseService {
    baseUrl: string = environment.path;
    name: string;
    private httpClient: HttpClient;
    private _storage: StorageService;
    private _idbCoreTable: IDBCoreTablesService;
    //private _idb: IDBService;
    constructor() {
        this.httpClient = inject(HttpClient);
        this._storage = inject(StorageService);        
           this._idbCoreTable = inject(IDBCoreTablesService);
           // this._idb = inject(IDBService);

    }

    request<T = IResponseModel>(model: IRequestModel) {
        let subject = new Subject<T>();
        if (!model.url) {
            model.url = this.baseUrl;
        }

        let path: string = '';
        if (!this.name) {
            path = [
                model.url,
                model.action
            ].join('/') + (model.query || '');
        }
        else {
            path = [
                model.url,
                this.name,
                model.action
            ].join('/') + (model.query || '');
        }

        const httpOptions = {
            headers: new HttpHeaders(),
            withCredentials: false
        };

        if (model.respType) {
            httpOptions['responseType'] = model.respType;
        }

        if (!model.contentType) {
            httpOptions.headers = httpOptions.headers.set('Content-Type', 'application/json');
        }
        else if (model.contentType == 'multipart/form-data') {
            //leave it to browser
        }
        else {
            httpOptions.headers = httpOptions.headers.set('Content-Type', model.contentType);
        }
        //  
        let profile = JSON.parse(this._storage.read('profile'));
        if (profile) {
            httpOptions.headers = httpOptions.headers.set('Authorization', `Bearer ${profile.accessToken}`);
        }

        let fiscalYear = this._storage.read('fiscalYear');
        if (fiscalYear) {
            httpOptions.headers = httpOptions.headers.set('fiscalYear', `${fiscalYear}`);
        }
        let company = this._storage.read('company');
        if (fiscalYear) {
            httpOptions.headers = httpOptions.headers.set('companyId', `${company}`);
        }

        let _: Observable<T>;
        switch (model.method) {
            case ApiMethods.get:
                _ = this.httpClient.get<T>(path, httpOptions).pipe(catchError(err => this.handleError<T>(err)));
                break;
            case ApiMethods.post:
                _ = this.httpClient.post<T>(path, model.body, httpOptions).pipe(catchError(err => this.handleError<T>(err)));
                break;
            case ApiMethods.put:
                _ = this.httpClient.put<T>(path, model.body, httpOptions).pipe(catchError(err => this.handleError<T>(err)));
                break;
            case ApiMethods.delete:
                _ = this.httpClient.delete<T>(path, httpOptions).pipe(catchError(err => this.handleError<T>(err)));
                break;
            default:
                throw new Error("method is not valid");
        }

        _.subscribe({
            next: resp => subject.next(resp),
            error: err => subject.error(err)
        });
        return firstValueFrom(subject);
    }

    encodeQueryData(data: {}): string {
        const ret = [];
        for (let d in data)
            ret.push(encodeURIComponent(d) + '=' + encodeURIComponent(data[d]));
        return (data ? '?' : null) + ret.join('&');
    }

    handleError<T>(error: HttpErrorResponse) {
        console.error('base service unexpected error --> ', error);
        if (error.status == 401 || error.status == 403) {
            // this._idbCoreTable = inject(IDBCoreTablesService);
            // this._idb = inject(IDBService);

            this._storage.remove('profile');
            //remove index DB too
            this._idbCoreTable.remove('Permissions');
            this._idbCoreTable.remove('Profile');
            //this._idb.dropDatabaseWithName('myDb1');
            this._idbCoreTable.dropDatabaseWithName('myDb2');
            console.log('expire tocken success');
            //****** */
            window.location.replace('/');
        }
        return of({ succeed: false, message: 'unexpected error' } as T);
    }
}