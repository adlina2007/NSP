
import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'jalali-moment';

@Pipe({
    name: 'toGregorian',standalone:false
})

export class ToGregorianPipe implements PipeTransform {
    moment = moment;

    transform(value: string, ...args: any[]): any {
        if (value && value != null && value !== '' 
            && (/\d{2,4}\/\d{1,2}\/\d{1,2}/.test(value) || /\d{2,4}\-\d{1,2}\-\d{1,2}/.test(value))) {
            value = value.replaceAll('-', '/');

            try {
                //  
                const mDate = this.moment.from(value, 'fa', 'YYYY/MM/DDTHH:mm');
                // return mDate.toDate();
                if (args.length > 0 && args[0] == 'hasTime') {
                    return `${mDate.year()}/${(mDate.month() + 1).toString().padStart(2, '0')}/${mDate.date().toString().padStart(2, '0')} ${mDate.hour().toString().padStart(2, '0')}:${mDate.minutes().toString().padStart(2, '0')}`;
                }
                else {
                    return `${mDate.year()}/${(mDate.month() + 1).toString().padStart(2, '0')}/${mDate.date().toString().padStart(2, '0')}`;
                }
            } catch (error) {
                console.warn(`can't convert to gregorian!!!`, error);
                return value;
            }
          }
          return value;
    }
}