import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiMethods, environment, IUserDetail, SettingsService, TestService } from 'common-services';
import { AppMenuService, LoginRegisterService } from 'shareAdminAuthDashboard';
import { AppMenuModel } from '../../models/menu.model';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
    selector: 'app-menuNew',
    templateUrl: 'app-menuNew.component.html',
    styleUrl: 'app-menuNew.component.scss',
    standalone: false
})

export class AppMenuNewComponent implements OnInit, OnChanges {
    currentUser: IUserDetail = null;

    @Input() menuTrigger: number = 0;
    @Output() tabTitleMenu = new EventEmitter<string>();
    @Output() onMenuTrigger = new EventEmitter<boolean>();
    isCollapsed: boolean = true;
    isDesktop: boolean = true;
    menuData: AppMenuModel[] = [];
    companyName: string;

    constructor(
        private _test: TestService
        , private _menu: AppMenuService
        , public _Sanetizer: DomSanitizer
        , private _settingsService: SettingsService
        , private identityService: LoginRegisterService
    ) { }
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['menuTrigger'].currentValue > 0) {
            this.triggerMenu()
        }
    }
    ngOnInit() {
        this.getAppMenu();
        this.updateView();
        this.getCompanyName()
    }
    getCompanyName() {

        this._settingsService.getSettings().then((s) => {
          this.companyName = s.orgTitle;
        });
    }
    @HostListener('window:resize', [])
    onResize() {
        this.updateView();
    }
    private updateView() {
        this.isDesktop = window.innerWidth >= 768;
    }
    triggerMenu() {
        this.isCollapsed = !this.isCollapsed;
        this.onMenuTrigger.emit(this.isCollapsed);
    }
    linkClicked(item: AppMenuModel) {

        if (item.route) {
            this.tabTitleMenu.emit(item.route);
            this.triggerMenu();
        }
    }
    getFilteredMenu(parentId?: number) {
        if (!parentId) {
            return this.menuData?.filter(m => !m.parentId);
        }
        else {
            return this.menuData?.filter(m => m.parentId == parentId);
        }
    }
    hasChildren(id: number) {
        return this.menuData.some(m => m.parentId == id);
    }
    async getAppMenu() {
        let _ = await this._test.serverHeartbit(environment.path);
        if (_) {
            let resp = await this._menu.request({ action: this._menu.actions.getAppMenu, method: ApiMethods.get });
            if (resp.succeed) {

                let resp2 = await this.identityService.request({
                    action: this.identityService.actions.myProfile,
                    method: ApiMethods.get
                });
                if (resp2.succeed) {
                    //this.currentUser = resp2.data as IUserDetail;

                    // if (this.currentUser.userName == 'admin') { this.menuData = resp.data; }
                    // else if (this.currentUser.userGroupsId == '1') {
                    //     this.menuData = resp.data;
                    // }
                    // else if (this.currentUser.userGroupsId.length > 0 && this.currentUser.userGroupsId.indexOf('1') > 0) {
                    this.menuData = resp.data;
                    // }
                    // else { this.menuData = null; }
                }
            }
        }
    }
}