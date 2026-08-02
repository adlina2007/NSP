
import { Pipe, PipeTransform } from '@angular/core';
import { NumbersService } from '../services/numbers.service';

@Pipe({
    name: 'num2let',standalone:false
})

export class Num2LetterPipe implements PipeTransform {
    constructor(private _numbers: NumbersService) { }
    
    transform(value: any, ...args: any[]): any {
        return this._numbers.num2persian(value);
    }
}