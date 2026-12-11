import {Solution} from './solution.js';
import { Grid } from './utils.js';

class Trace {
    constructor(type) {
        this.type = type;
    }

    canConnect(direction) {
        switch(direction) {
            case "left":             
                return this.type == "F" || this.type == "L" || this.type == "-";
            case "right":             
                return this.type == "7" || this.type == "J" || this.type == "-";
            case "top":             
                return this.type == "F" || this.type == "7" || this.type == "|";
            case "bottom":             
                return this.type == "J" || this.type == "L" || this.type == "|";
        }
        return false;
    }

    printingTime(row, col) {
        let base = 0;
        switch (this.type) {
            case '|': base = 2; break;
            case '-': base = 3; break;
            case 'F': base = 5; break;
            case '7': base = 7; break;
            case 'L': base = 11; break;
            case 'J': base = 13; break;
            default: return BigInt(0);
        }
        return BigInt(base * (1 + row + (1000 * col)))
    }
}

class Obstruction {
    canConnect(direction) {
        return false;
    }
    printingTime() {
        return BigInt(0);
    }

}

const isDamaged = (item) => {
    return item instanceof Trace && item.type == '.';
}

/**
 * 
 * @param {Trace|Obstruction[][]} board 
 */
const printBoard = (board, mode='corners') => {
        board.grid.forEach(row => {
            console.log(row.map(item => {
                const trace = item.value;
                if (trace instanceof Obstruction) {
                    return '#';
                }
                if (mode != 'corners') {
                    return trace.type;
                }
                // ─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ 
                switch (trace.type) {
                    case 'F': return '┌';
                    case 'J': return '┘';
                    case '7': return '┐';
                    case 'L': return '└';
                    case '-': return '─';
                    case '|': return '│';
                    default: return trace.type;
                }
            }).join(""))
        })
    }

export class Solution9 extends Solution {

    
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {        
        const board = new Grid();
        board.fromBuffer(input, c => {
                if (c ==  '#') {
                    return new Obstruction();
                } else {
                    return new Trace(c);
                }
            });
        const rightToBottom = (item) => {
            item.type = 'F';
        }
        const leftToBottom = (item) => {
            item.type = '7';
        }
        const topToRight = (item) => {
            item.type = 'L';
        }
        const topToLeft = (item) => {
            item.type = 'J';
        }
        const vertical = (item) => {
            item.type = '|';
        }
        const horizontal = (item) => {
            item.type = '-';
        }        

        //Set up the corners
        rightToBottom(board.topLeft().value);
        leftToBottom(board.topRight().value);
        topToRight(board.bottomLeft().value);
        topToLeft(board.bottomRight().value);
        

        let changed = 0;
        let iteration = 0;
        do {
            console.log(`${iteration}: -----`)
            printBoard(board, 'original')            
            changed = 0;
            board.traverse((item)  => {
                if (!isDamaged(item.value)) {
                    return;
                }
                const trace = item.value;
                let connected = item.neighbours.filter((i, direction) => i.value.canConnect(direction));
                let blocked = item.neighbours.filter((i, direction) => !isDamaged(i.value) && !i.value.canConnect(direction)).available();
                blocked.push(...item.neighbours.unAvailable());
                let damaged = item.neighbours.filter((i, direction) => isDamaged(i.value));
                if (blocked.length == 2 && connected.size() <= 1) {
                    damaged.available().forEach((direction) => {
                        connected[direction] = damaged[direction];
                    })                        
                }
                if (connected.size() == 2) {
                    const [from, to] = connected.available();
                    if (from == "left") {
                        if (to == "top")  {
                            topToLeft(trace);
                        } else if (to == "bottom") {
                            leftToBottom(trace);
                        } else {
                            horizontal(trace);
                        }
                    } else if (from == "right") {
                        if (to == "top")  {
                            topToRight(trace);
                        } else if (to == "bottom") {
                            rightToBottom(trace);
                        } else {
                            horizontal(trace);
                        }
                    } else if (from == "top") {
                        if (to == "left")  {
                            topToLeft(trace);
                        } else if (to == "right") {
                            topToRight(trace);
                        } else {
                            vertical(trace);
                        }
                    } else if (from == "bottom") {
                        if (to == "left")  {
                            leftToBottom(trace);
                        } else if (to == "right") {
                            rightToBottom(trace);
                        } else {
                            vertical(trace);
                        }
                    }
                    changed++;
                }                    
                })
            iteration++;
        } while (changed != 0);    
        let printingTime = BigInt(0);
        board.traverse((item) => {
            printingTime += item.value.printingTime(item.row, item.col);
        })
        return printingTime.toString();
    }
    
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        return "";
    }
}

