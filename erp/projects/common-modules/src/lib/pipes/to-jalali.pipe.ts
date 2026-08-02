
import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'jalali-moment';

@Pipe({ name: 'toJalali' ,standalone:false})
export class toJalaliPipe implements PipeTransform {
    moment = moment;

    transform(value: string, ...args: any[]): any {
        if (value && value != null && value !== '' 
            && (/\d{2,4}\/\d{1,2}\/\d{1,2}/.test(value) || /\d{2,4}\-\d{1,2}\-\d{1,2}/.test(value))) {
            value = value.replaceAll('-', '/');

            try {
                //  
                const mDate = this.moment.from(value, 'en', 'YYYY/MM/DDTHH:mm');
                // return mDate.toDate();
                if (args.length > 0 && args[0] == 'hasTime') {
                    return `${mDate.jYear()}/${(mDate.jMonth() + 1).toString().padStart(2, '0')}/${mDate.jDate().toString().padStart(2, '0')}-${mDate.hour().toString().padStart(2, '0')}:${mDate.minutes().toString().padStart(2, '0')}`;
                }
                else {
                    return `${mDate.jYear()}/${(mDate.jMonth() + 1).toString().padStart(2, '0')}/${mDate.jDate().toString().padStart(2, '0')}`;
                }
            } catch (error) {
                console.warn(`can't convert to jalalai!!!`, error);
                return value;
            }
          }
          return value;
    }
}