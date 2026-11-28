import Decimal from 'decimal.js';
export declare const FloatOrMilliseconds: (value: string) => Decimal;
export declare class Arity {
    rows: number;
    cols: number;
    constructor(rows: number, columns: number);
    isRow: () => boolean;
    isColumn: () => boolean;
    isCell: () => boolean;
}
export declare class Value {
    readonly val: string[][];
    constructor(val: string[][]);
    get: (row: number, column: number) => string;
    getAsNumber: (row: number, column: number) => Decimal;
    /**
     * getArity returns the dimensions of the contained value, in rows and columns
     */
    getArity: () => Arity;
    toString: () => string;
}
