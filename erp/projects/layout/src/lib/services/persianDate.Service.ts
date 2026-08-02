import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PersianDateService {
  
  private persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ];

  private persianWeekdays = [
    'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'
  ];

  // Convert Gregorian to Persian date
  gregorianToPersian(date: Date): { year: number, month: number, day: number } {
    const gYear = date.getFullYear();
    const gMonth = date.getMonth() + 1;
    const gDay = date.getDate();

    const gy = gYear - 1600;
    const gm = gMonth - 1;
    const gd = gDay - 1;

    let gDayNo = 365 * gy + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400);
    
    for (let i = 0; i < gm; i++) {
      gDayNo += this.gregorianMonthDays(i, gy + 1600);
    }
    
    gDayNo += gd;

    let jDayNo = gDayNo - 79;
    const jNp = Math.floor(jDayNo / 12053);
    jDayNo = jDayNo % 12053;
    
    let jy = 979 + 33 * jNp + 4 * Math.floor(jDayNo / 1461);
    jDayNo %= 1461;

    if (jDayNo >= 366) {
      jy += Math.floor((jDayNo - 1) / 365);
      jDayNo = (jDayNo - 1) % 365;
    }

    let jm =0, jd=0;
    for (let i = 0; i < 11 && jDayNo >= this.persianMonthDays(i, jy); i++) {
      jDayNo -= this.persianMonthDays(i, jy);
      jm = i + 1;
    }
    jm = jm! + 1;
    jd = jDayNo + 1;

    return { year: jy, month: jm, day: jd };
  }

  private gregorianMonthDays(month: number, year: number): number {
    const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month === 1 && this.isGregorianLeap(year)) {
      return 29;
    }
    return monthDays[month];
  }

  private persianMonthDays(month: number, year: number): number {
    if (month <= 5) return 31;
    if (month <= 10) return 30;
    if (this.isPersianLeap(year)) return 30;
    return 29;
  }

  private isGregorianLeap(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  private isPersianLeap(year: number): boolean {
    return (((year - 474) % 2820) + 38) * 682 % 2816 < 682;
  }

  // Get formatted Persian date string
  getFormattedPersianDate(date?: Date): string {
    const targetDate = date || new Date();
    const persianDate = this.gregorianToPersian(targetDate);
    const weekdayIndex = targetDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Convert Sunday (0) to Saturday (6) for Persian weekdays
    let persianWeekdayIndex = weekdayIndex + 1;
    if (persianWeekdayIndex >= 7) persianWeekdayIndex = 0;
    
    const weekday = this.persianWeekdays[persianWeekdayIndex];
    const month = this.persianMonths[persianDate.month - 1];
    
    return `${weekday} ${persianDate.day} ${month} ${persianDate.year}`;
  }
}