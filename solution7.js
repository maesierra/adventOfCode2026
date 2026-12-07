import {Solution} from './solution.js';

    class Relative {
        constructor(ref, coordinates)  {
            this.ref = ref;
            this.coordinates = coordinates;            
        }
        nodes() {
            return [this.ref];
        }
        resolve(refCoordinates) {
            const [x1, y1] = refCoordinates;
            const [x2, y2] = this.coordinates;
            return [x1 + x2, y1 + y2];
        }
    }
    class Between {
        constructor(a, b)  {
            this.a = a;
            this.b = b;
        }
        nodes() {
            return [this.a, this.b];
        }
        resolve(coordinatesA, coordinatesB) {
            const [x1, y1] = coordinatesA;
            const [x2, y2] = coordinatesB;
            return [
                x1 + Math.floor((x2 - x1) / 2),
                y1 + Math.floor((y2 - y1) / 2)
            ]
        }
    }

export class Solution7 extends Solution {
    getCoodinates(input, key) {
        const coordinates = new Map();
        const unresolved = new Map();
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            let match = /(?<node>.*) is (?<relative>.*) from (?<referece>.*)/.exec(line);
            if (match) {
                unresolved.set(match.groups.node, new Relative(match.groups.referece, match.groups.relative.split(",").map(s => Number.parseInt(s))));
            }
            match = /(?<node>.*) is at (?<position>.*)/.exec(line);
            if (match) {
                coordinates.set(match.groups.node, match.groups.position.split(",").map(s => Number.parseInt(s)));
            }
            match = /(?<node>.*) is between (?<a>.*) and (?<b>.*)/.exec(line);
            if (match) {
                unresolved.set(match.groups.node, new Between(match.groups.a, match.groups.b));
            }

        });
        while (!coordinates.has(key)) {
            unresolved.forEach((rule, node) => {
                if (rule.nodes().filter(n => !coordinates.has(n)).length == 0) {
                    if (rule instanceof Relative) {
                        coordinates.set(node, rule.resolve(coordinates.get(rule.ref)));
                        unresolved.delete(node);
                    } else if (rule instanceof Between) {
                        coordinates.set(node, rule.resolve(coordinates.get(rule.a), coordinates.get(rule.b)));
                        unresolved.delete(node);
                    }
                }
            });
        }
        const point = coordinates.get("SHOVEL");
        return point;
    }
     /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {
        const point = this.getCoodinates(input, "SHOVEL");
        return `${point[0]},${point[1]}`;
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        //JQ is between X and TKVK
        //JQ is between GBJ and TKVK
        // JQ = X - TKVK / 2
        // JS 

        const point = this.getCoodinates(input, "X");
        return `${point[0]},${point[1]}`;
    }
}

