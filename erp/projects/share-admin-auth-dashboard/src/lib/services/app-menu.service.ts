
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';
import { BehaviorSubject} from 'rxjs';

const actions = {
  getAppMenu: 'GetAppMenu',
    addAppMenu: 'AddAppMenu',
    deleteAppMenu: 'DeleteAppMenu',
    editAppMenu: 'EditAppMenu',
    getTopMenu:"getTopMenu",
}

@Injectable()
export class AppMenuService extends BaseService {
    override name: string = 'AppMenu';
    actions = actions;

    constructor() {
        super();
    }
    private selectMenuBehavior: BehaviorSubject<any> = new BehaviorSubject(null);
    selectMenu(e: any) {
        this.selectMenuBehavior.next(e);
    }
}