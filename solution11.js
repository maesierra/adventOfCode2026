import {Solution} from './solution.js';

class Instruction {
    constructor(text, op, value, condition=undefined, conditionValue=undefined, invert = false) {
        this.text = text;
        this.op = op;
        this.value = value;
        this.condition = condition;
        this.conditionValue = conditionValue;
        this.invert = invert;
    }

    apply(acc) {
        return (this.op == "+" ? acc + this.value : acc - this.value) * (this.invert ? -1 : 1);
    }

    reverse(result) {
        if (this.op == "-") {
            return this.invert ? this.value - result : result + this.value
        } else {
            return result - this.value;
        }
    }

    checkCondition(value) {
        switch (this.condition) {
            case '<': 
                return value < this.conditionValue;
            case '>': 
                return value > this.conditionValue;            
        }
        return true;
    }
}


export class Solution11 extends Solution {
     
    parseInstructions(input) {
        let instructions = [];
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            const match = /acc = (?<a>acc|-?\d+) (?<op>[+-]) (?<b>acc|-?\d+)(?: if acc (?<cond>[<>]) (?<c>-?\d+))?/.exec(line);
            const value = match.groups.a != 'acc' ? Number.parseInt(match.groups.a) : Number.parseInt(match.groups.b);
            const conditionValue = match.groups.cond ? Number.parseInt(match.groups.c) : undefined;
            instructions.push(new Instruction(
                line,
                match.groups.op,
                value,
                match.groups.cond,
                conditionValue,
                match.groups.b == 'acc' && match.groups.op == '-' // For a - acc if we do acc - a we'll need to change the sign of the resul
            ));
        });
        return instructions;
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */    
    solvePart1(input, data={}) {        
        let instructions = this.parseInstructions(input);
        let acc = 2026;
        // console.log(`acc = ${acc}`);
        instructions.forEach(i => {    
            if (i.checkCondition(acc)) {
                acc = i.apply(acc);
            }                
            // console.log(`${i.text} => ${acc}`);
        })
        return acc.toString();
    }    

     /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */       
    solvePart2(input, data={}) {
        const instructions = this.parseInstructions(input).toReversed();
        let ranges = [[2026, 2026]];
        instructions.forEach(/** @param {Instruction} instruction */ (instruction, pos) => {
            //  console.log(`Instruction ${pos} ${instruction.text} / ${instructions.length} ${ranges.length}`)
            // console.log(ranges.toSorted((a, b) => a[0] - b[0]).map(r => `[${r[0]},${r[1]}]`).join(", "))
           let reversed = ranges.map(r => [instruction.reverse(r[0]), instruction.reverse(r[1])].toSorted((a, b) => a - b))
            if (!instruction.condition) {
                ranges = reversed;
                return;
            }
            /**
             * 
             * @param {Instruction} i 
             * @param {array} ranges 
             * @param {boolean} negate 
             */
            const applyCondition = (i, ranges, negate=false) => {
                return ranges.reduce((res, r) => {
                    let startPass = i.checkCondition(r[0])
                    let endPass = i.checkCondition(r[1])
                    if (negate) {
                        startPass = !startPass
                        endPass = !endPass
                    }
                    if (startPass && endPass) {
                        res.push(r)
                        return res
                    } 
                    if (!startPass && !endPass) {
                        return res
                    }
                        
                    const lessThan = i.condition == '<' && !negate 
                    const lessThanOrEqual = i.condition == '>' && negate
                    const greaterThan = i.condition == '>' && !negate
                    const greaterThanOrEqual = i.condition == '<' && negate

                    if (lessThan && startPass) {
                        res.push([r[0], i.conditionValue - 1])
                    } else if (lessThanOrEqual && startPass) {
                        res.push([r[0], i.conditionValue])
                    } else if (greaterThan && endPass) {
                        res.push([i.conditionValue + 1, r[1]])
                    } else if (greaterThanOrEqual && endPass) {
                        res.push([i.conditionValue, r[1]])
                    }
                    return res
                }, [])
            }

            //True branch of the conditions, filter out the values that do not meet the condition
            const ifCondition = applyCondition(instruction, reversed)
            //False branch, filter out the values that meet the condition
            const ifNotCondition = applyCondition(instruction, ranges, true)

            //Combine intervals
            ranges = ifCondition.concat(ifNotCondition).toSorted((a, b) => a[0] - b[0])
            let changed = false
            do {
                changed = false
                const combined = [];
                for (let i = 0; i < ranges.length; i++) {
                    if (i == ranges.length - 1) {
                        combined.push(ranges[i])
                        continue;
                    }
                    const r1 = ranges[i];
                    const r2 = ranges[i + 1];
                    if (r1[1] == r2[0] -1) {
                        //Adjacent intervals
                        combined.push([r1[0], r2[1]])
                        changed = true
                        i++
                    } else if (r1[1] >= r2[0] && r1[1] <= r2[1]) {
                        //overlapping intervals
                        combined.push([r1[0], r2[1]])
                        changed = true
                        i++
                    } else {
                        combined.push(r1);
                    }
                }
                ranges = combined
            } while (changed)
        })
        return ranges.reduce((s, r) => s + (r[1] - r[0] + 1), 0).toString();
    }
}

