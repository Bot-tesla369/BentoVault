"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Constant = void 0;
const neverthrow_1 = require("../neverthrow/neverthrow");
const ast_utils_1 = require("./ast_utils");
const results_1 = require("./results");
class Constant {
    constructor(ast, table) {
        const typeErr = (0, ast_utils_1.checkType)(ast, 'real', 'float');
        if (typeErr) {
            throw typeErr;
        }
        const multiplier = ast.text[0] === '-' ? -1 : 1;
        if (ast.type === 'real') {
            this.value = multiplier * parseInt(ast.children[0].text);
        }
        else {
            this.value =
                multiplier *
                    parseFloat(ast.children[0].text + '.' + ast.children[1].text);
        }
    }
    getValue(table, currentCell) {
        return (0, neverthrow_1.ok)(new results_1.Value([[this.value.toString()]]));
    }
}
exports.Constant = Constant;
