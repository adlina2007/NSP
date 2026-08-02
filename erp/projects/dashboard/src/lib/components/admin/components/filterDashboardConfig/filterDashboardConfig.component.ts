import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { globalization, LanguageService } from 'common-services';

@Component({
    selector: 'filterDashboardConfig',
    templateUrl: 'filterDashboardConfig.component.html',
    standalone: false
})
export class FilterDashboardConfigComponent {
    constructor(public _language: LanguageService) { }
    g = globalization;
    @Input() filter: any;
    @Input() field: any;
    @Input() index: any;
    @Input() fieldIndex: any;
    @Input() NameIndex: any;
    @Input() cultureIndex: any;
    @Output() removeIndex = new EventEmitter();
    @Output() filterName = new EventEmitter();
    @Output() filterFiled = new EventEmitter();
    @Output() filterCulture = new EventEmitter();
    filterNameControl: FormControl = new FormControl();
    filterFieldControl: FormControl = new FormControl();
    filterCultureControl: FormControl = new FormControl(false);
    ngOnInit(): void {
       
        this.filterNameControl.setValue(parseInt(this.NameIndex));
        this.filterFieldControl.setValue(this.fieldIndex);
        if (this.cultureIndex == "true") {
            this.filterCultureControl.setValue(true);
        }
        else {
            this.filterCultureControl.setValue(false);
        }
    }
    setFilterField(e) {
        this.filterFiled.emit(`${e}θ${this.index}`);
    }
    setFilterLName(e) {
        this.filterName.emit(`${e}θ${this.index}`);
    }
    setFilterCulture(e) {
        this.filterCulture.emit(`${e}θ${this.index}`);
    }
    remove() {
        this.removeIndex.emit(this.index);
    }
}
