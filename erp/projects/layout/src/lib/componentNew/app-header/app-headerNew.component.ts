import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LanguageService } from 'common-services';
import { TabContainerNewComponent } from '../tab-container/tab-containerNew.component';
import { AppToolsNewComponent } from '../app-tools/app-toolsNew.component';

@Component({
  selector: 'app-headerNew',
  templateUrl: 'app-headerNew.component.html',
  styleUrl: 'app-headerNew.component.scss',
  standalone: false,
})
export class AppHeaderNewComponent implements OnInit {
  countInbox: number = 0;
  n: string;

    @ViewChild('tab-containerNew') tabContainer: TabContainerNewComponent;
    @ViewChild('app-toolsNew') tools: AppToolsNewComponent;
    @Output() tabTitleW = new EventEmitter<string>();
    @Output() onOpenMenu = new EventEmitter<any>();
    @Input() tabTitleTopMenuInput: string = '';
    @Output() tabTitleTopMenulayout = new EventEmitter<any>();
    headerCollapsed: boolean = false;
    isDesktop: boolean = false;
    toolsClosed: boolean = true;
    constructor(private _Language: LanguageService) { }
    ngOnInit() { this.updateView(); }
    onTabTitleWReceived(title: string): void {
        let splited = title.split('/').filter(s => s.length > 0);
        this.goTo(splited[0] + '/' + splited[1], splited[2]);
    }
    goTo(route: string, title: string) {
        this.tabTitleTopMenulayout.emit(route + '/' + title);
    }
    onTabTitleMenuReceived(title: string): void {
        this.goTo(title.split('/')[0] + '/' + title.split('/')[1], title.split('/')[2]);
    }
    @HostListener('window:resize', [])
    onResize() {
        this.updateView();
    }
    cartable() {
        this.tabTitleTopMenulayout.emit('forms/inbox/اسناد دریافتی');
    }
    onTabTitleTopMenuReceived(title: string): void {
        console.log('titleMenu input in header => ', title);
        this.tabTitleTopMenulayout.emit(title);
    }
    onTabTitleReceived(title: string): void {
        let splited = title.split('/').filter(s => s.length > 0);
        this.goTo(splited[0] + '/' + splited[1], splited[2]);
        this.onToolsClosed(true);
    }
    onToolsClosed(isClosed: boolean) {
        this.toolsClosed = isClosed;
    }
    private updateView() {
        this.isDesktop = window.innerWidth >= 768;
    }

  openMenu() {
    this.onOpenMenu.emit();
  }

    toggleHeader() {
        this.headerCollapsed = !this.headerCollapsed;
    }
    toggleFullScreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }

    getDynamicStyles() {
         
        return {
            'width': this.toolsClosed ? '0px' : '34px',
            'transform': this.toolsClosed ? 'translateX(34px)' : 'translate(0px)',
            'z-index': this.toolsClosed ? 0 : 101
        }
    }
    toggleTools() {

        this.tools.toggleTools();
    }
}