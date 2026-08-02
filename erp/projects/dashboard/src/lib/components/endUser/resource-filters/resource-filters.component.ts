import { Component, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { ResourcesService } from '../../../services/resources.service';
import { ApiMethods,globalization, LanguageService } from 'common-services';
import { firstValueFrom, Subject } from 'rxjs';
import { IExpressionModel, IResourceFields } from '../../../models/resource.model';
import { ReportsService } from '../../../services/reports.service';
import { CommonModule } from '@angular/common';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
    standalone: true,
    providers: [ReportsService, ResourcesService],
    imports: [CommonModule,NzSelectModule,FormsModule,NzButtonModule ],
    selector: 'resource-filters',
    templateUrl: 'resource-filters.component.html',
    styleUrl: 'resource-filters.component.scss'
})

export class ResourceFiltersComponent implements OnInit, OnChanges {
    @Input() fields: IResourceFields[] = [];
    @Input() commandHandler: number = 0;
    @Output() expressionChanged = new EventEmitter<IExpressionModel>();
    @Input() parameters: any[] = [];
    expression: string = '';
    g = globalization;
    constructor( public _language: LanguageService) { }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['commandHandler']?.currentValue > 0) {
            this.generateExpression();
            this.expressionChanged.emit({
                expression: this.expression,
                parameters: this.parameters
            });
        }
    }

    async ngOnInit() {
        // if (!this.parameters || this.parameters.length == 0) {
        //     this.addParameter();            
        // }
    }

    /////////////////////////////////////////////////////////////////////////////////////////////////////////
    addParameter() {
        let newParam = {
            name: '',
            operator: '=',
            value: '',
            logicalOperator: 'AND',
            parenthesis: 'None'
        };
        if (!this.parameters.find(p => p.value == newParam.value)) {
            this.parameters.push(newParam);            
        }
    }
    popParameter() {
        this.parameters.pop();
    }
    generateExpression() {
        const expressions = this.parameters.map(param => {
            let condition = '';
            if (param.operator === 'contains') {
                condition = `${param.name}.includes("${param.value}")`;
            } else {
                condition = `${param.name} ${param.operator} N'${param.value}'`;
            }
            if (param.parenthesis === 'Open') condition = `(${condition}`;
            if (param.parenthesis === 'Close') condition = `${condition})`;
            return condition;
        });

        this.expression = expressions.reduce((acc, curr, idx) => {
            if (idx > 0) {
                acc += ` ${this.parameters[idx - 1].logicalOperator} `;
            }
            return acc + curr;
        }, '');
    }
    clearFilters() {
        this.parameters = [];
        this.expression = '';
        this.addParameter();
    }    
}