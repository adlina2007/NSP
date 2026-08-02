

import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({ selector: '[input-format]',standalone:false })
export class InputFormatDirective {
    @Input() inputFormat: string = '';
    @Input() inputPattern: string = '';

    constructor(private el: ElementRef) { }

    private numberFormat(e: any) {
        //  
        if (isNaN(e.target.value)) {
            e.target.value = e.target.value.substring(0, e.target.value.length - 1);
            this.numberFormat(e);
        }
    }
    private moneyFormat(e: any) {
        if (e.target.value[e.target.value.length - 1] == '.') {
            return;
        }
        e.target.value = e.target.value.replaceAll(',', '');
        //this.numberFormat(e);
        e.target.value = Number(e.target.value).toLocaleString('en-US');   
        if(e.target.value=="NaN"){
            e.target.value="";
        }   
    }
    @HostListener('input', ['$event'])
    onInput(e) {
        if (this.inputFormat.length > 0) {
            // console.log('input format directive: ', this.el.nativeElement, this.inputFormat);
            switch (this.inputFormat) {
                case 'Number':
                    this.numberFormat(e);
                    break;
                case 'Money': 
                    this.moneyFormat(e);
                    break;
                default:
                    break;
            }
        }
    }
}