import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
    selector: 'menu-triggerNew',
    templateUrl: 'menu-triggerNew.component.html',
    styleUrl: 'menu-triggerNew.component.scss',
    standalone: false
})

export class MenuTriggerNewComponent implements OnInit {
    @Output() onTrigger = new EventEmitter<any>();
    constructor() { }

    ngOnInit() { }

    toggleMenu() {  
        this.onTrigger.emit();
    }
}