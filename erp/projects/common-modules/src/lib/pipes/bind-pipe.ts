
import { Pipe, PipeTransform } from '@angular/core';

@Pipe(
    { name: 'bind' 
        ,standalone:false})
export class BindPipe implements PipeTransform {
    transform(value: string, ...args: any[]): string {
        if (args.length == 0) {
            return value;
        }
        else {
            let dataItem: any = args[0];
            //console.log('data item --> ', dataItem);
            let parameters = value.matchAll(/@([a-zA-Z\d\_]+)/g);
            for (const param of parameters) {
                //console.log('param --> ', param);
                value = value.replaceAll(`@${param[1]}`, dataItem[param[1]] || '?');
            }

            return value;
        }
    }
}