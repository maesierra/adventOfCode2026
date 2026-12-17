import { Graph, shortestPath } from 'graph-data-structure';
import {Solution} from './solution.js';
import { Grid, Neighbours } from './utils.js';
import { forEach } from 'mathjs';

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
     * @param {Grid} board 
     * @param {Map} changes 
     * @returns {Graph}
     */
    createGraph(board, changes) {
        let addItemEdges = (g, item, type=undefined) => {
            type = !type ? item.value.type : type
            switch (type) {
                case 'F':
                    g.addEdge(item.key(), item.neighbours.bottom.key());
                    g.setEdgeProperties(item.key(), item.neighbours.bottom.key(), { direction: "bottom" });
                    g.addEdge(item.key(), item.neighbours.right.key());
                    g.setEdgeProperties(item.key(), item.neighbours.right.key(), { direction: "right" });
                    break;
                case '7':
                    g.addEdge(item.key(), item.neighbours.bottom.key());
                    g.setEdgeProperties(item.key(), item.neighbours.bottom.key(), { direction: "bottom" });
                    g.addEdge(item.key(), item.neighbours.left.key());
                    g.setEdgeProperties(item.key(), item.neighbours.left.key(), { direction: "left" });
                    break;
                case 'J':
                    g.addEdge(item.key(), item.neighbours.top.key());
                    g.setEdgeProperties(item.key(), item.neighbours.top.key(), { direction: "top" });
                    g.addEdge(item.key(), item.neighbours.left.key());
                    g.setEdgeProperties(item.key(), item.neighbours.left.key(), { direction: "left" });
                    break;
                case 'L':
                    g.addEdge(item.key(), item.neighbours.top.key());
                    g.setEdgeProperties(item.key(), item.neighbours.top.key(), { direction: "top" });
                    g.addEdge(item.key(), item.neighbours.right.key());
                    g.setEdgeProperties(item.key(), item.neighbours.right.key(), { direction: "right" });
                    g.setEdgeProperties();
                    break;
                case "-":
                    g.addEdge(item.key(), item.neighbours.left.key());
                    g.setEdgeProperties(item.key(), item.neighbours.left.key(), { direction: "left" });
                    g.addEdge(item.key(), item.neighbours.right.key());
                    g.setEdgeProperties(item.key(), item.neighbours.right.key(), { direction: "right" });
                    break;
                case '|':
                    g.addEdge(item.key(), item.neighbours.top.key());
                    g.setEdgeProperties(item.key(), item.neighbours.top.key(), { direction: "top" });
                    g.addEdge(item.key(), item.neighbours.bottom.key());
                    g.setEdgeProperties(item.key(), item.neighbours.bottom.key(), { direction: "bottom" });
                    break;
                case '.':
                    item.neighbours.forEach((n, direction) => {
                        if (n && (n.value.type == "." || n.value.canConnect(direction))) {
                            g.addEdge(item.key(), n.key());
                            g.setEdgeProperties(item.key(), n.key(), { direction: direction });
                        }
                    });
            }
        }

        const graph = new Graph()
        board.traverse((item) => {
            if (item.value instanceof Obstruction) {
                return;
            }
            let type = item.value.type;
            const key = item.key();
            if (changes.has(key)) {
                type = changes.get(key)[1]
            }
            addItemEdges(graph, item, type);
        })
        return graph;
        
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        const board = this.buildBoard(input);        
        const start = board.topLeft();
        let nDamaged = 0;
        const damaged = new Set();

        board.traverse((item) => {            
            if (item.value instanceof Obstruction) {
                return;
            }
            if (isDamaged(item.value)) {
                nDamaged ++;
                damaged.add(item.key());
            }             
        })

        /**
         * 
         * @param {Graph} g 
         */
        const print = (g) => {
            const m = []
            board.grid.forEach(i => m.push(Array(board.nCols).fill('#')));
            g.edges.forEach((nodes, key) => {
                let c = '.';
                if (nodes.size == 2) {
                    const [n1, n2] = Array.from(nodes)
                    const [direction1, direction2] = [n1, n2].map(n => g.getEdgeProperties(key, n).direction).sort()
                    //// ─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ 
                    if (direction1 == "bottom") {
                        if (direction2 == "left") {
                            c = "┐"
                        } else if (direction2 == "right") {
                            c = "┌"
                        } else {
                            c = "│"
                        }
                    } else if (direction1 == "left") {
                        if (direction2 == "top") {
                            c = "┘"
                        } else {
                            c = "─"
                        }
                    } else {
                        c = "└"
                    }
                } 
                const [row, col] = key.split(",")
                m[row][col] = c;
            })
            console.log(m.map(r => r.join("")).join("\n"))
        }


        let options = [[new Map(), damaged]]
        let counter = 0;        
        while (options.length > 0) {
            counter++;
            const [changes, currentDamaged] = options.shift();
            if (currentDamaged.size == 0) {
                changes.forEach((change, key) => {
                    const [item, type] = change;
                    item.value.type = type
                    
                })
                break;
            }
            const current = currentDamaged.keys().next().value;
            const [row, col] = current.split(",")
            const currentItem = board.get(row, col)

            // printBoard(board, 'corners', changes)
            console.time("createGraph");
            const graph = this.createGraph(board, changes)
            console.timeEnd("createGraph");
            //print(graph)

            console.log(`nDamaged => ${currentDamaged.size}`)

            
            console.time("shortestPath");
            let valid = true;
            // //Check if all damaged can reach the starting point
            // for (const node of currentDamaged) {
                try {
                    shortestPath(graph, start.key(), currentDamaged.keys().next().value)
                } catch(error) {
                    if (error.message != "No path found") {
                        throw error;
                    }
                    // => Invalid option
                    valid = false;
                }
            // } 
            console.timeEnd("shortestPath");           
            if (!valid) {
                continue;
            }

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
                options.unshift([newChanges, newDamaged])
            })            
            
        }        

        // const move = (gridItem, direction) => {
        //     switch (gridItem.value.type) {
        //         case 'F': return direction == "left" ? ["bottom", gridItem.neighbours.bottom] :  ["right", gridItem.neighbours.right];
        //         case '7': return direction == "top" ? ["left", gridItem.neighbours.left] : ["bottom", gridItem.neighbours.bottom];
        //         case 'L': return direction == "bottom" ? ["right", gridItem.neighbours.right] : ["top", gridItem.neighbours.top];
        //         case 'J': return direction == "right" ? ["top", gridItem.neighbours.top] : ["left", gridItem.neighbours.left];
        //         case '-': return [direction, gridItem.neighbours[direction]];
        //         case '|': return [direction, gridItem.neighbours[direction]];
        //     }
        // }
        // const visited = (item, prevPositions) => {
        //     return prevPositions.includes(item.key())
        // }        
        // let options = [[start.neighbours.right, [start.key()], "right", []]];
        // let counter = 0;
        // while (options.length > 0) {
        //     counter++;
        //     const [current, prev, direction, changes] = options.shift();
        //     // if (counter % 25000 == 0) {
        //     //     printBoard(board, 'corners', changes, current);
        //     // }
        //     printBoard(board, 'corners', changes, current);
        //     if (current.samePos(start)) {
        //         if (changes.length == nDamaged) {
        //             changes.forEach(change => {
        //                 const [item, type] = change;
        //                 item.value.type = type;
        //             })
        //             break;
        //         } else {
        //             continue;
        //         }
        //     }
        //     if (!isDamaged(current.value)) {
        //         const [newDirection, newPosition] = move(current, direction);
        //         const newPrev = Array.from(prev)
        //         newPrev.push(current.key());
        //         options.push([newPosition, newPrev, newDirection, changes]);
        //         continue;
        //     }             
        //     const newOption = (newDirection, newPosition) => {
        //         const newChanges = Array.from(changes);
        //         newChanges.push([current, current.value.connect(Neighbours.oposite(direction), newDirection)])
        //         const newPrev = Array.from(prev)
        //         newPrev.push(current.key());
        //         return [newPosition, newPrev, newDirection, newChanges]
        //     }
        //     const canConnect = current.neighbours.filter((item, d) => item.value.canConnect(d) && !visited(item, prev));
        //     if (canConnect.size() == 1) {
        //         const newDirection = canConnect.available()[0];
        //         const newPosition = canConnect[newDirection];
        //         options.push(newOption(newDirection, newPosition));
        //         continue;
        //     }
        //     const newOptions = [];
        //     current.neighbours.filter((item) => isDamaged(item.value) && !visited(item, prev)).forEach((newPosition, newDirection) => {
        //         if (newPosition != undefined) {
        //             newOptions.push(newOption(newDirection, newPosition));
        //         }                
        //     })
        //     options.push(...newOptions)
        // }
        let printingTime = BigInt(0);
        board.traverse((item) => {
            printingTime += item.value.printingTime(item.row, item.col);
        })
        return printingTime.toString();

        
    }
}

