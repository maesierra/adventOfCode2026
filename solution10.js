import {Solution} from './solution.js';
import {Graph, shortestPath} from 'graph-data-structure';
import { Grid } from './utils.js';

const sortOrder = {
    bottom: 0,
    right: 1,
    left: 2, 
    top: 3
}

class Region {
    constructor(data) {
        this.map = new Grid();
        this.map.fromArray(data.split("\n"), c => c);    
        this.robots = [];
        this.shelters = [];        
        //Locate robots and shelers
        this.map.traverse(item => {
            const c = item.value;
            if (c == '@') {
                this.robots.push(item);
            }
            if (c == 'S') {
                this.shelters.push(item);
            }
        })        
        //zones
        this.zones = [];            
        this.robots.forEach((robot, index) => {
            let shelter = this.shelters[index];
            this.zones.push([
                this.map.get(robot.row - 1, robot.col - 1),
                this.map.get(shelter.row + 1, shelter.col + 1)
            ])
        })
        this.paths = [];
        const toNode = (item) => {
            return `${item.row},${item.col}`;
        }
        this.zones.forEach((zone, index) => {
            const graph = new Graph();
            const robot = this.robots[index];
            const shelter = this.shelters[index];
            const [start, end] = zone;
            for (let row = start.row; row <= end.row; row++) {
                for (let col = start.col; col <= end.col; col++) {
                    const item = this.map.get(row, col);
                    if (item.value == '#') {
                        continue;
                    }
                    graph.addNode(toNode(item))
                    item.neighbours.filter(i => i.value != '#').available().forEach(direction => {
                        const other = item.neighbours[direction];
                        graph.addEdge(toNode(item), toNode(other));
                    })
                }                
            }
            this.paths.push(shortestPath(graph, toNode(robot), toNode(shelter)).nodes);
        })
    }

    checkInShelter(positions) {
        return positions.filter((item, index) => this.shelters[index].samePos(item)).length == positions.length;
    }

    getAvailableMovements(positions) {
        const movements = new Set();
        positions.forEach(item => {
            item.neighbours.filter(item => item.value != '#').available().forEach(direction => movements.add(direction));
        })
        return Array.from(movements).sort((d1, d2) => {
            return sortOrder[d1] - sortOrder[d2];
        })
    }

}
export class Solution10 extends Solution {
    
    readRegions(input) {
        return input.toString('utf8').split("\n\n");
    }
      
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {        
        const regions = this.readRegions(input);
        let res = 1;
        regions.forEach(text => {
            const region = new Region(text);
            let nInstructions = region.paths.reduce((sum, path) => sum + path.length - 1, 0);             
            res *= nInstructions;
        })
        return res.toString()

    }

    


    
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        const regions = this.readRegions(input);
        let res = 1;
        
        regions.forEach(text => {
            const region = new Region(text);
            const paths = region.paths.map(path => path.toReversed().map(node => {
                const [row, col] = node.split(",");
                return region.map.get(row, col);
            }));
            const completed = (currentItems) => {
                return currentItems.filter((c, index) => {
                    const [item] = c;
                    return item.samePos(region.robots[index]);
                }).length == currentItems.length
            }
            const move = (currentItems, direction) => {
                return currentItems.map((c, index) => {
                    let [item, _, pos] = c;
                    item = item.neighbours[direction]
                    return [item, item.directionTo(paths[index][pos + 1]), pos + 1];
                });
            }
            const instructions = []
            let current = paths.map(path => [path[0], path[0].directionTo(path[1]), 0]);
            while (!completed(current)) {
                let possibleDirections = new Set(current.map(c => c[1]));
                if (possibleDirections.size() == 1) {
                    //move
                    current = move(current);
                } else if (possibleDirections.size() == 2) {
                    
                }
            }
            
            const options = [];
            region.getAvailableMovements(positions).forEach(direction => {
                options.push([positions, [direction]])
            })
            let found = undefined;
            while (options.length > 0) {
                let [positions, instructions] = options.shift();
                const direction = instructions[instructions.length - 1];
                positions = positions.map(item => item.neighbours[direction])
                region.map.print(item => {
                    if (item.value == '@') {
                        return '.'
                    } 
                    if (positions.filter(p => p.samePos(item)).length > 0) {
                        return '@'
                    }
                    return item.value;
                })
                if (region.checkInShelter(positions)) {
                    found = instructions.length;
                } else {
                    if (found == undefined || instructions.length < found) {
                        region.getAvailableMovements(positions).forEach(d => {
                            options.push([positions, [d]])
                        })
                    }
                }
            }

        })
        return res.toString();
    }
}

