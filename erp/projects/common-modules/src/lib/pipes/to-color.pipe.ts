
//toColor

import { Pipe, PipeTransform } from "@angular/core";

@Pipe({name: 'toColor',standalone:false})
export class ToColor implements PipeTransform{
    transform(value: any, ...args: any[]) {
        if (/\d+/.test(value)) {
            if (value < 25) {
                return '#1890ff';
            }
            else if (value < 50) {
                return '#52c41a';
            }
            else if (value < 75) {
                return '#ffc107';
            }
            else {
                return '#ff4d4f';
            }
        }
        else {
            return '#fff';
        }
    }
}