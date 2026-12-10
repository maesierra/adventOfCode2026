import {Solution} from './solution.js';

class Trace {
    constructor(type) {
        this.type = type;
        this.row = undefined;
        this.col = undefined;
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

    printingTime() {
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
        return BigInt(base * (1 + this.row + (1000 * this.col)))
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
class Neighbours {
    constructor() {
        this.left = 'blocked';
        this.right = 'blocked';
        this.top = 'blocked';
        this.bottom = 'blocked';
        this.connected = 0;
        this.blocked = 4;
    }
    
    set(direction, trace) {
        if (trace.canConnect(direction)) {
            this[direction] = 'connected';
            this.connected++;
            this.blocked--;
        } else if (isDamaged(trace)) {
            this[direction] = 'damaged';
            this.blocked--;
        }        
    }

}

/**
 * 
 * @param {Trace|Obstruction[][]} board 
 */
const printBoard = (board, mode='corners') => {
        board.forEach(row => {
            console.log(row.map(item => {
                if (item instanceof Obstruction) {
                    return '#';
                }
                if (mode != 'corners') {
                    return item.type;
                }
                // ─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ 
                switch (item.type) {
                    case 'F': return '┌';
                    case 'J': return '┘';
                    case '7': return '┐';
                    case 'L': return '└';
                    case '-': return '─';
                    case '|': return '│';
                    default: return item.type;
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
        const board = [];
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            board.push(Array.from(line).map(c => {
                if (c ==  '#') {
                    return new Obstruction();
                } else {
                    return new Trace(c);
                }
            }));
        });
        const nCols =  board[0].length;
        const nRows = board.length;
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
        //First past to set row / col and corners
        board.forEach((items, row) => {
                items.forEach((item, col)  => {
                    if (item instanceof Obstruction) {
                        return;
                    }
                    item.row = row;
                    item.col = col;
                    if (row == 0) {
                        if (col == 0) {
                            rightToBottom(item);
                        } 
                        if (col == nCols - 1) {
                            leftToBottom(item);
                        }                        
                    } else if (row == nRows - 1) {
                        if (col == 0) {
                            topToRight(item);
                        } if (col == nCols - 1) {
                            topToLeft(item);
                        }                        
                    } 
                });
        });
        let changed = 0;
        let iteration = 0;
        do {
            // console.log(`${iteration}: -----`)
            // printBoard(board, 'corners')            
            changed = 0;
            board.forEach((items, row) => {
                items.forEach((item, col)  => {
                    if (!isDamaged(item)) {
                        return;
                    }
                    let neighbours = new Neighbours();
                    if (col != 0) {
                        neighbours.set("left", board[row][col - 1]);                    
                    }
                    if (col != nCols - 1) {
                        neighbours.set("right", board[row][col + 1]);
                    }
                    if (row != 0) {
                        neighbours.set("top", board[row - 1][col]);
                    }
                    if (row != nRows - 1) {
                        neighbours.set("bottom", board[row + 1][col]);
                    }
                    if (neighbours.blocked == 2 && neighbours.connected <= 1) {
                            ["left", "right", "top", "bottom"].forEach(direction => {
                                if (neighbours[direction] == "damaged") {
                                    neighbours[direction] = "connected";
                                    neighbours.connected++;
                                }
                            })                        
                    }
                    const connected =  ["left", "right", "top", "bottom"].filter(direction => neighbours[direction] == 'connected');
                    if (connected.length == 2) {
                        const [from, to] = connected;
                        if (from == "left") {
                            if (to == "top")  {
                                topToLeft(item);
                            } else if (to == "bottom") {
                                leftToBottom(item);
                            } else {
                                horizontal(item);
                            }
                        } else if (from == "right") {
                            if (to == "top")  {
                                topToRight(item);
                            } else if (to == "bottom") {
                                rightToBottom(item);
                            } else {
                                horizontal(item);
                            }
                        } else if (from == "top") {
                            if (to == "left")  {
                                topToLeft(item);
                            } else if (to == "right") {
                                topToRight(item);
                            } else {
                                vertical(item);
                            }
                        } else if (from == "bottom") {
                            if (to == "left")  {
                                leftToBottom(item);
                            } else if (to == "right") {
                                rightToBottom(item);
                            } else {
                                vertical(item);
                            }
                        }
                        changed++;
                    }                    
                })
            });
            iteration++;
        } while (changed != 0);    
        let printingTime = BigInt(0);
        board.forEach(row => {
            row.forEach((item) => {
                printingTime += item.printingTime();
            })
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

