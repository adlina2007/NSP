import { Pipe, PipeTransform } from "@angular/core";

@Pipe({name: 'fileSize',standalone:false})
export class FileSizePipe implements PipeTransform {
    transform(value: any, ...args: any[]) {
        //  
        let roundNumber = args.length > 0 ? args[0]: 2;
        if (/\d+/.test(value)) {
            if (value < 1024) {
                return `${value.toFixed(roundNumber)}Byte`;
            }
            else if (value < 1024*1024) {
                return `${(value/1024).toFixed(roundNumber)}Kb`;
            }            
            else if (value < 1024*1024*1024) {
                return `${(value/(1024*1024)).toFixed(roundNumber)}Mb`;
            }         
            else if (value < 1024*1024*1024*1024) {
                return `${(value/(1024*1024*1024)).toFixed(roundNumber)}Gb`;
            } 
            else if (value < 1024*1024*1024*1024*1024) {
                return `${(value/(1024*1024*1024*1024)).toFixed(roundNumber)}Tb`;
            }
            else {
                return `${(value/(1024*1024*1024*1024*1024)).toFixed(roundNumber)}Zb`;
            }
        }
        else {
            return value;
        }
    }

}