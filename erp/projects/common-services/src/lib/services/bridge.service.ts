
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject } from 'rxjs';

export interface ICallbackModel {
    key: string;
    callback: Function;
}

@Injectable({providedIn: 'root',})
export class BridgeService {
    
    callbacks: ICallbackModel[] = [];

    eventCall: ReplaySubject<any> = new ReplaySubject();
    subject: Observable<any>;
    
    constructor() {
        this.subject = this.eventCall.asObservable();
     }
    
    invoke(key: string) {
        return this.callbacks.find(c => c.key == key)?.callback();
    }
}