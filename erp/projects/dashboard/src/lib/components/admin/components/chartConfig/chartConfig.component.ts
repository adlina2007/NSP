import { Component, EventEmitter, Input, input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ResourcesService } from '../../../../services/resources.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { WidgetHttpService } from "shareFormsArchive";

@Component({
    selector: 'chart-config',
    templateUrl: './chartConfig.component.html',
    standalone: false
})
export class ChartConfigComponent implements OnInit, OnChanges {
    privateFilter: any = [];
widgetFilter:any;

    myForm: FormGroup = new FormGroup({
        title: new FormControl(),
        maxRecords: new FormControl(10),
        actionName: new FormControl('count'),
        actionType: new FormControl('agg'),
        chartType: new FormControl(),
        isMultiResource: new FormControl(false),
        showDiffrent: new FormControl(false),
        resourceId: new FormControl(),
        configJson: new FormControl(),
        configId: new FormControl(0),
        id: new FormControl(0),
        configLevel: new FormControl(0),
        filterListJson: new FormControl(),
        formula: new FormControl(),
        formula2: new FormControl(),
        formula3: new FormControl(),
        formula4: new FormControl(),
        localFormula: new FormControl(),
        backGroundColor: new FormControl("#fff"),
           subFilterId: new FormControl(),
        subCategorieId: new FormControl(),
    });
    @Input() chartType: any;
    @Input() index: any;
    @Input() widgetForm: any;
    @Output() widgetId = new EventEmitter();
    @Output() removeIndex = new EventEmitter();
    @Input() chartData: any;
    @Input() filter: any;
    @Input() categories: any;
    tabIndex:number=1
    g = globalization;
    btnTxt: string;
    field: Array<any>;
    resourceData: Array<any>;
    color: FormControl = new FormControl("#f2adda");
    categoryField: FormControl = new FormControl();
    valueField: FormControl = new FormControl();
    value2Field: FormControl = new FormControl();
    sortField: FormControl = new FormControl();
    valueXField: FormControl = new FormControl();
    valueYField: FormControl = new FormControl();
    valueZField: FormControl = new FormControl();
    alignLabels: FormControl = new FormControl(false);
    generateRandomColor: FormControl = new FormControl(false);
    //templateField: FormControl = new FormControl();
    orientation: FormControl = new FormControl(false);
    showDetail: FormControl = new FormControl(false);
    numberShorthand: FormControl = new FormControl(false);
    isEditeMod: boolean = false;
    loading: boolean = false;
    num: number = 0;
    list: Array<any> = [];
    filterList: Array<any> = [];
    tabs: Array<any>;

