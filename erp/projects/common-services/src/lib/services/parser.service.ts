
import { Injectable } from '@angular/core';
import { IDBCoreTablesService } from './idbCoreTables-service';
import { IUserDetail } from '../models/profile.models';
import { toJalaliPipe } from '../pipes/to-jalali.pipe';

@Injectable()
export class ParserService {
    profile: IUserDetail;
    companyId: string;
    fiscalyear: string;

    constructor(
        private _idb: IDBCoreTablesService,
        private _dataPipe: toJalaliPipe
    ) {
        this.loadProfile();
    }

    private async loadProfile() {
        let profileInfo = await this._idb.readObjectData('Profile') as any;
        if (profileInfo.length > 0) {
            this.profile = JSON.parse(profileInfo[0].jsonData)
        }
    }
    private loadLocalVariables() {
        this.companyId = window.localStorage.getItem('company');
        this.fiscalyear = window.localStorage.getItem('fiscalYear');
    }

    parseString(phrase: string, data: any) {
        let regex = /@profile\.([a-zA-Z0-9]+)/gu;
        let resultRegex = [...phrase.matchAll(regex)];
        let resultPhrase = phrase;

        //...............................................................handle profile values[begin].......................................................
        for (let i = resultRegex.length - 1; i > -1; i--) {
            let item = resultRegex[i];
            let stringPart = phrase.substring(item.index, item.index + item[0].length);
            let replacement = this.profile[stringPart.substring('@profile.'.length)];
            resultPhrase = `${resultPhrase.substring(0, item.index)}${replacement}${resultPhrase.substring(item.index + item[0].length)}`;
        }

        //...............................................................handle today [start]................................................................
        let regex2 = /@today([+-]\d+)/gu; // Modified regex to capture the number of days
        let resultRegex2 = [...phrase.matchAll(regex2)];

        if (resultRegex2.length > 0) {
            let today = new Date();
            let match = resultRegex2[0];  // Assuming only one @today is present
            let daysToAdd = parseInt(match[1]); // Extract the number of days from the capturing group

            today.setDate(today.getDate() + daysToAdd);

            resultPhrase = this._dataPipe.transform(`${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${(today.getDate()).toString().padStart(2, '0')}`);
        }
        else {
            let regex2 = /@today/gu;
            let resultRegex2 = [...phrase.matchAll(regex2)];
            if (resultRegex2.length > 0) {
                let today = new Date();
                resultPhrase = this._dataPipe.transform(`${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${(today.getDate()).toString().padStart(2, '0')}`);
            }
        }
        //...............................................................handle today [end]..................................................................
        //...............................................................handle gregorian today [start]................................................................
        let regex2_2 = /@gtoday([+-]\d+)/gu; // Modified regex to capture the number of days
        let resultRegex2_2 = [...phrase.matchAll(regex2_2)];

        if (resultRegex2_2.length > 0) {
            let today = new Date();
            let match = resultRegex2_2[0];  // Assuming only one @today is present
            let daysToAdd = parseInt(match[1]); // Extract the number of days from the capturing group

            today.setDate(today.getDate() + daysToAdd);

            resultPhrase = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${(today.getDate()).toString().padStart(2, '0')}`;
        }
        else {
            let regex2_2 = /@gtoday/gu;
            let resultRegex2_2 = [...phrase.matchAll(regex2_2)];
            if (resultRegex2_2.length > 0) {
                let today = new Date();
                resultPhrase = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${(today.getDate()).toString().padStart(2, '0')}`;
            }
        }
        //...............................................................handle gregorian today [end]..................................................................

        //...............................................................handle company [start]................................................................
        let regex3 = /@company/gu;
        let resultRegex3 = [...phrase.matchAll(regex3)];
        if (resultRegex3.length > 0) {
            this.loadLocalVariables();
            resultPhrase = this.companyId;
        }
        //...............................................................handle company [end]................................................................

        //...............................................................handle fiscal year [start]................................................................
        let regex4 = /@fiscalYear/gu;
        let resultRegex4 = [...phrase.matchAll(regex4)];
        if (resultRegex4.length > 0) {
            this.loadLocalVariables();
            resultPhrase = this.fiscalyear;
        }
        //...............................................................handle fiscal year [end]................................................................
        return resultPhrase;
    }
}