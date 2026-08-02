import { SimpleChange, SimpleChanges } from '@angular/core';

export function Watch(): PropertyDecorator {
  return (target: any, key: string | symbol) => {
    const privateKey = `__${String(key)}`;
    const changeFlagKey = `__${String(key)}_changed`;

    Object.defineProperty(target, key, {
      get: function () {
        return this[privateKey];
      },
      set: function (newValue) {
        const oldValue = this[privateKey];
        const isFirstChange = !this[changeFlagKey];
        this[changeFlagKey] = true;

        if (newValue !== oldValue) {
          this[privateKey] = newValue;

          if (typeof this.ngOnChanges === 'function') {
            const changes: SimpleChanges = {
              [key]: new SimpleChange(oldValue, newValue, isFirstChange)
            };
            this.ngOnChanges(changes);
          }
        }
      },
      enumerable: true,
      configurable: true
    });
  };
}