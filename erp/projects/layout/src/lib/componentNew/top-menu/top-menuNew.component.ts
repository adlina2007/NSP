import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { AppMenuService, LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, ArraysService, environment, IUserDetail, StorageService, TestService } from 'common-services';
import { DomSanitizer } from '@angular/platform-browser';
interface MenuItem {
    label: string;
    link: string;
    Permissions: string;
    icon: string;
}
@Component({
    selector: 'top-menuNew',
    templateUrl: 'top-menuNew.component.html',
    styleUrl: 'top-menuNew.component.scss',
    standalone: false
})

export class TopMenuNewComponent implements OnInit {
    currentUser: IUserDetail = null;
    fiscalYearList: any;
    //************ */
    @Output() tabTitleTopMenu = new EventEmitter<string>();
    isDesktop: boolean = false;
    topMenu: any;
    tabs: any[] = [];
    // activeTabIndex: number = 0;
    ActiveSkin: string = '';
    activeTab = this.tabs[0];
    constructor(
        private _test: TestService,
        private _menu: AppMenuService,
        public _Sanetizer: DomSanitizer,
        private identityService: LoginRegisterService,
    ) { }
    // setActiveTab(index: number) {
    //     this.activeTabIndex = index;
    // }
    ngOnInit() {
        this.getTopMenu(); this.updateView();
    }
    @HostListener('window:resize', [])
    onResize() {
        this.updateView();
    }
    private updateView() {
        this.isDesktop = window.innerWidth >= 768;
    }
    selectTabSample(tabLink): void {
        if (tabLink != null && tabLink != '') {
            let lable = "";
            lable = this.topMenu.filter(x => x.link == tabLink)
            if (tabLink.split('/').length == 3) {
                this.linkClicked(tabLink.split('/')[0] + '/' + tabLink.split('/')[1], tabLink.split('/')[2]);
            }
            else { this.linkClicked(tabLink, lable); }
        }
    }
    linkClicked(route: string, title: string) {
        this._menu.selectMenu({ route: route, title: title });
        this.tabTitleTopMenu.emit(route + '/' + title);
    }
    async getTopMenu() {
        let _ = await this._test.serverHeartbit(environment.path);
        if (_) {
            let resp = await this._menu.request({ action: this._menu.actions.getTopMenu, method: ApiMethods.get });

            let resp2 = await this.identityService.request({
                action: this.identityService.actions.myProfile,
                method: ApiMethods.get
            });  
            if (resp2.succeed) {
                //this.currentUser = resp2.data as IUserDetail;

                // if (this.currentUser.userName == 'admin') { this.topMenu = resp.data; }
                // else if (this.currentUser.userGroupsId == '1') {
                //     this.topMenu = resp.data;
                // }
                // else if (this.currentUser.userGroupsId.length > 0 && this.currentUser.userGroupsId.indexOf('1') > -1) {
                this.topMenu = resp.data;
                // }
                // else { this.topMenu = null; }
            }
        }
    }
}