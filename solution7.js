import { init } from 'z3-solver';
import {Solution} from './solution.js';
import { GridPosition } from './utils.js';
import {lusolve, simplify, rationalize, parse, boolean, e} from 'mathjs'


class Equation {
    constructor(variable, expr, dependencies) {
        this.variable = variable;
        this.expr = rationalize(expr);
        this.dependencies = new Set(dependencies)
    }

    evaluate(context) {
        if (Array.from(this.dependencies).some(v => context[v] == undefined)) {
            return undefined;
        }
        return this.expr.evaluate(context)
    }

    toString() {
        return `${this.variable} = ${this.expr.toString()}` 
    }

    resolveDependency(variable, value) {
        if (this.variable == variable && this.dependencies.size > 0) {
            // we have something like X = A + B and X is solved so this can be writen now as => A = <value> - B
            this.variable = this.dependencies.keys().next().value
            this.expr = rationalize(simplify(`-1*(${this.expr.toString().replace(this.variable, -value)})`))
            this.dependencies.delete(this.variable);
            return;
        } 
        if (this.dependencies.has(value)) {
            this.expr = rationalize(simplify(this.expr.toString().replace(variable, value)))
            this.dependencies.delete(variable);
            return;
        }
    }

    isSame(other) {
        let shared = this.dependencies.intersection(other.dependencies);
        if (shared && shared.size == 1) {
            shared = shared.keys().next().value
            let v1 = Array.from(this.dependencies).filter(v => v != shared)[0]
            let v2 = Array.from(other.dependencies).filter(v => v != shared)[0]
            return this.expr.toString() == other.expr.toString().replace(v2, v1);
        }
        return false;
    }
}

class System {
    constructor(equations) {
        this.equations = equations;
        this.resolved = {};
        this.resolveKnown();        
    }

    resolveKnown() {
        let nSolved = 0;
        do {
            nSolved = 0;
            this.equations = this.equations.filter((e) => {
                const solved = e.evaluate(this.resolved)
                if (solved != undefined) {
                    this.resolved[e.variable] = solved
                    this.equations.forEach(e1 => e1 != e && e1.resolveDependency(e.variable, solved))
                    nSolved++;
                    return false;                    
                }
                return true;                                
            })
        } while (nSolved > 0)            
    }
    
}
export class Solution7 extends Solution {

    parseEquations(input) {
        const xEquations = [];
        const yEquations = [];
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            let match = /(?<node>.*) is (?<relative>.*) from (?<referece>.*)/.exec(line);
            if (match) {
                const coordinates = match.groups.relative.split(",").map(s => Number.parseInt(s));
                xEquations.push(new Equation(match.groups.node, `${match.groups.referece} + ${coordinates[0]}`, [match.groups.referece]))
                yEquations.push(new Equation(match.groups.node, `${match.groups.referece} + ${coordinates[1]}`, [match.groups.referece]))
                
            }
            match = /(?<node>.*) is at (?<position>.*)/.exec(line);
            if (match) {
                const coordinates = match.groups.position.split(",").map(s => Number.parseInt(s));
                xEquations.push(new Equation(match.groups.node, `${coordinates[0]}`, []))
                yEquations.push(new Equation(match.groups.node, `${coordinates[1]}`, []))
            }
            match = /(?<node>.*) is between (?<a>.*) and (?<b>.*)/.exec(line);
            if (match) {
                xEquations.push(new Equation(match.groups.node, `(0.5 * ${match.groups.a}) + (0.5 * ${match.groups.b})`, [match.groups.a, match.groups.b]))
                yEquations.push(new Equation(match.groups.node, `(0.5 * ${match.groups.a}) + (0.5 * ${match.groups.b})`, [match.groups.a, match.groups.b]))
            }

        });
        return [
            new System(xEquations),
            new System(yEquations)
        ];
    }


     /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {
        const [xEquations, yEquations] = this.parseEquations(input);
        const shovel = [
            xEquations.resolved["SHOVEL"],
            yEquations.resolved["SHOVEL"]
        ];
        return GridPosition.toString(shovel);
    }



    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    async solvePart2(input, data={}) {
        const { Context } = await init();        
        const text = input.toString('utf8').split("\n");
        const X = [
            await this.z3Solve(Context, text, 0),
            await this.z3Solve(Context, text, 1)
        ]
        return GridPosition.toString(X);
    }

    async z3Solve(Context, text, coordinate) {
        const { Solver, Real, Bool } = new Context('main');
        const variables = {};
        const solver = new Solver();
        const constraints = {};
        text.forEach((line, idx) => {
            if (!line.trim()) {
                return;
            }
            let match = /(?<node>.*) is (?<relative>.*) from (?<referece>.*)/.exec(line);
            if (match) {
                const coordinates = match.groups.relative.split(",").map(s => Number.parseInt(s));
                const node = match.groups.node;
                const reference = match.groups.referece;
                if (variables[node] == undefined) {
                    variables[node] = Real.const(node);
                }
                if (variables[reference] == undefined) {
                    variables[reference] = Real.const(reference);
                }
                constraints[`constraint_${idx}`] = {
                    name: `constraint_${idx}`,
                    id: idx,
                    description: line,
                    expression: variables[node].eq(variables[reference].add(coordinates[coordinate]))
                };
                return;

            }
            match = /(?<node>.*) is at (?<position>.*)/.exec(line);
            if (match) {
                const coordinates = match.groups.position.split(",").map(s => Number.parseInt(s));
                const node = match.groups.node;

                if (variables[node] == undefined) {
                    variables[node] = Real.const(node);
                }
                constraints[`constraint_${idx}`] = { name: `constraint_${idx}`, id: idx, description: line, expression: variables[node].eq(coordinates[coordinate]) };
                return;
            }
            match = /(?<node>.*) is between (?<a>.*) and (?<b>.*)/.exec(line);
            if (match) {
                const node = match.groups.node;
                const a = match.groups.a;
                const b = match.groups.b;
                if (variables[node] == undefined) {
                    variables[node] = Real.const(node);
                }
                if (variables[a] == undefined) {
                    variables[a] = Real.const(a);
                }
                if (variables[b] == undefined) {
                    variables[b] = Real.const(b);
                }
                constraints[`constraint_${idx}`] = {
                    name: `constraint_${idx}`,
                    id: idx,
                    description: line,
                    expression: variables[node].eq(variables[a].mul(0.5).add(variables[b].mul(0.5)))
                };
                return;
            }
            console.log("Uparseable line");
        });
        Object.keys(constraints).forEach(n => {
            let item = constraints[n];
            solver.addAndTrack(
                item.expression,
                Bool.const(n)
            );
        });
        const result = await solver.check();
        if (result == "sat") {
            return Math.floor(Number(solver.model().eval(variables["X"])));            
        } else {
            for (const entry of solver.unsatCore()) {
                const item = constraints[entry.toString()];
                console.log(item?.id, item?.description);
            }
            throw new Error("Unsolvable")
        }
    }
}

