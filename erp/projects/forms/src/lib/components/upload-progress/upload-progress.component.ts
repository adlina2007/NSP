
import { Component, Input, OnInit } from '@angular/core';
import { globalization, LanguageService } from 'common-services';

@Component({
    selector: 'upload-progress-form',
    templateUrl: 'upload-progress.component.html',
    standalone:false
})

export class UploadProgressComponent implements OnInit {
    @Input() fileName: string = '';
    @Input() percent: number = 0;
    g = globalization;
    constructor(public _language: LanguageService) { }

    ngOnInit() { }
}