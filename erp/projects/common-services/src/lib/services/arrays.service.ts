
import { Injectable } from '@angular/core';

@Injectable()
export class ArraysService {
    constructor() { }

    getDistinctByField<T>(array: T[], field: keyof T): T[] {
        const uniqueValues = new Set();
        return array.filter(item => {
            const value = item[field];
            if (uniqueValues.has(value)) {
                return false;
            } else {
                uniqueValues.add(value);
                return true;
            }
        });
    }
    groupBy(array: any[], key: string) {
        return array.reduce((acc, currentValue) => {
            //  
            let groupKey = currentValue[key];
            if (!acc[groupKey]) {
                acc[groupKey] = [];
            }
            acc[groupKey].push(currentValue);
            return acc;
        }, {});
    }
    toHirarchy(array: any[], id: string, parentId: string) {
        let map = array.reduce((acc, node) => {
            node.items = [];
            acc[node[id]] = node;
            return acc;
        }, {});

        return Object.values(map)
            .map(node => {
                if (node[parentId]) {
                    map[node[parentId]].items.push(node);
                }
                return node;
            })
            .filter(node => node[parentId] === null);
    }
    moveItem(array, fromIndex, toIndex) {
        if (fromIndex < 0 || fromIndex >= array.length || toIndex < 0 || toIndex >= array.length) {
            console.error('Index out of bounds');
            return array;
        }
        let item = array.splice(fromIndex, 1)[0];
        array.splice(toIndex, 0, item);
        return array;
    }
    getMaxLength(array: any[], name: string) {
        let names = array.map(a => a[name]);
        let max = name.length;
        for (const item of names) {
            max = Math.max(max, !item ? 0 : item.toString().length);
        }
        return max;
    }
    getMaxValue(array: any[], name: string) {
        let items = array.map(a => a[name]);
        let max = name.length;
        for (const item of items) {
            max = Math.max(max, !item ? 0 : item);
        }
        return max;
    }
    sort(array: any[], sortItem: { key: string, value: string }) {
        const { key, value } = sortItem; const direction = value === 'ascend' ? 1 : -1; return [...array].sort((a: any, b: any) => {
            const valA = a[key]; const valB = b[key]; 
            // Handle null / undefined 
            if (valA == null && valB == null) return 0; 
            if (valA == null) return -1 * direction; 
            if (valB == null) return 1 * direction; 
            // Numbers 
            if (typeof valA === 'number' && typeof valB === 'number') { return (valA - valB) * direction; } 
            // Dates 
            if (valA instanceof Date && valB instanceof Date) { return (valA.getTime() - valB.getTime()) * direction; } 
            // Booleans 
            if (typeof valA === 'boolean' && typeof valB === 'boolean') { return (Number(valA) - Number(valB)) * direction; } 
            // Fallback: compare as strings 
            return String(valA).localeCompare(String(valB)) * direction;
        });
    }
}