
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
    getWidgets: 'GetWidgets',
    getChartConfig: 'GetChartConfig',
    getListChartConfig: 'GetListChartConfig',
    getChartData: 'GetChartData',   
    loadWidgetData: 'LoadWidgetData',  
    get: 'Get',
    getWidgetRole: 'getWidgetRoles',
    addChartWidgetConfigs: 'AddChartConfig',
    editChartConfig: 'EditChartConfig',
    deleteWidget:"DeleteWidget",
    addForm: 'AddForm',
    editForm: 'EditForm',
    addFlow: 'AddFlow',
    editFlow: 'EditFlow',
    addNumber: 'AddNumberConfig',
    editNumber: 'EditNumber',
    addGrid: 'AddGrid',
    addFilter: 'AddFilter',
    editGrid: 'EditGrid',
    editFilter: 'EditFilter',
    deleteChartWidgetConfig: 'DeleteChartWidgetConfig',
    addReport: 'AddReport',
    editReport: 'EditReport',
    addImage: 'AddImage',
    editImage: 'UpdateImage',
    getReport: 'GetReport',
    deleteImageConfig: 'DeleteImage',
    getWidgetFilter: 'GetWidgetFilter',

    getWidgetGroup:'getWidgetGroups',
}

@Injectable()
export class WidgetHttpService extends BaseService {
    override name: string = 'Widgets';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.dashboard;
    }
}