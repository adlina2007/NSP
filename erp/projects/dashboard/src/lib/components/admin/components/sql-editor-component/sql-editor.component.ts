import { Component, EventEmitter, Input, input, OnInit, Output, ViewEncapsulation } from '@angular/core';
import * as monaco from 'monaco-editor';
import { ResourcesService } from '../../../../services/resources.service';
import { ApiMethods } from 'common-services';
import { ISqlCompletionItem } from '../../../../models/sqlCompletionItem';

@Component({
  selector: 'sql-editor',
  templateUrl: './sql-editor.component.html',
  styleUrls: ['./sql-editor.component.scss'],
  standalone: false
})

export class SqlEditorComponent implements OnInit {
  @Input() sqlDbConnectionId: number;
  @Input() initialQuery: string = 'SELECT * FROM dbo.';
  @Output() queryChange = new EventEmitter<string>();
  monaco: any = {};

  private editorInstance: any;
  query: string = '';

  constructor(
    private resourcesService: ResourcesService) { }

  ngOnInit() {
    const editorContainer = document.getElementById('monaco-editor');

    import('monaco-editor').then(m => {
      this.monaco = m;
      this.editorInstance = this.monaco.editor.IStandaloneCodeEditor;

      if (editorContainer) {
        // Register SQL language
        this.monaco.languages.register({ id: 'sql' });

        // Fetch SQL objects and register completion provider
        this.getSqlObjects();

        // Create the Monaco editor instance
        this.editorInstance = this.monaco.editor.create(editorContainer, {
          value: this.initialQuery,
          language: 'sql', // Set the registered SQL language
          theme: 'vs-dark', // Apply dark theme
          // automaticLayout: true,
        });

        // Bind content changes to the variable
        this.editorInstance.onDidChangeModelContent(() => {
          this.query = this.editorInstance?.getValue() || '';
          this.queryChange.emit(this.query)
        });
      } else {
        console.error('Monaco Editor container not found!');
      }
    });
  }

  async getSqlObjects() {
    let resp = await this.resourcesService.request({
      action: this.resourcesService.actions.databaseObjects,
      method: ApiMethods.post,
      body: {
        sqlDbConnectionInfoId: this.sqlDbConnectionId // sqlid
      }
    });
    if (resp.succeed) {
      const customCompletions: ISqlCompletionItem[] = resp.data.map((obj: { objectName: string; objectType: string }) => {
        let kind = this.monaco.languages.CompletionItemKind.Text; // Default kind

        // Set the kind based on the type of object
        switch (obj.objectType) {
          case 'Table':
            kind = this.monaco.languages.CompletionItemKind.Class;
            break;
          case 'View':
            kind = this.monaco.languages.CompletionItemKind.Interface;
            break;
          case 'Stored Procedure':
            kind = this.monaco.languages.CompletionItemKind.Function;
            break;
        }

        return {
          label: obj.objectName,
          insertText: obj.objectName,
          kind: kind,
          detail: obj.objectType
        };
      });

      console.log(customCompletions);
      // Register completions with Monaco
      this.registerSqlCompletionProvider(customCompletions);
    } else {
      console.error('Failed to fetch SQL objects:', resp.message);
    }
  }

