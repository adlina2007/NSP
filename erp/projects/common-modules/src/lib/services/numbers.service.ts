

import { Injectable } from '@angular/core';

@Injectable()
export class NumbersService {
    private stringifyParameters = {
        delimiter: " و ", zero: "صفر", negative: "منفی "
        , letters: [["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"]
            , ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده", "بیست"]
            , ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"]
            , ["", "یکصد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"]
            , ["", " هزار", " میلیون", " میلیارد", " بیلیون", " بیلیارد", " تریلیون", " تریلیارد", " کوآدریلیون", " کادریلیارد", " کوینتیلیون"
            , " کوانتینیارد", " سکستیلیون", " سکستیلیارد", " سپتیلیون", " سپتیلیارد", " اکتیلیون", " اکتیلیارد", " نانیلیون", " نانیلیارد", " دسیلیون", " دسیلیارد"
        ]]
        , decimalSuffixes: ["", "دهم", "صدم", "هزارم", "ده‌هزارم", "صد‌هزارم", "میلیونوم", "ده‌میلیونوم", "صدمیلیونوم", "میلیاردم", "ده‌میلیاردم", "صد‌‌میلیاردم"]
    };
    constructor() { }

    private prepareNumber(e) {
        var t = e;
        return "number" == typeof t && (t = t.toString())
            , t.length % 3 == 1 ? t = "00".concat(t)
                : t.length % 3 == 2 && (t = "0".concat(t))
            , t.replace(/\d{3}(?=\d)/g, "$&*").split("*")
    }
    private tinyNumToWord (e) { 
        if (0 === parseInt(e, 0)) 
            return ""; var t = parseInt(e, 0); 
        if (t < 10) 
            return this.stringifyParameters.letters[0][t]; 
        if (t <= 20) 
            return this.stringifyParameters.letters[1][t - 10]; 
        if (t < 100) { 
            var r = t % 10, n = (t - r) / 10; 
            return r > 0 ? this.stringifyParameters.letters[2][n] 
                + this.stringifyParameters.delimiter + this.stringifyParameters.letters[0][r] 
                : this.stringifyParameters.letters[2][n] 
        } 
        var i = t % 10
            , u = (t - t % 100) / 100, s = (t - (100 * u + i)) / 10
            , a = [this.stringifyParameters.letters[3][u]]
            , o = 10 * s + i; 
        return 0 === o ? a.join(this.stringifyParameters.delimiter) 
            : (o < 10 ? a.push(this.stringifyParameters.letters[0][o]) 
            : o <= 20 ? a.push(this.stringifyParameters.letters[1][o - 10]) 
            : (a.push(this.stringifyParameters.letters[2][s]), i > 0 && a.push(this.stringifyParameters.letters[0][i]))
            , a.join(this.stringifyParameters.delimiter)) 
    }
    private convertDecimalPart (e) { 
        return "" === (e = e.replace(/0*$/, "")) ? "" 
            : (e.length > 11 && (e = e.substr(0, 11)), " ممیز " + this.num2persian(e) + " " + this.stringifyParameters.decimalSuffixes[e.length]) 
    }
    //...................................................................................
    num2persian (e) { 
        //console.log('number to transform --> ', e)
        e = e.toString().replace(/[^0-9.-]/g, ""); 
        var t = !1, r = parseFloat(e); if (isNaN(r)) return this.stringifyParameters.zero; 
        if (0 === r) return this.stringifyParameters.zero; r < 0 && (t = !0, e = e.replace(/-/g, "")); 
        var n = "", i = e, u = e.indexOf("."); 
        if (u > -1 && (i = e.substring(0, u), n = e.substring(u + 1, e.length)), i.length > 66) 
            return "خارج از محدوده"; 
        for (var s = this.prepareNumber(i), a = [], o = 0; o < s.length; o += 1) { 
            var l = this.tinyNumToWord(s[o]); "" !== l && a.push(l + this.stringifyParameters.letters[4][s.length - (o + 1)]) 
        } 
        return n.length > 0 && (n = this.convertDecimalPart(n)), (t ? this.stringifyParameters.negative : "") + a.join(this.stringifyParameters.delimiter) + n 
    }
    moneyFormat(value: string) {
        if (!value) {
            return '';
        }
        if (!value['replaceAll']) {
            value = value.toString();
        }
        let result = value.replaceAll(',', '');
        result = Number(result).toLocaleString('en-US');

        return result;
    }


}