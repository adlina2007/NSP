import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { globalization, LanguageService } from 'common-services';
import {  UserManagementComponent} from '../user-management/user-management.component' ;
// import { ProjectInfoService } from 'src/app/shared/services/custom/components/budget.service';
// import { GlobalService } from 'src/app/shared/services/custom/global.service';

export interface ITab {
  label: string;
  icon: string;
  content: number;
  path: string;
}

@Component({
  selector: 'app-company-admin',
  templateUrl: './company-admin.component.html',
  styleUrl: './company-admin.component.scss',
  standalone:false
})
export class CompanyAdminComponent {
  selectedProject = 0;
  public tabindex = 0;
  
 g = globalization;
  tabGroup: ITab[] = [];

  constructor(
    // private _GlobalService: GlobalService,
    // private _ProjectInfoService: ProjectInfoService,
    private router: Router,
    private activatedRoute: ActivatedRoute
    , public _language: LanguageService
  ) {
    //this._GlobalService.componentTitleChanged( this.globalizationGetter('systemAdministrator'));
      this.tabGroup.push(
    {
      label:  this.g[this._language.lang].userManagement,
      //icon: '<i class="fa-solid fa-user-gear"></i>',
      icon: '<icon-set iconKey="user"></icon-set>&nbsp;',
      content: 0,
      path: 'user-management'
    },
    {
      label:  this.g[this._language.lang].roleManagement,
      // icon: '<i class="fa-solid fa-users-between-lines"></i>',
      icon: '<icon-set iconKey="addRoleUser"></icon-set>&nbsp;',
      content: 1,
      path: 'role-management'
    },
    // {
    //   label:  this.g[this._language.lang].companyInformation,
    //   icon: '<i class="	fas fa-building"></i>',
    //   content: 2,
    //   path: 'company-info'
    // },
    // {
    //   label:  this.g[this._language.lang].groupManagement,
    //   icon: '<i class="fa-solid fa-users-between-lines"></i>',
    //   content: 3,
    //   path: 'group-management'
    // },
    
    // {
    //   label:  this.g[this._language.lang].branchManagement,
    //   icon: '<i class="fa-regular fa-window fs-14"></i>',
    //   content: 3,
    //   path: 'branches'
    // }
      );
  }

  ngOnInit(): void {
    this.tabGroup.map((x) => {
      if (this.router.url.match(x.path)) {
        this.selectedTab(x);
      }
    });
  }

  selectedTab(tab?: ITab) {
    if (!tab) {
      tab = this.tabGroup.find((x) => x.content === this.tabindex);
    }
    this.tabindex = tab.content;
    this.router.navigate([tab.path], { relativeTo: this.activatedRoute });
  }
}