  /**
   * Registers an SQL completion provider for Monaco Editor.
   * It includes a comprehensive list of SQL Server keywords plus optional custom completions.
   *
   * @param customItems Optional array of custom SQL completion items (for schemas, tables, views, etc.)
   */
  registerSqlCompletionProvider(customItems: ISqlCompletionItem[] = []): void {
    // Comprehensive list of SQL Server reserved keywords.
    const sqlServerKeywords: ISqlCompletionItem[] = [
      { label: "ADD", insertText: "ADD ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "EXTERNAL", insertText: "EXTERNAL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PROCEDURE", insertText: "PROCEDURE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ALL", insertText: "ALL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FETCH", insertText: "FETCH ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PUBLIC", insertText: "PUBLIC ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ALTER", insertText: "ALTER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FILE", insertText: "FILE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RAISERROR", insertText: "RAISERROR ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "AND", insertText: "AND ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FILLFACTOR", insertText: "FILLFACTOR ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "READ", insertText: "READ ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ANY", insertText: "ANY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FOR", insertText: "FOR ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "READTEXT", insertText: "READTEXT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "AS", insertText: "AS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FOREIGN", insertText: "FOREIGN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RECONFIGURE", insertText: "RECONFIGURE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ASC", insertText: "ASC ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FREETEXT", insertText: "FREETEXT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "REFERENCES", insertText: "REFERENCES ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "AUTHORIZATION", insertText: "AUTHORIZATION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FREETEXTTABLE", insertText: "FREETEXTTABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "REPLICATION", insertText: "REPLICATION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BACKUP", insertText: "BACKUP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FROM", insertText: "FROM ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RESTORE", insertText: "RESTORE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BEGIN", insertText: "BEGIN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FULL", insertText: "FULL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RESTRICT", insertText: "RESTRICT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BETWEEN", insertText: "BETWEEN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "FUNCTION", insertText: "FUNCTION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RETURN", insertText: "RETURN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BREAK", insertText: "BREAK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "GOTO", insertText: "GOTO ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "REVERT", insertText: "REVERT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BROWSE", insertText: "BROWSE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "GRANT", insertText: "GRANT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "REVOKE", insertText: "REVOKE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BULK", insertText: "BULK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "GROUP", insertText: "GROUP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RIGHT", insertText: "RIGHT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "BY", insertText: "BY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "HAVING", insertText: "HAVING ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ROLLBACK", insertText: "ROLLBACK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CASCADE", insertText: "CASCADE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "HOLDLOCK", insertText: "HOLDLOCK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ROWCOUNT", insertText: "ROWCOUNT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CASE", insertText: "CASE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IDENTITY", insertText: "IDENTITY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ROWGUIDCOL", insertText: "ROWGUIDCOL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CHECK", insertText: "CHECK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IDENTITY_INSERT", insertText: "IDENTITY_INSERT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "RULE", insertText: "RULE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CHECKPOINT", insertText: "CHECKPOINT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IDENTITYCOL", insertText: "IDENTITYCOL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SAVE", insertText: "SAVE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CLOSE", insertText: "CLOSE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IF", insertText: "IF ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SCHEMA", insertText: "SCHEMA ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CLUSTERED", insertText: "CLUSTERED ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IN", insertText: "IN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SECURITYAUDIT", insertText: "SECURITYAUDIT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "COALESCE", insertText: "COALESCE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "INDEX", insertText: "INDEX ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SELECT", insertText: "SELECT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "COLLATE", insertText: "COLLATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "INNER", insertText: "INNER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SEMANTICKEYPHRASETABLE", insertText: "SEMANTICKEYPHRASETABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "COLUMN", insertText: "COLUMN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "INSERT", insertText: "INSERT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SEMANTICSIMILARITYDETAILSTABLE", insertText: "SEMANTICSIMILARITYDETAILSTABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "COMMIT", insertText: "COMMIT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "INTERSECT", insertText: "INTERSECT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SEMANTICSIMILARITYTABLE", insertText: "SEMANTICSIMILARITYTABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "COMPUTE", insertText: "COMPUTE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "INTO", insertText: "INTO ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SESSION_USER", insertText: "SESSION_USER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CONSTRAINT", insertText: "CONSTRAINT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "IS", insertText: "IS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SET", insertText: "SET ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CONTAINS", insertText: "CONTAINS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "JOIN", insertText: "JOIN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SETUSER", insertText: "SETUSER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CONTAINSTABLE", insertText: "CONTAINSTABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "KEY", insertText: "KEY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SHUTDOWN", insertText: "SHUTDOWN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CONTINUE", insertText: "CONTINUE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "KILL", insertText: "KILL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SOME", insertText: "SOME ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CONVERT", insertText: "CONVERT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "LEFT", insertText: "LEFT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "STATISTICS", insertText: "STATISTICS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CREATE", insertText: "CREATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "LIKE", insertText: "LIKE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "SYSTEM_USER", insertText: "SYSTEM_USER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CROSS", insertText: "CROSS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "LINENO", insertText: "LINENO ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TABLE", insertText: "TABLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURRENT", insertText: "CURRENT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "LOAD", insertText: "LOAD ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TABLESAMPLE", insertText: "TABLESAMPLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURRENT_DATE", insertText: "CURRENT_DATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "MERGE", insertText: "MERGE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TEXTSIZE", insertText: "TEXTSIZE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURRENT_TIME", insertText: "CURRENT_TIME ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NATIONAL", insertText: "NATIONAL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "THEN", insertText: "THEN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURRENT_TIMESTAMP", insertText: "CURRENT_TIMESTAMP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NOCHECK", insertText: "NOCHECK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TO", insertText: "TO ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURRENT_USER", insertText: "CURRENT_USER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NONCLUSTERED", insertText: "NONCLUSTERED ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TOP", insertText: "TOP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "CURSOR", insertText: "CURSOR ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NOT", insertText: "NOT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TRAN", insertText: "TRAN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DATABASE", insertText: "DATABASE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NULL", insertText: "NULL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TRANSACTION", insertText: "TRANSACTION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DBCC", insertText: "DBCC ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "NULLIF", insertText: "NULLIF ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TRIGGER", insertText: "TRIGGER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DEALLOCATE", insertText: "DEALLOCATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OF", insertText: "OF ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TRUNCATE", insertText: "TRUNCATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DECLARE", insertText: "DECLARE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OFF", insertText: "OFF ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TRY_CONVERT", insertText: "TRY_CONVERT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DEFAULT", insertText: "DEFAULT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OFFSETS", insertText: "OFFSETS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "TSEQUAL", insertText: "TSEQUAL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DELETE", insertText: "DELETE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ON", insertText: "ON ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "UNION", insertText: "UNION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DENY", insertText: "DENY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPEN", insertText: "OPEN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "UNIQUE", insertText: "UNIQUE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DESC", insertText: "DESC ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPENDATASOURCE", insertText: "OPENDATASOURCE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "UPDATE", insertText: "UPDATE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DISK", insertText: "DISK ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPENQUERY", insertText: "OPENQUERY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "UPDATETEXT", insertText: "UPDATETEXT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DISTINCT", insertText: "DISTINCT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPENROWSET", insertText: "OPENROWSET ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "USE", insertText: "USE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DISTRIBUTED", insertText: "DISTRIBUTED ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPENXML", insertText: "OPENXML ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "USER", insertText: "USER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DOUBLE", insertText: "DOUBLE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OPTION", insertText: "OPTION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "VALUES", insertText: "VALUES ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "DUMP", insertText: "DUMP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ORDER", insertText: "ORDER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "VARYING", insertText: "VARYING ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ELSE", insertText: "ELSE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OUTER", insertText: "OUTER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "VIEW", insertText: "VIEW ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "END", insertText: "END ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "OVER", insertText: "OVER ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WAITFOR", insertText: "WAITFOR ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ERRLVL", insertText: "ERRLVL ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PERCENT", insertText: "PERCENT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WHEN", insertText: "WHEN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "ESCAPE", insertText: "ESCAPE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PIVOT", insertText: "PIVOT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WHERE", insertText: "WHERE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "EXCEPT", insertText: "EXCEPT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PLAN", insertText: "PLAN ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WHILE", insertText: "WHILE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "EXEC", insertText: "EXEC ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PRECISION", insertText: "PRECISION ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WITH", insertText: "WITH ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "EXECUTE", insertText: "EXECUTE ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PRIMARY", insertText: "PRIMARY ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WITHIN GROUP", insertText: "WITHIN GROUP ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "EXISTS", insertText: "EXISTS ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "PRINT", insertText: "PRINT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
      { label: "WRITETEXT", insertText: "WRITETEXT ", kind: this.monaco.languages.CompletionItemKind.Keyword, detail: "SQL Keyword" },
    ];

    // Merge SQL Server keywords with any

    // Combine the keyword completions with any custom items.
    const allItems: ISqlCompletionItem[] = [...sqlServerKeywords, ...customItems];

    // Register the completion provider for 'sql'
    this.monaco.languages.registerCompletionItemProvider('sql', {
      // Trigger suggestions on specific characters (adjust if needed)
      triggerCharacters: [' ', '.', '_'],
      provideCompletionItems: (model, position) => {
        // Determine the current word until the cursor position
        const wordInfo = model.getWordUntilPosition(position);
        const word = wordInfo.word;

        // Create a range that covers the current word (to be replaced on selection)
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: wordInfo.startColumn,
          endColumn: wordInfo.endColumn,
        };
        // Prepare suggestions with the computed range for auto insertion.
        const suggestions = allItems.map(item => ({
          label: item.label,
          kind: item.kind,
          insertText: item.insertText,
          detail: item.detail,
          range: range,
        }));
        // Filter suggestions to only include items whose label matches the current word (case-insensitive)
        const filteredSuggestions = suggestions.filter(suggestion =>
          suggestion.label.toLowerCase().startsWith(word.toLowerCase())
        );
        // If no word is found, optionally show all suggestions.
        return { suggestions: word ? filteredSuggestions : suggestions };
      },
    });
  }
}