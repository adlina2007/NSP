import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'logoNew',
    templateUrl: 'logoNew.component.html',
    standalone: false
})

export class LogoNewComponent implements OnInit {
    imgSrc: string = '/assets/icons/logo.png'
    constructor() { }

    ngOnInit() { }
}