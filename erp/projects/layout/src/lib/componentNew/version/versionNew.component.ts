import { Component, OnInit } from '@angular/core';
import { globalization, LanguageService, SettingsService } from 'common-services';

@Component({
  selector: 'versionNew',
  standalone: false,
  templateUrl: './versionNew.component.html',
  styleUrl: './versionNew.component.scss'
})
export class VersionNewComponent implements OnInit {
  g = globalization;
  version: string = '0.0.0';
  constructor(
    private _settings: SettingsService,
    public _Language: LanguageService,
  ) { }
  async ngOnInit() {
    let settings = await this._settings.getSettings()
    this.version = settings.appVersion;
  }
}
