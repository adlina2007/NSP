
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'toFixed',standalone:false
})

export class ToFixedPipe implements PipeTransform {
    transform(value: any, ...args: any[]): any {
        if (!value) {
            return 0;
        }
        if (isNaN(Number(value))) {
            return value;
        }
        else {
            let roundNumber = args.length > 0 ? args[0]: 2;
            return Number(value).toFixed(roundNumber);
        }
    }
}