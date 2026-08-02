import { Component, inject, OnDestroy, OnInit} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { WidgetHttpService } from "shareFormsArchive";
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { ArraysService, globalization, ApiMethods, LanguageService } from 'common-services';
import { IWidgetsModel } from '../../../../models/data.model';
import { IRoleListModel, IUserRolesModel, IGroupModel, IGroupListModel, LoginRegisterService, CategoriesService } from 'shareAdminAuthDashboard';

@Component({
    selector: 'chartPicker',
    templateUrl: 'chartPicker.component.html',
    styleUrl: 'chartPicker.component.scss',
    standalone: false
})

export class ChartPickerComponent implements OnInit, OnDestroy {
    description: string = '';
    widgetPrompt: string = '';
    categories: any[] = [];
    constructor(
        private arraysService: ArraysService
        , private _Auth: LoginRegisterService
        , private widgetHttpService: WidgetHttpService
        , private _categories: CategoriesService
        , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
            this.btnTxt = this.g[this._language.lang].save;
            this.title = this.g[this._language.lang].selectChartType;
        } catch (error) {
        }
    }
    g = globalization;
    isEdit: boolean = false;
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any, chartData: IWidgetsModel, widgetFilter: any ,widgetData:IWidgetsModel};
    dataList: Array<any> = [
        {
            img: '../../../../../assets/image/demo_7394_none-8-1024x690.png',
            txt: 'XY Chart',
            type: 'XY'
        },
        {
            img: '../../../../../assets/image/demo_602_none-3-1024x690.png',
            txt: 'Bubble Chart',
            type: 'Bubble'

        },
        {
            img: '../../../../../assets/image/demo_15702_none-3-1024x690.png',
            txt: 'Sorted Bar Chart',
            type: 'XY_Vert'

        },
        {
            img: '../../../../../assets/image/demo_15270_none-3-1024x690.png',
            txt: 'Clustered Column Chart',
            type: 'Clustered_Column'

        },
        // {
        //     img: '../../../../../assets/image/demo_5381_none-4-1024x690.png',
        //     txt: 'Gantt Chart',
        //     type: 'Gantt'

        // },
        {
            img: '../../../../../assets/image/demo_15723_none-1024x690.png',
            txt: 'Pie Chart',
            type: 'Pie'
        },
        {
            img: '../../../../../assets/image/microcharts.png',
            txt: 'Micro Charts Spark lines',
            type: 'microChartsSparklines'
        },
        {
            img: '../../../../../assets/image/demo_15190_none-6-1024x690.png',
            txt: 'Gauge with Bands',
            type: 'GaugeWithBands'

        },
        {
            img: '../../../../../assets/image/demo_6604_none-3-1024x690.png',
            txt: 'Solid Gauge',
            type: 'GaugeSolid'
        },
        {
            img: '../../../../../assets/image/demo_129_none-1-1024x690.png',
            txt: 'Donut Chart',
            type: 'Donut'
        },
        {
            img: '../../../../../assets/image/demo_12373_none-5-1024x690.png',
            txt: 'Line Graph',
            type: 'LineGraph'
        },
        {
            img: '../../../../../assets/image/demo_11629_none-1-1024x690.png',
            txt: 'Simple Treemap',
            type: 'SimpleTreemap'
        },
        {
            img: '../../../../../assets/image/demo_123_none-1-1024x690.png',
            txt: 'Funnel Chart',
            type: 'Funnel'
        },
        {
            img: '../../../../../assets/image/demo_274_none-1-1024x690.png',
            txt: 'Gauge with TwoAxes',
            type: 'GaugewithTwoAxes'


        },
        // {
        //     img: '../../../../../assets/image/istockphoto-1147562456-612x612.jpg',
        //     txt: 'Map Chart',
        //     type: 'SvgMap'


        // },
        {
            img: '../../../../../assets/image/demo_5893_none-3-1024x690.png',
            txt: 'SCurve Chart',
            type: 'SCurve'
        },
    ];
    num: number = 0;
    btnTxt: string;
    chartType: string = '';
    chartData: any;
    title: string;
    resourceData: Array<any>;
    categoriesData: Array<any>;
    showChart: boolean = true;
    list: Array<any> = [];
    chartId: number = 0;
    widgetForm: FormGroup = new FormGroup({
        categoryId: new FormControl(),
        priority: new FormControl(),
        rowSpan: new FormControl(2),
        colSpan: new FormControl(2),
        id: new FormControl(0),
        description: new FormControl(''),
        widgetPrompt: new FormControl(''),
        roleName: new FormControl([], []),
        groupName: new FormControl([], []),
    })
    dataSource: IUserRolesModel[] = [];
    selectedRole: string = '';
    widgetRoles: any[] = [];
    allRoles: IRoleListModel[] = [];
    widgetGroups: any[] = [];
    dataSourceGroups: IGroupModel[] = [];
    allGroups: IGroupListModel[] = [];

    ngOnInit(): void {
        this.getCategories();        
        if (this.nzModalData.categoryFieldId) {
            this.widgetForm.controls['categoryId'].setValue(this.nzModalData.categoryFieldId.toString());
        }
        if (this.nzModalData.chartData) {
            this.isEdit = true;
            this.addData();
            this.showChart = false;
        }
        this.addForm();
        this.getAllRoles();
         this.getAllGroups();
    }
     async getAllGroups() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllGroups,
            method: ApiMethods.get,
        });
        this.allGroups = resp.data;
        this.getWidgetGroups();
    }
    async getWidgetGroups() {
        if (this.isEdit) {
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetGroup,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.nzModalData.widgetData.id })
                });
            if (resp.succeed) {
                this.widgetGroups = resp.data;
                for (const Group of this.allGroups) {
                    this.dataSourceGroups.push({
                        id: Group.id,
                        name: this.allGroups.find(r => r.id == Group.id)?.name,
                        checked: this.widgetGroups.findIndex(x => x.roleId == Group.id) > -1
                    });
                }
            } else {

                for (const Group of this.allGroups) {
                    this.dataSourceGroups.push({
                        id: Group.id,
                        name: this.allGroups.find(r => r.id == Group.id)?.name,
                        checked: false
                    });
                }
            }
            this.widgetForm.controls['groupName'].setValue(this.widgetGroups.map(r => r.groupId));
        }
        else {
            for (const role of this.allGroups) {
                this.dataSourceGroups.push({
                    id: role.id,
                    name: this.allGroups.find(r => r.id == role.id)?.name,
                    checked: false
                });
            }
        }
    }
    groupClick(role: IUserRolesModel, e: any) {
        e.preventDefault();
        e.stopPropagation();

        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');

        this.selectedRole = role.id;
    }
    selectRoleChange(role: IUserRolesModel, e: any) {
        let userRole = this.dataSource.find(r => r.id == role.id);
        userRole.checked = e.target.checked;
    }
    async getAllRoles() {
         let resp = await  this._Auth.request({
            action: this._Auth.actions.getRoleListOnly,
            method: ApiMethods.get,
        });
        this.allRoles = resp.data;
        this.getWidgetRoles();
    }
    async getWidgetRoles() {
        if (this.isEdit) {
            let resp = await this.widgetHttpService.request(
                {
                    action: this.widgetHttpService.actions.getWidgetRole,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ WidgetId: this.chartData[0].widgetId })
                });
            if (resp.succeed) {
                this.widgetRoles = resp.data;
                //   
                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: this.widgetRoles.findIndex(x => x.roleId == role.id) > -1
                    });
                }
            } else {
                //  
                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: false
                    });
                }
            }
            //  
            this.widgetForm.controls['roleName'].setValue(this.widgetRoles.map(r => r.roleId));

        }
        else {
            for (const role of this.allRoles) {
                this.dataSource.push({
                    id: role.id,
                    roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                    checked: false
                });
            }
        }
    }
    roleClick(role: IUserRolesModel, e: any) {
        e.preventDefault();
        e.stopPropagation();
        //  
        let checkbox = document.getElementById(e.target.getAttribute('for')) as any;
        if (!checkbox.checked) {
            checkbox.click();
        }

        document.querySelector('nz-form-item.selected')?.classList.remove('selected');
        e.target.closest('nz-form-item').classList.add('selected');
        this.selectedRole = role.id;
        //this.getGroups();
    }
    addData() {
          
        this.widgetForm.controls['id'].setValue(this.nzModalData.chartData.id);
        this.widgetForm.controls['categoryId'].setValue(this.nzModalData.chartData.categoryId);
        this.widgetForm.controls['colSpan'].setValue(this.nzModalData.chartData.colSpan);
        this.widgetForm.controls['rowSpan'].setValue(this.nzModalData.chartData.rowSpan);
        this.widgetForm.controls['priority'].setValue(this.nzModalData.chartData.priority);
         
        this.widgetForm.controls['description'].setValue(this.nzModalData.widgetData.description);
        this.widgetForm.controls['widgetPrompt'].setValue(this.nzModalData.widgetData.widgetPrompt);
        this.getChartConfig();
    }
    up(index: number) {

        this.arraysService.moveItem(this.list, index, --index);
    }
    down(index: number) {

        this.arraysService.moveItem(this.list, index, ++index);
    }
    addForm() {
        this.num = this.num + 1;
          
        this.list.push(this.num);
    }
    removeForm() {
        this.list.pop();
    }
    showChartfunc() {
        this.showChart = true;
        this.title = this.g[this._language.lang].selectChartType;
    }
    picked(item: { txt: string; type: string; }) {
        this.title = this.g[this._language.lang].chart + ':' + item.txt;
        this.showChart = false;
        this.chartType = item.type;
         
        if (this.chartType == "XY" || this.chartType == "Bubble" || this.chartType == "XY_Vert" || this.chartType == "Clustered_Column"
            || this.chartType == "Gantt" || this.chartType == "LineGraph" || this.chartType == "SCurve") {
            this.widgetForm.controls['rowSpan'].setValue(4);
            this.widgetForm.controls['colSpan'].setValue(6);

        }
        else if (this.chartType == "Pie" || this.chartType == "GaugeWithBands" || this.chartType == "GaugeSolid" ||
            this.chartType == "Donut" || this.chartType == "GaugewithTwoAxes" || this.chartType == "Funnel") {
            this.widgetForm.controls['rowSpan'].setValue(4);
            this.widgetForm.controls['colSpan'].setValue(4);

        }
        else if (this.chartType == "Pie") {
            this.widgetForm.controls['rowSpan'].setValue(4);
            this.widgetForm.controls['colSpan'].setValue(4);
        }

    }
    widgetIdChange(id) {
        this.widgetForm.controls["id"].setValue(id);
    }
    getChartConfig() {
        this.chartData = this.nzModalData.chartData.chartConfig;
        for (let index = 0; index < this.chartData.length; index++) {
            if (index == 0) {
                this.chartType = this.chartData[0].chartType;
            }
            this.addForm();
        }
        this.removeForm();
    }
    removeIndex(e) {
        this.list.splice(e, 1);
    }
    ngOnDestroy(): void {
        this.nzModalData.categoryFieldId = null;
        this.nzModalData.chartData = null;
    }
    getCategories() {
        this._categories.request({
            action: this._categories.actions.GetAllWithoutIcon,
            method: ApiMethods.post
        }).then(resp => {
            this.categories = resp.data;
        });
    }
}