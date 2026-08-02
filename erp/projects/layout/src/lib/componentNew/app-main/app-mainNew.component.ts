import { Component, ComponentRef, EventEmitter, Input, OnInit, Output, ViewChild, ViewContainerRef } from '@angular/core';
import { TabContainerNewComponent } from '../tab-container/tab-containerNew.component';

@Component({
  selector: 'app-mainNew',
  templateUrl: 'app-mainNew.component.html',
  standalone: false,
})
export class AppMainNewComponent implements OnInit {
  //@Input() tabTitleInput: string = '';
  @ViewChild('tabContainerNew') tabContainer: TabContainerNewComponent;
  @Output() tabTitleW = new EventEmitter<string>();
  constructor() {}
  ngOnInit() {}
  onTabTitleWReceived(title: string): void {
     
    let splited = title.split('/').filter((s) => s.length > 0);
    let splitFilter = title.split('@');
    let workFlow=title.split('θ');
    let filter = [];
    if (splitFilter.length > 1) {
      for (let index = 1; index < splitFilter.length; index++) {
        let comaSplit = splitFilter[index].split(',');
        filter.push({
          key: `${comaSplit[0]}`,
          value: `${comaSplit[1]}`,
        });
      }
    }
     
    this.goTo(splited[0] + '/' + splited[1], splited[2], filter,splited[3]?splited[3]:null,workFlow[1]?workFlow[1]:null);
  }
  goTo(route: string, title: string, filter?: any,formNameDb?:string,routeData?:string) {
    this.tabContainer.addNewTab({
      title: title,
      type: route.split('/')[0],
      key: route.split('/')[1],
      filter: filter,
      formNameDb:formNameDb,
      routeData:routeData
    });
  }
}