// relative-time.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'relativeTime', standalone: false
})
export class RelativeTimePipe implements PipeTransform {

  transform(value: string | Date | null | undefined): string {
    if (!value) return '';

    const now = new Date();
    const date = typeof value === 'string' ? new Date(value) : value;
    const diffMs = now.getTime() - date.getTime();

    if (diffMs < 0) {
      return 'چند لحظه پیش';
    }

    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = this.getMonthDiff(date, now);
    const diffYears = Math.floor(diffMonths / 12);

    // کمتر از 1 دقیقه
    if (diffSeconds < 60) {
      return 'چند لحظه پیش';
    }
    // کمتر از 60 دقیقه
    if (diffMinutes < 60) {
      return `${diffMinutes} دقیقه پیش`;
    }
    // کمتر از 24 ساعت
    if (diffHours < 24) {
      return `${diffHours} ساعت پیش`;
    }
    // دیروز
    if (diffDays === 1) {
      return 'دیروز';
    }
    // 2 تا 6 روز پیش
    if (diffDays < 7) {
      return `${diffDays} روز پیش`;
    }
    // 1 هفته
    if (diffDays < 14) {
      return 'یک هفته پیش';
    }
    // 2 تا 3 هفته
    if (diffWeeks < 4) {
      return `${diffWeeks} هفته پیش`;
    }
    // 1 ماه
    if (diffMonths === 1) {
      return 'یک ماه پیش';
    }
    // 2 تا 11 ماه
    if (diffMonths < 12) {
      return `${diffMonths} ماه پیش`;
    }
    // 1 سال
    if (diffYears === 1) {
      return 'یک سال پیش';
    }
    // بیشتر
    return `${diffYears} سال پیش`;
  }

  private getMonthDiff(date1: Date, date2: Date): number {
    let months = (date2.getFullYear() - date1.getFullYear()) * 12;
    months -= date1.getMonth();
    months += date2.getMonth();
    return months <= 0 ? 0 : months;
  }
}