    constructor(private resourcesService: ResourcesService
        , private nzMessageService: NzMessageService
        , private widgetHttpService: WidgetHttpService
        , public _language: LanguageService
    ) {
        this.btnTxt = this.g[this._language.lang].save;
        this.tabs = [{ name: this.g[this._language.lang].publicFilter, index: 1 },
        { name: this.g[this._language.lang].privateFilter, index: 2 }];
    }
    async ngOnChanges(changes: SimpleChanges) {
        if (this.isEditeMod && changes['index']?.currentValue != changes['index']?.previousValue) {
            await this.saveOrEdit();
        }
        if (changes['chartType']?.currentValue) {

            this.chartType == changes['chartType']?.currentValue;
        }
    }
    ngOnInit(): void {
        this.getResource();

        this.myForm.controls['chartType'].setValue(this.chartType);
        if (this.chartData) {
            this.filter = this.filter.filter(t => t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == null || (t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.chartData.id));
            this.privateFilter = this.filter.filter(t => t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == this.chartData.id);
            var filterControl = JSON.parse(this.chartData.filterListJson);
            this.filterList = filterControl ? filterControl : [];
            this.btnTxt = this.g[this._language.lang].edit;
            this.isEditeMod = true;
            this.getResourceField(this.chartData.resourceId);
            this.myForm.controls['configId'].setValue(this.chartData.id ? this.chartData.id : 0);
            this.myForm.controls['configLevel'].setValue(this.chartData.configLevel);
            this.myForm.controls['resourceId'].setValue(this.chartData.resourceId ? this.chartData.resourceId : null);
            this.myForm.controls['actionName'].setValue(this.chartData.actionName ? this.chartData.actionName : null);
            this.myForm.controls['isMultiResource'].setValue(this.chartData.isMultiResource ? this.chartData.isMultiResource : null);
            this.myForm.controls['localFormula'].setValue(this.chartData.localFormula ? this.chartData.localFormula : null);
            this.myForm.controls['showDiffrent'].setValue(this.chartData.showDiffrent ? this.chartData.showDiffrent : null);
            this.myForm.controls['formula'].setValue(this.chartData.formula ? this.chartData.formula : null);
            this.myForm.controls['formula2'].setValue(this.chartData.formula2 ? this.chartData.formula2 : null);
            this.myForm.controls['formula3'].setValue(this.chartData.formula3 ? this.chartData.formula3 : null);
            this.myForm.controls['formula4'].setValue(this.chartData.formula4 ? this.chartData.formula4 : null);
            this.myForm.controls['backGroundColor'].setValue(this.chartData.backGroundColor ? this.chartData.backGroundColor : '#FFF');
            this.myForm.controls['maxRecords'].setValue(this.chartData.maxRecords ? this.chartData.maxRecords : null);
            this.myForm.controls['actionType'].setValue(this.chartData.actionType ? this.chartData.actionType : null);
            this.myForm.controls['title'].setValue(this.chartData.title ? this.chartData.title : null);
            this.myForm.controls['chartType'].setValue(this.chartType ? this.chartType : this.chartData.chartType);
            this.myForm.controls['configJson'].setValue(this.chartData.configJson ? this.chartData.configJson : null);
             
            this.myForm.controls["subCategorieId"].setValue(this.chartData.subCategorieId?this.chartData.subCategorieId?.toString():null);
            if(this.chartData.subCategorieId){
                this.getFilterCategory(this.chartData.subCategorieId);
            }
            this.myForm.controls["subFilterId"].setValue(this.chartData?.subFilterId?this.chartData.subFilterId?.toString():null);
            var jsonData = JSON.parse(this.chartData.configJson);

            this.color.setValue(jsonData.color);
            if (!jsonData.color) {
                this.generateRandomColor.setValue(true);
            }
            this.categoryField.setValue(jsonData.categoryField ? jsonData.categoryField : null);
            this.valueField.setValue(jsonData.valueField ? jsonData.valueField : null);
            this.showDetail.setValue(jsonData.showDetail ? jsonData.showDetail : null);
            this.numberShorthand.setValue(jsonData.numberShorthand ? jsonData.numberShorthand : null);
            this.value2Field.setValue(jsonData.value2Field ? jsonData.value2Field : null);
            this.sortField.setValue(jsonData.sortField ? jsonData.sortField : null);
            this.valueXField.setValue(jsonData.valueXField ? jsonData.valueXField : null);
            this.valueZField.setValue(jsonData.valueZField ? jsonData.valueZField : null);
            this.valueYField.setValue(jsonData.valueYField ? jsonData.valueYField : null);
            this.alignLabels.setValue(jsonData.alignLabels ? jsonData.alignLabels : false);
            // this.templateField.setValue(jsonData.templateField ? jsonData.templateField : null);
            if (jsonData.orientation) {
                if (jsonData.orientation == "vertical") {
                    this.orientation.setValue(false);
                }
                else {
                    this.orientation.setValue(true);

                }
            }
            this.chartType = this.chartType ? this.chartType : this.chartData.chartType;
        }
        else {
            this.filter = this.filter.filter(t => t.cartType == "Filter" && t.filterConfig[0]?.configIdFilter == null);

        }
    }
    async getResourceField(e) {

        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.getFields,
            method: ApiMethods.post,
            body: { resourceId: e }
        });
        this.field = resp.data;
    }
    async getResource() {
        let resp = await this.resourcesService.request({
            action: this.resourcesService.actions.readResources,
            method: ApiMethods.get
        });
        this.resourceData = resp.data;
    }
    async delete() {
        let resp = await this.widgetHttpService.request({
            action: this.widgetHttpService.actions.deleteChartWidgetConfig,
            method: ApiMethods.get,
            query: this.widgetHttpService.encodeQueryData({
                id: this.myForm.controls['configId'].value,
            }),
        });
        if (resp.data == true) {
            this.removeIndex.emit(this.index);

        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                this.nzMessageService.error(this.g[this._language.lang][resp.message]);
            } else {
                this.nzMessageService.error(resp.message);
            }
        }
    }

    addFilter() {
        this.filterList.push({
            field: null,
            name: null,
            shamsi: false
        });
    }
    filterFiledChange(e) {
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].field = txt[0];
        }
        else {
            this.filterList.push({
                field: txt[0],
                name: null,
                shamsi: false
            });
        }
    }
    filterNameChange(e) {
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].name = txt[0]
        }
        else {
            this.filterList.push({
                field: null,
                name: txt[0],
                shamsi: false

            })
        }

    }
        getFilterCategory(e){
   this.widgetHttpService.request({
            action: this.widgetHttpService.actions.getWidgetFilter,
            method: ApiMethods.get,
            query: this.widgetHttpService.encodeQueryData({ categorieId: e })
        }).then(resp => {
            console.log(resp.data);
            this.widgetFilter=resp.data;
        });
    }
    changeTab(tab){
        this.tabIndex=tab.index;
    }
    async saveOrEdit() {
            
        this.myForm.controls['filterListJson'].setValue(JSON.stringify(this.filterList));
        var model = this.myForm.value;
        if (!model.isMultiResource)
            model.configLevel = this.index;

        var widgetModel = this.widgetForm;
        // if (widgetModel.roleName?.length < 1) {
        //     this.nzMessageService.success(this.g[this._language.lang].PleaseSelectAtLeastOneRole);
        //     return;
        // }
        if (widgetModel.colSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg62);
            return;

        }
        if (widgetModel.rowSpan > 12) {
            this.nzMessageService.error(this.g[this._language.lang].msg61);
            return;

        }
        var color = this.color.value;
        var categoryField = this.categoryField.value;
        var valueField = this.valueField.value;
        var value2Field = this.value2Field.value;
        var sortField = this.sortField.value;
        var valueXField = this.valueXField.value;
        var valueZField = this.valueZField.value;
        var valueYField = this.valueYField.value;
        // var templateField = this.templateField.value;
        var alignLabels = this.alignLabels.value;
        var orientation = this.orientation.value;
        if (orientation == false) {
            orientation = "vertical";
        }
        else {
            orientation = "horizontal";
        }
        if (!model.title) {
            this.nzMessageService.error(this.g[this._language.lang].enterTitle);
            return;
        }
        if (!widgetModel.priority) {
            this.nzMessageService.error(this.g[this._language.lang].enterDisplayPriority);
            return;
        }

        if (widgetModel.roleName?.length > 0) {
            widgetModel.RoleAccess = widgetModel.roleName.join('*');
        }
        if (widgetModel.groupName?.length > 0) {
            widgetModel.GroupAccess = widgetModel.groupName.join('*');
        }
        if (this.chartType == 'GaugewithTwoAxes') {

            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            if (!valueXField && !valueZField) {
                model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField });

            }
            if (!valueXField && valueZField) {
                model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, valueZField: valueZField });

            }
            if (valueXField && !valueZField) {
                model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, valueXField: valueXField });

            }

            if (valueXField && valueZField) {
                model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, valueXField: valueXField, valueZField: valueZField });

            }
        }
        if (this.chartType == 'XY' || this.chartType == 'XY_Vert' || this.chartType == 'Pie'|| this.chartType == 'microChartsSparklines') {
            // if (!color && this.chartType != 'Bubble') {
            //     this.nzMessageService.error(this.g[this._language.lang].enterColor);
            //     return;
            // }
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }

            model.configJson = JSON.stringify({ color: (this.chartType == 'Pie' && this.generateRandomColor.value) ? null : color, categoryField: categoryField, valueField: valueField });
        }
        if (this.chartType == 'SvgMap') {
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField });
        }
        if (this.chartType == 'Gantt') {
            if (!color) {
                this.nzMessageService.error(this.g[this._language.lang].enterColor);
                return;
            }
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            if (!value2Field) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount + ' 2 ');
                return;
            }
            model.configJson = JSON.stringify({ color: color, categoryField: categoryField, valueField: valueField, value2Field: value2Field });

        }
        if (this.chartType == 'SCurve' || this.chartType == 'Clustered_Column' || this.chartType == 'Bubble'||this.chartType=='SimpleTreemap') {

            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }

            model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, valueXField: valueXField, valueZField: valueZField, valueYField: valueYField });


        }
        if (this.chartType == 'GaugeSolid') {
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            if (!valueXField) {
                this.nzMessageService.error(this.g[this._language.lang].enterValueX);
                return;
            }
            // if (!templateField) {
            //     this.nzMessageService.error(this.g[this._language.lang].enterTemplateField);
            //     return;
            // }
            model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, valueXField: valueXField });

        }
        if (this.chartType == 'Donut') {
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }

            model.configJson = JSON.stringify({ alignLabels: alignLabels, categoryField: categoryField, valueField: valueField, color: this.generateRandomColor.value ? null : color });
        }
        if (this.chartType == 'LineGraph') {

            if (!valueXField) {
                this.nzMessageService.error(this.g[this._language.lang].enterValueX);
                return;
            }
            if (!valueYField) {
                this.nzMessageService.error(this.g[this._language.lang].enterValueY);
                return;
            }
            model.configJson = JSON.stringify({ orientation: orientation, valueXField: valueXField, valueYField: valueYField });
        }
        if (this.chartType == 'Funnel') {
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            model.configJson = JSON.stringify({ categoryField: categoryField, valueField: valueField, orientation: orientation, alignLabels: alignLabels });
        }
        if (this.chartType == "GaugeWithBands") {
            if (!valueField) {
                this.nzMessageService.error(this.g[this._language.lang].enterAmount);
                return;
            }
            if (!categoryField) {
                this.nzMessageService.error(this.g[this._language.lang].enterColumn);
                return;
            }
            model.configJson = JSON.stringify({ valueField: valueField, categoryField: categoryField });
        }
        model.configJson = JSON.parse(model.configJson);
        model.configJson.showDetail = this.showDetail.value;
        model.configJson.numberShorthand = this.numberShorthand.value;
        model.configJson.sortField = sortField;

        model.configJson = JSON.stringify(model.configJson);
        model.description =
            this.loading = true;

        widgetModel.ChartWidgetConfig = [model];
        model.isMultiResource = model.isMultiResource == null ? false : model.isMultiResource;
        model.showDiffrent = model.showDiffrent == null ? false : model.showDiffrent;
         
        let resp = await this.widgetHttpService.request({
            action: model.configId ? this.widgetHttpService.actions.editChartConfig : this.widgetHttpService.actions.addChartWidgetConfigs,
            method:  ApiMethods.post,
            body: widgetModel
        });
        this.loading = false;
        if (resp.succeed) {
            // this._modalRef.close({ refresh: true });
            this.widgetId.emit(resp.data.id);
            if (resp.data.chartWidgetConfig[0].id) {
                this.myForm.controls['configId'].setValue(resp.data.chartWidgetConfig[0].id);
            }
            this.btnTxt = this.g[this._language.lang].edit;
            this.isEditeMod = true;
            if (resp.message.substring(0, 3) == 'msg') {
                this.nzMessageService.success(this.g[this._language.lang][resp.message]);
            }
            else if (resp.message.substring(0, 3) == '') {
                this.nzMessageService.success(this.g[this._language.lang].SuccessMessage);
            }
            else {
                this.nzMessageService.success(resp.message);
            }
        }
        else {
            console.error('get all error --> ', resp.message);
        }
    }
    filterCultureChange(e) {
        var txt = e.split('θ');
        var txt = e.split('θ');
        if (this.filterList[txt[1]]) {
            this.filterList[txt[1]].shamsi = txt[0];
        }
        else {
            this.filterList.push({
                field: txt[0],
                name: null,
                shamsi: false
            });
        }
    }
    addFilterPrivate() {
        this.privateFilter.push({
            empty: true,
        });
    }
    removeIndexFilter(e) {
        this.filterList.splice(e, 1);
    }    
}