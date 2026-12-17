import {Solution} from './solution.js';
import { Grid, GridItem, Neighbours } from './utils.js';

class Trace {
    constructor(type) {
        this.type = type;
    }    

    canConnect(direction) {        
        return Trace.allowedConnection(this.type, direction);
    }

    static allowedConnection(type, direction) {
        switch(direction) {
            case "left":             
                return type == "F" || type == "L" || type == "-";
            case "right":             
                return type == "7" || type == "J" || type == "-";
            case "top":             
                return type == "F" || type == "7" || type == "|";
            case "bottom":             
                return type == "J" || type == "L" || type == "|";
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

   static connect(from, to) {
        if (from == "left") {
            if (to == "top") {
                return 'J';
            } else if (to == "bottom") {
                return'7';
            } else {
                return'-';
            }
        } else if (from == "right") {
            if (to == "top") {
                return'L';
                
            } else if (to == "bottom") {
                return'F';                
            } else {
                return'-';
                
            }
        } else if (from == "top") {
            if (to == "left") {
                return'J';
                
            } else if (to == "right") {
                return'L';
                
            } else {
                return'|';
                
            }
        } else if (from == "bottom") {
            if (to == "left") {
                return'7';
                
            } else if (to == "right") {
                return'F';
                
            } else {
                return'|';                
            }
        }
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
const printBoard = (board, mode='corners', changes = undefined, pos = undefined) => {
        changes = !changes ? new Map() : changes
        board.grid.forEach(row => {
            console.log(row.map(item => {
                const trace = item.value;
                let fromMap = changes.get(`${item.row},${item.col}`);
                fromMap = fromMap ? fromMap[1] : undefined
                if (pos && pos.samePos(item)) {
                    return "x";
                }

                if (trace instanceof Obstruction) {
                    return '#';
                }
                if (mode != 'corners') {
                    return trace.type;
                }
                let type = trace.type;
                if (fromMap != undefined) {
                    type = fromMap;
                }
                // ─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ 
                switch (type) {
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

    
    buildBoard(input) {
        const board = new Grid();
        board.fromBuffer(input, c => {
            if (c == '#') {
                return new Obstruction();
            } else {
                return new Trace(c);
            }
        });

        //Set up the corners
        board.topLeft().value.type = 'F';
        board.topRight().value.type = '7'
        board.bottomLeft().value.type = 'L'
        board.bottomRight().value.type = 'J'


        let changed = 0;
        let iteration = 0;
        do {
            // console.log(`${iteration}: -----`);
            // printBoard(board, 'corners');
            changed = 0;
            board.traverse((item) => {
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
                    });
                }
                if (connected.size() == 2) {
                    const [from, to] = connected.available();
                    trace.type = Trace.connect(from, to);
                    changed++;
                }
            });
            iteration++;
        } while (changed != 0);
        return board;
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {        
        const board = this.buildBoard(input);
        printBoard(board, 'corners');
        let printingTime = BigInt(0);
        board.traverse((item) => {
            printingTime += item.value.printingTime(item.row, item.col);
        })
        return printingTime.toString();
    }
        
    /**
     * 
     * @param {GridItem} item 
     * @param {string} direction 
     * @param {Map} changes 
     * @returns array
     */
    move(item, direction, changes) {
        let type = item.value.type;
        const key = item.key();
        if (changes.has(key)) {
            type = changes.get(key)[1]
        }
        switch (type) {
            case 'F': return direction == "left" ? ["bottom", item.neighbours.bottom] :  ["right", item.neighbours.right];
            case '7': return direction == "top" ? ["left", item.neighbours.left] : ["bottom", item.neighbours.bottom];
            case 'L': return direction == "bottom" ? ["right", item.neighbours.right] : ["top", item.neighbours.top];
            case 'J': return direction == "right" ? ["top", item.neighbours.top] : ["left", item.neighbours.left];
            case '-': return [direction, item.neighbours[direction]];
            case '|': return [direction, item.neighbours[direction]];
        }
    }

    /**
     * 
     * @param {GridItem} item 
     * @param {Map} changes 
     */
    verifyLoop(item, type, changes) {
        let current = item;
        let direction = ""
        const visited = new Set()
        switch (type) {
            case "F":
            case "L":
            case "-":
                direction = "right"
                break;
            case "7":
            case "J":            
                direction = "left"
                break;
            case "|":
                direction = "top"
        }
        let c = 0;
        while (true) {
            if (visited.has(current.key())) {
                return false; //cycle
            }
            if (c == 20000) {
                throw Error("Infinite loop")
            }
            c++
            visited.add(current.key())
            type = current.value.type;
            const key = current.key();
            if (changes.has(key)) {
                type = changes.get(key)[1]
            }
            if (type == '.') {
                return true;
            }
            const move = this.move(current, direction, changes)
            current = move[1]
            direction = move[0]
        }
    }


    /**
     * 
     * @param {Grid} board 
     * @param {Map} changes 
     */
    verifyBoard(board, size, changes) {

        
        const start = board.topLeft();
        let current = start;
        let direction = "right"
        const visited = new Set()
        do {
            if (visited.has(current.key())) {
                return false; //cycle
            }
            visited.add(current)
            let type = current.value.type;
            const key = current.key();
            if (changes.has(key)) {
                type = changes.get(key)[1]
            }
            switch (type) {
                case 'F': 
                    if (direction == "left") {
                        direction = "bottom"
                        current = current.neighbours.bottom
                    } else {
                        direction = "right"
                        current = current.neighbours.right
                    }
                    break
                case '7': 
                    if (direction == "top") {
                        direction = "left"
                        current = current.neighbours.left
                    } else {
                        direction = "bottom"
                        current = current.neighbours.bottom
                    }
                    break
                case 'L': 
                if (direction == "bottom") {
                        direction = "right"
                        current = current.neighbours.right
                    } else {
                        direction = "top"
                        current = current.neighbours.top
                    }
                    break
                case 'J': 
                    if (direction == "right") {
                        direction = "top"
                        current = current.neighbours.top
                    } else {
                        direction = "left"
                        current = current.neighbours.left
                    }
                    break
                case '-': 
                case '|': 
                    current = current.neighbours[direction]
                    break                    
            }
            if (!current) {
                //No valid exit
                return false;
            }
        } while (current != start)        
        return visited.size == size;        
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        const board = this.buildBoard(input);                
        let nDamaged = 0;
        const damaged = new Set();
        let size = 0;

        board.traverse((item) => {            
            if (item.value instanceof Obstruction) {
                return;
            }
            size++;
            if (isDamaged(item.value)) {
                nDamaged ++;
                damaged.add(item.key());
            }             
        })


        let options = [[new Map(), damaged]]
        let counter = 0;        
        while (options.length > 0) {
            counter++;
            const [changes, currentDamaged] = options.shift();
            if (currentDamaged.size == 0) {
                // printBoard(board, 'corners', changes)
                if (this.verifyBoard(board, size, changes)) {
                    changes.forEach((change, key) => {
                        const [item, type] = change;
                        item.value.type = type
                        
                    })
                    break;
                } else {
                    // printBoard(board, 'corners', changes)
                    console.log("Invalid board")
                    continue
                }
            }            
            const current = currentDamaged.keys().next().value;
            const [row, col] = current.split(",")
            const currentItem = board.get(row, col)

            // printBoard(board, 'corners', changes)

            console.log(`nDamaged => ${currentDamaged.size}`)

            
            const canConnect = (item, direction) => {
                if (!item) {
                    return false;
                }
                let type = item.value.type;
                if (changes.has(item.key())) {
                    type = changes.get(item.key())[1]
                }
                return Trace.allowedConnection(type, direction)
            };

            let canConnectNeighbours = currentItem.neighbours.filter((i,d) => canConnect(i, d))
            let damagedNeighbours = currentItem.neighbours.filter((i,d) => currentDamaged.has(i?.key()))


            const newOptions = [];
            const nConnected = canConnectNeighbours.size();
            const nDamaged = damagedNeighbours.size();
            if (nConnected == 2) {
                const [from, to] = canConnectNeighbours.available();
                newOptions.push(Trace.connect(from, to))
            } else if (nConnected == 1) {
                const [from] = canConnectNeighbours.available();
                damagedNeighbours.available().forEach(d => {
                    newOptions.push(Trace.connect(from, d))
              })
            } else if (nDamaged == 2) {
                const [from, to] = damagedNeighbours.available();
                newOptions.push(Trace.connect(from, to))
            } else if (nDamaged == 3) {
                const [d1, d2, d3] = damagedNeighbours.available();
                newOptions.push(Trace.connect(d1, d2))
                newOptions.push(Trace.connect(d1, d3))
                newOptions.push(Trace.connect(d3, d3))
            } else if (nDamaged == 4) {
                newOptions.push(...["J", "L", "F", "7", "-", "|"])
            }
            newOptions.forEach((type) => {
                const newChanges = new Map(changes)
                newChanges.set(current, [currentItem, type])
                const newDamaged = new Set(currentDamaged)
                newDamaged.delete(current)
                //VerifyLoop can identify the solution as a loop, 
                // so we let the verifyBoard that happens on the next iteration when we have
                // solution candidates
                if (newDamaged.size > 0) { 
                    if (!this.verifyLoop(currentItem, type, newChanges)) {
                        console.log("loop detected")
                        // printBoard(board, 'corners', newChanges)
                        return false;
                    }
                }
                options.unshift([newChanges, newDamaged])
                
            })            
            
        }        
        
        let printingTime = BigInt(0);
        board.traverse((item) => {
            printingTime += item.value.printingTime(item.row, item.col);
        })
        return printingTime.toString();

        
    }
}

