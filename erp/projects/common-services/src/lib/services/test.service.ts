
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, Subject } from 'rxjs';

@Injectable()
export class TestService {
    constructor(private httpClient: HttpClient) { }
    
    serverHeartbit(path: string) {
        let subject = new Subject<boolean>();
        let _ = this.httpClient.get<boolean>(`${path}/test/heartbit`,{ headers: new HttpHeaders({ timeout: `${30000}` }) });

        _.subscribe({
            next: resp=> subject.next(resp),
            error: err => subject.error(err)
        });
        return firstValueFrom(subject);
    }
}