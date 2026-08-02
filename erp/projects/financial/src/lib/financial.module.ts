import { NgModule } from '@angular/core';
import { CodeStructureComponent } from './components/code-structure/code-structure.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CodeStructureService } from './services/code-structure.service';
import { LookupsService ,FormsHttpService} from 'common-services';
import { TableRolesComponent } from './components/table-roles/table-roles.component';
import { TableRolesService } from './services/table-roles.service';
import { CommonModulesModule } from 'common-modules';
import { UdtService } from './services/udt.service';

@NgModule({
    imports: [ CommonModule, FormsModule, ReactiveFormsModule,CommonModulesModule],
    exports: [CodeStructureComponent, TableRolesComponent],
    declarations: [CodeStructureComponent, TableRolesComponent],
    providers: [CodeStructureService, 
        LookupsService, FormsHttpService, 
        TableRolesService,UdtService],
})
export class FinancialModule { }
