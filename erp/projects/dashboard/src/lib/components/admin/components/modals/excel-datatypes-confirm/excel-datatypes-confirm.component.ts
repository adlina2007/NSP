import { Component, OnInit, Input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { globalization, LanguageService } from 'common-services';

@Component({
  selector: 'excel-datatypes-confirm',
  templateUrl: './excel-datatypes-confirm.component.html',
  styleUrls: ['./excel-datatypes-confirm.component.scss'],
  standalone:false
})
export class ExcelDatatypesConfirmComponent implements OnInit {
  @Input() data: {
    uploadedUrl: string;
    excelInfoes: Array<{ key: string; value: string }>;
  };
  myForm: FormGroup;
  loading: boolean = false;

  dataTypes = ['Int32', 'String', 'Boolean', 'Byte', 'Int16', 'Int64', 'Decimal', 'Double', 'Single', 'DateTime', 'Guid', 'Byte[]'];
  modifiedTextIndices: Set<number> = new Set();
  modifiedDropdownIndices: Set<number> = new Set();
  validIndices: Set<number> = new Set();
  invalidIndices: Set<number> = new Set();
  duplicateIndices: Set<number> = new Set();
    g = globalization;
  constructor(private fb: FormBuilder, public _language: LanguageService) {}

  ngOnInit(): void {
    this.myForm = this.fb.group({});
    this.data.excelInfoes.forEach((item, index) => {
      this.myForm.addControl(`newName_${index}`, this.fb.control(item.key));
      this.myForm.addControl(`newValue_${index}`, this.fb.control(item.value));
    });

    this.checkForDuplicates();

    this.data.excelInfoes.forEach((item, index) => {
      this.myForm.get(`newName_${index}`).valueChanges.subscribe(value => {
        this.markTextAsModified(index);
        this.validateField(index);
      });

      this.myForm.get(`newValue_${index}`).valueChanges.subscribe(value => {
        this.markDropdownAsModified(index);
      });
    });
  }

  getEditedColumns(): any[] {
    this.validIndices.clear();
    this.invalidIndices.clear();
    this.duplicateIndices.clear();

    this.checkForDuplicates(); // Ensure duplicates are checked before returning the values

    return this.data.excelInfoes.map((item, index) => {
      const newName = this.myForm.get(`newName_${index}`).value;
      const newValue = this.myForm.get(`newValue_${index}`).value;
      const isValidName = this.validateInput(newName);

      if (isValidName && !this.duplicateIndices.has(index)) {
        this.validIndices.add(index);
      } else {
        this.invalidIndices.add(index);
      }

      return {
        key: newName,  // Updated to map newKey values into key
        value: newValue
      };
    });
  }

  isModifiedText(index: number): boolean {
    return this.modifiedTextIndices.has(index);
  }

  isModifiedDropdown(index: number): boolean {
    return this.modifiedDropdownIndices.has(index);
  }

  isValid(index: number): boolean {
    return true;
    return this.validIndices.has(index);
  }

  isInvalid(index: number): boolean {
    return false;
    return this.invalidIndices.has(index);
  }

  isDuplicate(index: number): boolean {
    return this.duplicateIndices.has(index);
  }

  markTextAsModified(index: number): void {
    if (this.myForm.get(`newName_${index}`).value !== this.data.excelInfoes[index].key) {
      this.modifiedTextIndices.add(index);
      this.validIndices.delete(index);
      this.invalidIndices.delete(index);
    } else {
      this.modifiedTextIndices.delete(index);
    }
  }
  markDropdownAsModified(index: number): void {
    if (this.myForm.get(`newValue_${index}`).value !== this.data.excelInfoes[index].value) {
      this.modifiedDropdownIndices.add(index);
    } else {
      this.modifiedDropdownIndices.delete(index);
    }
  }
  validateField(index: number): void {
    const newName = this.myForm.get(`newName_${index}`).value;
    const isValidName = this.validateInput(newName);
    this.checkForDuplicates();
  
    if (isValidName && !this.isDuplicate(index)) {
      this.validIndices.add(index);
      this.invalidIndices.delete(index);
      this.duplicateIndices.delete(index); // Remove from duplicates if it's valid now
    } else {
      this.invalidIndices.add(index);
      if (this.isDuplicate(index)) {
        this.duplicateIndices.add(index);
      }
      this.validIndices.delete(index);
    }
  }  
  resetField(index: number): void {
    this.myForm.get(`newName_${index}`).setValue(this.data.excelInfoes[index].key);
    this.myForm.get(`newValue_${index}`).setValue(this.data.excelInfoes[index].value);
    this.modifiedTextIndices.delete(index);
    this.modifiedDropdownIndices.delete(index);
    this.validIndices.delete(index);
    this.invalidIndices.delete(index);
    this.duplicateIndices.delete(index);
    this.checkForDuplicates(); // Re-check duplicates after resetting
  }
  validateInput(value: string): boolean {
    const regex = /^[a-zA-Z_][a-zA-Z0-9_]*$/; // Only English letters, digits, and underscores, must start with a letter or underscore
    return regex.test(value);
  }
  checkForDuplicates(): void {
    const valueCounts = new Map<string, number>();
  
    this.duplicateIndices.clear();
  
    this.data.excelInfoes.forEach((item, index) => {
      const newName = this.myForm.get(`newName_${index}`).value;
  
      if (valueCounts.has(newName)) {
        valueCounts.set(newName, valueCounts.get(newName) + 1);
      } else {
        valueCounts.set(newName, 1);
      }
    });  
    this.data.excelInfoes.forEach((item, index) => {
      const newName = this.myForm.get(`newName_${index}`).value;
      if (valueCounts.get(newName) > 1) {
        this.duplicateIndices.add(index);
      } else {
        this.duplicateIndices.delete(index);
      }
    });
  }  
  saveChanges(): any[] {
    const editedColumns = this.getEditedColumns();

    if (/*this.invalidIndices.size > 0 || */this.duplicateIndices.size > 0) {
      console.log('Some columns have invalid or duplicate names.');
      this.invalidIndices.forEach(index => {
        console.log(`Invalid Column: ${editedColumns[index].key}`);
      });
      this.duplicateIndices.forEach(index => {
        console.log(`Duplicate Column: ${editedColumns[index].key}`);
      });
      return null;
    } else {
      console.log('Edited Columns:', editedColumns);
      return editedColumns;
    }
  }
}
