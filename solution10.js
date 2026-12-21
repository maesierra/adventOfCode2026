import {Solution} from './solution.js';
import {Graph, shortestPath} from 'graph-data-structure';
import { Grid, GridItem, Neighbours } from './utils.js';
import TinyQueue from 'tinyqueue'

const sortOrder = {
    bottom: 0,
    right: 1,
    left: 2, 
    top: 3
}

class Zone {
    constructor(start, end, shelter) {
        this.start = start;
        this.end = end;
        this.graph = new Graph()
        this.shelter = shelter
        this.distances = new Map()
    }
    /**
     * 
     * @param {GridItem} item 
     */
    distanceToShelter(item) {
        const key = item.key();
        if (key == this.shelter.key()) {
            return 0;
        }
        let cached = this.distances.get(key);
        if (cached != undefined) {
            return cached;
        }        
        try {
            const weight = shortestPath(this.graph, key, this.shelter.key()).weight;
            this.distances.set(key, weight)
        } catch (error) {
            if (error.message != "No path found") {
                throw error;
            }
            this.distances.set(key, NaN)
        }        
        return this.distances.get(key);
    }
    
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
            this.zones.push(new Zone(
                this.map.get(robot.row - 1, robot.col - 1),
                this.map.get(shelter.row + 1, shelter.col + 1),
                shelter
            ))
        })
        this.paths = [];
        const toNode = (item) => {
            return `${item.row},${item.col}`;
        }
        this.zones.forEach((zone, index) => {
            const robot = this.robots[index];
            for (let row = zone.start.row; row <= zone.end.row; row++) {
                for (let col = zone.start.col; col <= zone.end.col; col++) {
                    const item = this.map.get(row, col);
                    if (item.value == '#') {
                        continue;
                    }
                    zone.graph.addNode(toNode(item))
                    item.neighbours.filter(i => i.value != '#').available().forEach(direction => {
                        const other = item.neighbours[direction];
                        zone.graph.addEdge(toNode(item), toNode(other));
                    })
                }                
            }
            this.paths.push(shortestPath(zone.graph, toNode(robot), toNode(zone.shelter)).nodes);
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

    distanceToRobot(robot, row, col) {
        return this.robots[robot].manhatanDistance(this.map.get(row, col))
    }

}


class State {
    /**
     * 
     * @param {GridItem[]} positions      
     * @param {int} nInstructions 
     */
    constructor(region, positions, nInstructions) {
        this.region = region;
        this.positions = positions;
        this.nInstructions = nInstructions;      
        
    }

    next(positions) {
        return new State(
            this.region,
            positions,
            this.nInstructions + 1)
    }

    priority() {
        const heuristic = this.positions.reduce((max, item, robot) => {
            const d = this.region.zones[robot].distanceToShelter(item);
            if (max == undefined || d > max) {
                return d;
            }
            return max;
        }, undefined)
        return this.nInstructions + heuristic;
    }

    printMap() {
        this.region.map.print(i => {            
            if (this.positions.some(item => item.samePos(i))) {
                return "@"
            }
            if (i.value == '@') {
                return '.'
            }
            return i.value
        })
    }
    key() {
        return `${this.positions.map(i => i.key()).join("|")}`
    }

    toString() {
        return `${this.key()} (${this.nInstructions}) [${this.priority()}]`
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
        
        const nInstructions = regions.map((text, nRegion) => {
            const region = new Region(text);
            const paths = region.paths.map(path => path.map(node => {
                const [row, col] = node.split(",");
                return region.map.get(row, col);
            }));
            const completed = (currentItems) => {
                return currentItems.filter((item, robot) => {                    
                    return item.samePos(region.shelters[robot]);
                }).length == currentItems.length
            }
            //This is an asumption that we'll never go 1.3x the sum of current shortests paths 
            let max = paths.reduce((s, path) => s + path.length, 0) * 1.3
            const options = new TinyQueue([], (a, b) =>  a.priority() - b.priority());
            const cache = new Map()
            const initialState = new State(region, region.robots, 0);
            options.push(initialState)
            cache.set(initialState.key(), initialState)
            let iteration = 0;
            let queueSize = 1;
            while (options.length > 0) {
                iteration++;
                const state = options.pop();
                queueSize--;
                if (state.priority() >= max) {                    
                    continue;
                }
                // console.log(`${iteration} Processing ${state.toString()} Queue: ${queueSize}`)
                
                
                // state.printMap()
                // console.log("")
                if (completed(state.positions)) {
                    max = state.nInstructions
                    return max                                 
                }
                
                const neighbours = state.positions.map(position => position.neighbours)                
                Neighbours.directions()
                    .filter(direction => neighbours.map(n => n[direction]).some(i => i && i.value != '#'))
                    .forEach(direction => {
                        const nextPositions = neighbours.map((n) => {
                            return n[direction].value != '#' ? n[direction] : n.item;
                        });
                        const next = state.next(nextPositions);
                        const cached = cache.get(next.key());
                        if (cached) {
                            if (next.nInstructions >= cached.nInstructions) {
                                return;
                            } 
                        }
                        //console.log(`Adding ${next.toString()}`)                        
                        options.push(next)
                        queueSize++;
                        cache.set(next.key(), next)
                })
            }
            return max
        })
        return nInstructions.reduce((p, n) => p * n, 1).toString();
    }
}

