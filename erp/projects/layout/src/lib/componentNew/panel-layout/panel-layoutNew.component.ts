import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { SettingsService, NotificationHubService } from 'common-services';
import { AppMainNewComponent } from '../app-main/app-mainNew.component';

@Component({
  selector: 'panel-layout',
  templateUrl: 'panel-layout.component.html',
  styleUrl: 'panel-layout.component.scss',
  standalone: false,
})
export class PanelLayoutNewComponent implements OnInit {
  @ViewChild('AppMain') AppMain: AppMainNewComponent;
  toolsClosed: boolean = true;
  @Input() tabTitleInput: string = '';
  @Input() tabTitleMenuInput: string = '';
  messages: { user: string; message: string }[] = [];
  currentTitle = 'Initial';
  menuTrigger: number = 0;
  menuCollapsed: boolean = true;

  isDesktop: boolean = true;
  constructor(
    private _settings: SettingsService,
    private signalrService: NotificationHubService,
  ) {}
  ngOnInit() {
    this.signalrService.messageReceived$.subscribe((msg) => {
      this.messages.push(msg);
    });
    this.applaySetting();
    this.updateView();
  }
  onTabTitleMenuReceived(title: string): void {
    let splitFilter = title.split('@');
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
    this.AppMain.goTo(
      title.split('/')[0] + '/' + title.split('/')[1],
      title.split('/')[2],
      filter,
    );
  }
  onTabTitleReceived(title: string): void {
    //console.log('title input => ', title);
    let splited = title.split('/').filter((s) => s.length > 0);
    this.AppMain.goTo(splited[0] + '/' + splited[1], splited[2]);
    this.onToolsClosed(true);
  }
  onToolsClosed(isClosed: boolean) {
    this.toolsClosed = isClosed;
  }
  ontabTitleTopMenulayoutReceived(title: string): void {
    console.log('titleTopMenu input in layout => ', title);
    this.AppMain.goTo(
      title.split('/')[0] + '/' + title.split('/')[1],
      title.split('/')[2],
    );
  }
  async applaySetting() {
    let settings = await this._settings.getSettings();
    document.head.querySelector('title').innerText = settings.appTitle;
    //direction
    if (settings.defaultLang == 'fa' || settings.defaultLang == 'ar') {
      document.body.attributes['dir'].nodeValue = 'rtl';
    } else {
      document.body.attributes['dir'].nodeValue = 'ltr';
    }
  }
  @HostListener('window:resize', [])
  onResize() {
    this.updateView();
  }
  private updateView() {
    this.isDesktop = window.innerWidth >= 768;
  }
  openMenu() {
    this.menuTrigger++;
  }
  onMenuTrigger(isCollapsed: boolean) {
    window.setTimeout(() => {
      this.menuCollapsed = isCollapsed;
    }, 313);
  }
}