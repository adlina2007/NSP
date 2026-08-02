
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResourcesService } from '../../../services/resources.service';
import { ReportsService } from '../../../services/reports.service';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { IExpressionModel, IGroupedFields, IResourceFields } from '../../../models/resource.model';
import { firstValueFrom, Subject } from 'rxjs';
import { ApiMethods, ArraysService, globalization, LanguageService } from 'common-services';
import { ResourceFiltersComponent } from '../resource-filters/resource-filters.component';
import { IconSetComponent } from 'common-modules';

@Component({
    standalone: true,
    providers: [ReportsService, ResourcesService],
    imports: [CommonModule, ResourceFiltersComponent,IconSetComponent],
    selector: 'resource-filters-container',
    templateUrl: 'resource-filters-container.component.html',
})
export class ResourceFiltersContainerComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { fromModal: boolean, resourceIds: string, expressions: IGroupedFields[] };

    fields: IResourceFields[] = [];
    groupedFields: IGroupedFields[] = [];

    commandHandler: number = 0;
    expressionFlag: number = 0;
    g = globalization;
    constructor(private _resource: ResourcesService, private _array: ArraysService
         , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) {
            //  
            // is not a modal!            
        }
    }

    async ngOnInit() {
        this.fields = await this.getFields();
        this.groupFields();
    }
    groupFields() {
        //  
        let groupedFields = this._array.groupBy(this.fields, 'resourceId');
        for (const key in groupedFields) {
            let items = groupedFields[key];
            this.groupedFields.push({
                key: key,
                fields: items,
                parameters: !this.nzModalData.expressions ? [] : this.nzModalData.expressions.find(f => f.key == key)?.parameters
            });
        }
    }
    expressionChanged(expressionModel: IExpressionModel, item: IGroupedFields) {
        item.expression = expressionModel.expression;
        item.parameters = expressionModel.parameters;
        this.expressionFlag++;
    }

    save() {
        this.expressionFlag = 0;
        this.commandHandler++;
        let checkHandler = window.setInterval(() => {
            if (this.expressionFlag == this.groupedFields.length) {
                window.clearInterval(checkHandler);
                this._modalRef.close(this.groupedFields);
            }
        }, 313);
    }
    close() {
        this._modalRef.close(null);
    }
    /////////////////////////////////////////////////////////////////////////////////////////////////////////
    async getFields() {
        //   
        let subject = new Subject<IResourceFields[]>();
        let resp = await this._resource.request({
            action: this._resource.actions.getFieldsByResources,
            method: ApiMethods.get,
            query: this._resource.encodeQueryData({ resourceIds: this.nzModalData.resourceIds })
        });
        if (resp.succeed) {
            //   
            subject.next(resp.data);
        }
        else {
            subject.error(resp);
        }
        return firstValueFrom(subject);
    }
}