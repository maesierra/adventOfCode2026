import {Solution} from './solution.js';

export class Solution2 extends Solution {
    constructor() {
        super();    
        this.waypoints = new Map();
        this.waypoints.set('r', 0);
        this.waypoints.set('o', 1);
        this.waypoints.set('y', 2);
        this.waypoints.set('g', 3);
        this.waypoints.set('b', 4);
        this.waypoints.set('v', 5);
        this.distances = new Map();
    }

    waypointDistance(current, next) {
        let fromCurrent = this.distances.get(current);
        if (fromCurrent == undefined) {
            fromCurrent = new Map();
            this.distances.set(current, fromCurrent);
        }
        let distance = fromCurrent.get(next)
        if (distance !== undefined) {
            return distance;
        }
        if (current == next) {
            distance = this.waypoints.size;
            fromCurrent.set(next, distance)
            return distance;
        }
        const index1 = this.waypoints.get(current);
        const index2 = this.waypoints.get(next);
        if (index2 > index1) {
            distance = index2 - index1;
        } else {
            distance = this.waypoints.size - (index1 - index2)
        }
        fromCurrent.set(next, distance)
        return distance;
        
    }

    calculateDistance(program, start) {
        let distance = 0;
        let current = start;
        Array.from(program).forEach(waypoint => {
            if (this.waypoints.get(waypoint) === undefined) {
                return;
            }
            distance += this.waypointDistance(current, waypoint);
            current = waypoint;

        });
        return distance;
    }

     /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {        
        return this.calculateDistance(input.toString('utf8'), 'r').toString();

    }
     /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        const program = input.toString('utf8');
        const histogram = new Map();
        Array.from(program).forEach(waypoint => {
                let n = histogram.get(waypoint);
                if (n == undefined) {
                    n = 0;
                }
                histogram.set(waypoint, n + 1);
        });
        let rearranged = "";
        ['r', 'v', 'b', 'g', 'y', 'o'].forEach(waypoint => {
            let n = histogram.get(waypoint);
            if (n === undefined) {
                return;
            }
            rearranged += waypoint.repeat(n);
        });
        let distance = this.calculateDistance(rearranged, 'r');
        return distance.toString();
    }
}

