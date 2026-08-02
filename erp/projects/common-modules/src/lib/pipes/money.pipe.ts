
import { Pipe, PipeTransform } from '@angular/core';
import { NumbersService } from '../services/numbers.service';

@Pipe({
    name: 'money',standalone:false
})

export class MoneyPipe implements PipeTransform {    
    constructor(private _numbers: NumbersService) { }

    transform(value: string, ...args: any[]): any {
        if (!value) {
            return '';
        }
        return this._numbers.moneyFormat(value);
    }
}