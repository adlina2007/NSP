
import { Injectable } from '@angular/core';

@Injectable()
export class AsyncService {
    constructor() { }
    waitUntil = (condition) => {
        return new Promise((resolve, reject) => {
            const interval = setTimeout(() => {
               
                if (condition()) {
                    clearInterval(interval);
                    
                    resolve(true);
                }
            }, 1000); 
        });
    }
    wait(time) {
        return new Promise((resolve, reject) => window.setTimeout(resolve, time));
    }
}