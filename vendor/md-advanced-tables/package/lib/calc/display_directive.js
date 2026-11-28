"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DisplayDirective = exports.DefaultFormatter = void 0;
const ast_utils_1 = require("./ast_utils");
class DefaultFormatter {
    constructor() {
        this.format = (num) => {
            if (typeof num === 'string') {
                return num;
            }
            return num.toString();
        };
    }
}
exports.DefaultFormatter = DefaultFormatter;
class DisplayDirective {
    constructor(ast) {
        this.format = (num) => {
            const parsed = typeof num === 'string' ? parseFloat(num) : num;
            if (this.displayAsDatetime) {
                // Seriously, there's no date formatting functionality in Javascript?
                const date = new Date(parsed);
                const pad = (v) => `0${v}`.slice(-2);
                const y = date.getFullYear();
                const mo = pad(date.getMonth() + 1);
                const d = pad(date.getDate());
                const h = pad(date.getHours());
                const min = pad(date.getMinutes());
                return `${y}-${mo}-${d} ${h}:${min}`;
            }
            if (this.displayAsHourMinute) {
                let sign = parsed < 0 ? '-' : '';
                const minutes = Math.floor(Math.abs(parsed) / 60000);
                const pad = (v) => `0${v}`.slice(-2);
                const h = pad(Math.floor(minutes / 60));
                const m = pad(minutes % 60);
                return `${sign}${h}:${m}`;
            }
            return parsed.toFixed(this.decimalLength);
        };
        let typeError = (0, ast_utils_1.checkType)(ast, 'display_directive');
        if (typeError) {
            throw typeError;
        }
        let lengthError = (0, ast_utils_1.checkChildLength)(ast, 1);
        if (lengthError) {
            throw lengthError;
        }
        const displayDirectiveOption = ast.children[0];
        typeError = (0, ast_utils_1.checkType)(displayDirectiveOption, 'display_directive_option');
        if (typeError) {
            throw typeError;
        }
        lengthError = (0, ast_utils_1.checkChildLength)(displayDirectiveOption, 1);
        if (lengthError) {
            throw lengthError;
        }
        const formattingDirective = displayDirectiveOption.children[0];
        typeError = (0, ast_utils_1.checkType)(formattingDirective, 'formatting_directive', 'datetime_directive', 'hourminute_directive');
        if (typeError) {
            throw typeError;
        }
        this.displayAsDatetime = formattingDirective.type === 'datetime_directive';
        this.displayAsHourMinute =
            formattingDirective.type === 'hourminute_directive';
        if (this.displayAsDatetime || this.displayAsHourMinute) {
            this.decimalLength = -1;
            return;
        }
        lengthError = (0, ast_utils_1.checkChildLength)(formattingDirective, 1);
        if (lengthError) {
            throw lengthError;
        }
        const formattingDirectiveLength = formattingDirective.children[0];
        typeError = (0, ast_utils_1.checkType)(formattingDirectiveLength, 'int');
        if (typeError) {
            throw typeError;
        }
        this.decimalLength = parseInt(formattingDirectiveLength.text);
    }
}
exports.DisplayDirective = DisplayDirective;
