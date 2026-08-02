
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { iconKeys } from '../../models/icon-keys.model';

@Component({
    standalone: true,
    imports: [CommonModule],
    selector: 'icon-set',
    templateUrl: 'icon-set.component.html'
})

export class IconSetComponent implements OnInit {
    iconKeys = iconKeys;
    @Input() iconKey: string = iconKeys.none;

    //@Input() iconKey: string = '';
    @Input() iconAlt: string = '';
    @Input() iconClass: string = '';
    @Input() iconClassStroke: string = '';
    @Input() height: string = "";
    @Input() width: string = "";
    @Input() transform: string = "";
    theme: string = 'Dark';
    constructor() { }

    ngOnInit() { 
        this.readTheme();
    }
    readTheme(){
        if (!window.localStorage.getItem('theme')){
             window.localStorage.setItem('theme','dark');
              //set variable             
              this.theme = 'Dark';
        }
        else if (window.localStorage.getItem('theme') == 'light') 
          {
              //set variable             
              this.theme = 'Light';
          }
          else 
            {
               //set variable             
              this.theme = 'Dark';
            }
        return window.localStorage.getItem('theme');
      }
}