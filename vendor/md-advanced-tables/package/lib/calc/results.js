"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Value = exports.Arity = exports.FloatOrMilliseconds = void 0;
const decimal_js_1 = __importDefault(require("decimal.js"));
const lodash_1 = require("lodash");
const datetimeRe = new RegExp('[1-9][0-9]{3}-[01][0-9]-[0-3][0-9][T ][0-2][0-9]:[0-5][0-9]');
const durationRe = new RegExp('^-?[0-9]+:[0-5][0-9]');
const FloatOrMilliseconds = (value) => {
    const v = value.trim();
    if (v === '') {
        return new decimal_js_1.default(0);
    }
    if (datetimeRe.test(v)) {
        return new decimal_js_1.default(new Date(v).valueOf());
    }
    if (durationRe.test(v)) {
        const neg = v.charAt(0) == '-';
        const w = v.slice(neg ? 1 : 0);
        const minutes = parseInt(w.slice(0, -3)) * 60 + parseInt(w.slice(-2));
        return new decimal_js_1.default((neg ? -1 : 1) * minutes * 60000);
    }
    const decimalValue = new decimal_js_1.default(v);
    return decimalValue.isNaN() ? new decimal_js_1.default(0) : decimalValue;
};
exports.FloatOrMilliseconds = FloatOrMilliseconds;
class Arity {
    constructor(rows, columns) {
        this.isRow = () => this.rows > 1 && this.cols === 1;
        this.isColumn = () => this.rows === 1 && this.cols > 1;
        this.isCell = () => this.rows === 1 && this.cols === 1;
        this.rows = rows;
        this.cols = columns;
    }
}
exports.Arity = Arity;
class Value {
    constructor(val) {
        this.get = (row, column) => this.val[row][column];
        this.getAsNumber = (row, column) => {
            const value = this.get(row, column);
            return (0, exports.FloatOrMilliseconds)(value);
        };
        /**
         * getArity returns the dimensions of the contained value, in rows and columns
         */
        this.getArity = () => {
            const maxCols = this.val.reduce((max, currentRow) => Math.max(max, currentRow.length), 0);
            return new Arity(this.val.length, maxCols);
        };
        this.toString = () => {
            if (this.getArity().isCell()) {
                return this.get(0, 0);
            }
            return `[${(0, lodash_1.flatten)(this.val)
                .map((val) => val.trim())
                .filter((val) => val !== '')
                .join(', ')}]`;
        };
        this.val = val;
    }
}
exports.Value = Value;
