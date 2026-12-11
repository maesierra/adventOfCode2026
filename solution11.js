import {Solution} from './solution.js';
import TinyQueue from 'tinyqueue'

class Instruction {
    constructor(text, op, value, condition=undefined, conditionValue=undefined, invert = false) {
        this.text = text;
        this.op = op;
        this.value = value;
        this.condition = condition;
        this.conditionValue = conditionValue;
        this.invert = invert;
    }

    apply(value) {
        return (this.op == "+" ? value + this.value : value - this.value) * (this.invert ? -1 : 1);
    }

    applyInverted(value) {
        value = value * (this.invert ? -1 : 1)
        return (this.op == "-" ? value + this.value : value - this.value);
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
        let instructions = this.parseInstructions(input).toReversed();
        let found = [];
        let enableLog = true;
        const options = new TinyQueue([], (a, b) => {
            const [acc1, idx1] = a;
            const [acc2, idx2] = b;
            if (idx1 != idx2) {
                return idx2 - idx1;
            } else {
                return acc1 - acc2;
            }            
        })
        let counter = 0;
        options.push([2026, 0, []]);
        while (options.length > 0) {
            counter++;
            if (counter % 1000 ==0)  {
                console.log(`${options.length} ${options.peek()[1]}`)
            }
            const [acc, idx, log] = options.pop();
            if (idx == instructions.length)  {
                if (enableLog) {
                    console.log(log.toReversed());
                }
                found.push(acc);
                console.log(`Found ${acc}`)
                continue;
            }
            const instruction = instructions[idx];
            const newAcc = instruction.applyInverted(acc);
            if (instruction.condition && !instruction.checkCondition(acc)) {
                const newLog = enableLog ? Array.from(log) : log;
                if (enableLog) {
                    newLog.push(`${instructions[idx].text} => ${acc} [${acc} - skipped]`)
                }
                options.push([acc, idx + 1, newLog]);
            }
            if (instruction.checkCondition(newAcc)) {
                const newLog = enableLog ? Array.from(log) : log;
                if (enableLog) {
                    newLog.push(`${instructions[idx].text} => ${acc} [${newAcc}]`)
                }
                options.push([newAcc, idx + 1, newLog]);
            }            

        }
        return found.length.toString();
    }
}

