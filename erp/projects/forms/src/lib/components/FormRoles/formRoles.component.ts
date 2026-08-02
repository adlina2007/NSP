import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UdtService } from '../../services/udt.service';
import { ApiMethods } from 'common-services';

@Component({
  selector: 'formRoles',
  templateUrl: 'formRoles.component.html',
  styleUrl: 'formRoles.component.scss',
  standalone:false
})
export class FormRolesComponent implements OnInit {
  constructor(private route: ActivatedRoute, private _udt: UdtService) { }
  isCollapsed = true;
  entityNameList: any;
  entityName: any;
  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      this.getPrintTemplates(id);
    });
  }
  async getPrintTemplates(id) {
    let resp = await this._udt.request({
      action: this._udt.actions.getFormRole,
      method: ApiMethods.get,
      query: this._udt.encodeQueryData({ id: id }),
    }); if (resp.succeed) {
      this.entityNameList = resp.data;
      
    }

  }
  toggleCollapsed(): void {
    this.isCollapsed = !this.isCollapsed;
  }
  changeEntity(item) {
    this.entityName = item;
  }
}
