import { Component, EventEmitter, Output } from '@angular/core';
import moment from 'jalali-moment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { globalization, LanguageService } from 'common-services';
import { toJalaliPipe } from 'common-modules';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'cron-expression-picker',
  templateUrl: './cron-expression-picker.component.html',
  styleUrls: ['./cron-expression-picker.component.scss'],
    standalone: false
})
export class CronExpressionPickerComponent {
  cronForm: FormGroup;
  cronExpression: string = '';
  g = globalization;
lang: string = 'en';
  @Output() cronExpressionChange = new EventEmitter<string>();

  constructor(private fb: FormBuilder, public _language: LanguageService ) {
    this.cronForm = this.fb.group({
      jalaliDateTime: '',
      cycle: 'no-cycle'
    });

    // Subscribe to form value changes to generate cron expression on every change
    this.cronForm.valueChanges.subscribe(() => this.generateCronExpression());
    this.applySettings();
  }
 applySettings() {
    if (window.localStorage.getItem('language')) {
      this.lang = window.localStorage.getItem('language');
    }
  }
  generateCronExpression() {
    const jalaliDateTime = this.cronForm.get('jalaliDateTime')?.value;
    const cycle = this.cronForm.get('cycle')?.value;

    // Convert Jalali date to Gregorian
    const gregorianDateTime = moment(jalaliDateTime, 'jYYYY/jMM/jDD HH:mm').format('YYYY-MM-DD HH:mm:ss');
    const dateTimeParts = gregorianDateTime.split(' ');
    const dateParts = dateTimeParts[0].split('-');
    const timeParts = dateTimeParts[1].split(':');
    const year = dateParts[0];
    const month = dateParts[1];
    const day = dateParts[2];
    const hours = timeParts[0];
    const minutes = timeParts[1];
    const seconds = timeParts[2];

    // Get current datetime
    const now = moment();
    const userTime = moment(gregorianDateTime, 'YYYY-MM-DD HH:mm:ss');

    if (cycle === 'no-cycle') {
      this.cronExpression = `0 ${minutes} ${hours} ${day} ${month} ? ${year}`;
    } else {
      switch (cycle) {
        case 'minly':  // Run every minute AFTER user input datetime
          if (userTime.isAfter(now)) {
            this.cronExpression = `0 ${minutes}-59 * * * ?`;
          } else {
            this.cronExpression = `0 * * * * ?`; // Start immediately if the input time is past
          }
          break;
        case 'hourly':  // Run every hour AFTER user input datetime
          if (userTime.isAfter(now)) {
            this.cronExpression = `0 ${minutes} ${hours}-23 * * ?`;
          } else {
            this.cronExpression = `0 ${minutes} * * * ?`; // Start immediately if the input time is past
          }
          break;
        case 'daily':
          this.cronExpression = `0 ${minutes} ${hours} * * ?`;
          break;
        case 'weekly':
          this.cronExpression = `0 ${minutes} ${hours} ? * 0`;
          break;
        case 'monthly':
          this.cronExpression = `0 ${minutes} ${hours} 1 * ?`;
          break;
        case 'yearly':
          this.cronExpression = `0 ${minutes} ${hours} ${day} ${month} ?`;
          break;
        default:
          this.cronExpression = '';
      }
    }

    // Emit the cron expression to the parent component
    this.cronExpressionChange.emit(this.cronExpression);

    // Log to console whenever cronExpression changes
  }

}
