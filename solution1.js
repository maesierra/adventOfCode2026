import {Solution} from './solution.js';
import { Heap } from 'heap-js';

class IdCounter {
    constructor(id, count) {
        this.id = id;
        this.count = count;        
    }
}

export class Solution1 extends Solution {

    readCounters(input) {
        const counters = new Map();
        input.toString('utf8').split("\n").forEach(line => {
            const id = parseInt(line);
            if (isNaN(id)) {
                return;
            }
            counters.set(id, (counters.get(id) || 0) + 1);

        });
        return counters;
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {        
        const counters = this.readCounters(input);
        const maxHeap = new Heap({ compare: (a, b) => b.count - a.count });
        counters.forEach((count, id) => maxHeap.push(new IdCounter(id, count)));    
        return maxHeap.top(3).reduce((acc, curr) => acc * curr.id, 1).toString();
    }
    

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {        
        const counters = this.readCounters(input);
        const maxHeap = new Heap({ compare: (a, b) => a.count - b.count });
        counters.forEach((count, id) => maxHeap.push(new IdCounter(id, count)));    
        return maxHeap.top(3).reduce((acc, curr) => acc * curr.id, 1).toString();
    }
}

