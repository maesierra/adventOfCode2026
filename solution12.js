import { Graph, shortestPath } from 'graph-data-structure';
import {Solution} from './solution.js';
import { Grid, GridPosition } from './utils.js';

class Doors {
    static connections = {
        "top": "south",
        "bottom": "north",
        "left": "east",
        "right": "west"
    }
    static oposite = {
        "north": "south",
        "south": "north",
        "east": "west",
        "west": "east"
    }
    static all  = ["north", "south", "east", "west"];
    constructor() {
        this.north = undefined;
        this.south = undefined;
        this.east = undefined;
        this.west = undefined;
    }
    forEach(callback) {
        Doors.all.forEach(direction => {
            const door = this[direction];
            if (door) {
                callback(door, direction);
            }
        });
    }
    available() {
        return Doors.all.reduce((list, direction) => {
            if (this[direction]) {
                list.push(direction);
            }
            return list;
        }, []);
    }

    isDoor(row, col) {
        return Doors.all.some(d => this[d] != undefined && this[d].position[0] == row && this[d].position[1] == col)
    }

}
class Door {
    constructor(roomId, direction, position) {
        this.roomId = roomId;
        this.direction = direction;
        this.position = position;
        this.distances = {}
    }

    key(position=undefined) {
        if (position == undefined) {
            position = this.position;
        }
        return `${this.roomId}:${this.direction}:${position[0]},${position[1]}`
    }    
}
class Room {
    constructor(id, recursive, mundane) {
        this.id = id;
        this.recursive = recursive.split("\n").map(i => Array.from(i));
        this.mundane = mundane.split("\n").map(i => Array.from(i));
        const doors = new Doors();
        this.nRows = this.mundane.length;
        this.nCols = this.mundane[0].length;
        for (let col = 0; col < this.nCols; col++) {
            if (this.mundane[0][col] == '.') {
                doors.north = new Door(id, "north", [0, col]);
            } 
            if (this.mundane[this.nCols - 1][col] == '.') {
                doors.south = new Door(id, "south", [this.nCols - 1, col]);
            }            
        }
        for (let row = 0; row < this.nRows; row++) {
            if (this.mundane[row][0] == '.') {
                doors.west = new Door(id, "west", [row, 0]);
            } 
            if (this.mundane[row][this.nCols - 1] == '.') {
                doors.east = new Door(id, "east", [row, this.nCols - 1]);
            }        
        }
        const grid = new Grid();
        const graph = new Graph();
        grid.fromArray(this.mundane);
        grid.traverse((item) => {
            if (item.value == '#') {
                return;
            }
            graph.addNode(item.key());
            item.neighbours.filter((i) => i.value != '#').forEach((neighbour) => {
                if (neighbour != undefined) {
                    graph.addEdge(item.key(), neighbour.key())
                }
            })
        });
        doors.forEach((door1, direction1) => {
            doors.forEach((door2, direction2) => {
                if ((direction1 != direction2) && door1[direction2] == undefined && door2[direction1] == undefined) {
                    try {
                        const path = shortestPath(graph, GridPosition.toString(door1.position), GridPosition.toString(door2.position));
                        door1.distances[direction2] = path.weight;
                        door2.distances[direction1] = path.weight;
                    } catch(error) {
                        if (error.message != "No path found") {
                            throw error;
                        }                        
                    }                    
               }
            })
        })
        //Clean dead doors
        doors.forEach(d => {
            if (Object.entries(d.distances).length == 0) {
                doors[d.direction] = undefined;
            }
        })
        this.doors = {
            0: doors
        }        
    }
    
}
export class Solution12 extends Solution {

    applyRecursion(rooms, room, level) {
        const grid = new Grid();
        const graph = new Graph();
        grid.fromArray(room.recursive);    
        const doorCandidates = {
            "north": [],
            "south": [],
            "east": [],
            "west": [],
        };
        grid.traverse((item) => {
            const room = rooms.get(item.value);
            const doors = room.doors[level];
            if (doors.available().length == 0) {
                return;
            }
            //Connect each door to the rest of doors in the room
            doors.forEach(door => {
                graph.addNode(door.key(item.position()))
                Object.entries(door.distances).forEach((e) => {
                    const [direction, distance] = e;
                    graph.addEdge(door.key(item.position()), doors[direction].key(item.position()), distance);
                })
            })
            //Connect to other rooms
            item.neighbours.forEach((other, direction) => {
              if (other == undefined) {
                return;
              }
              const otherRoom = rooms.get(other.value);
              const otherRoomDoors = otherRoom.doors[level];
              const otherDoorDirection = Doors.connections[direction] ;
              if (otherDoorDirection) {
                const otherDoor = otherRoomDoors[otherDoorDirection];
                if (otherDoor) {                    
                    const door = doors[Doors.oposite[otherDoorDirection]]
                    if (door) {
                        graph.addEdge(door.key(item.position()), otherDoor.key(other.position()), 1);
                    }
                }
              }
            })                        
            if (item.isTopBorder() && doors.north) {
                doorCandidates["north"].push(new Door(room.id, "north", item.position()))
            }
            if (item.isLeftBorder() && doors.west) {
                doorCandidates["west"].push(new Door(room.id, "west", item.position()));
            }
            if (item.isBottomBorder() && doors.south) {
                doorCandidates["south"].push(new Door(room.id, "south", item.position()));
            }
            if (item.isRightBorder() && doors.east) {
                doorCandidates["east"].push(new Door(room.id, "east", item.position()));
            }            

        })
        const newDoors = new Doors();
        Doors.all.forEach(direction1 => {
            doorCandidates[direction1].forEach(door1 => {
                Doors.all.filter(d =>  d != direction1).forEach(direction2 => {
                    doorCandidates[direction2].forEach(door2 => {
                        try {
                            const path = shortestPath(graph, door1.key(), door2.key());
                            let newDoor1 = newDoors[direction1];
                            let newDoor2 = newDoors[direction2];
                            if (!newDoor1) {
                                newDoor1 = new Door(room.id, direction1, door1.position)
                                newDoors[direction1] = newDoor1
                            }
                            if (!newDoor2) {
                                newDoor2 = new Door(room.id, direction2, door2.position)
                                newDoors[direction2] = newDoor2
                            }
                            const currentDistance = newDoor1.distances[direction2];
                            if (currentDistance == undefined || path.weight < currentDistance) {
                                newDoor1.distances[direction2] = path.weight;
                                newDoor1.position = door1.position;
                                newDoor2.distances[direction1] = path.weight;
                                newDoor2.position = door2.position;
                            } 
                        } catch(error) {
                            if (error.message != "No path found") {
                                throw error;
                            }
                        }                    
                    })                    
                }) 
            })                
        })
        room.doors[level + 1] = newDoors;
        
    }
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */     
    solvePart1(input, data={}) {        
        const rooms = input.toString('utf8').split("\n\n\n").map(s => {
            const [lineId, recursive, mundane] = s.split("\n\n");
            return new Room(
                /Room "(.*)":/.exec(lineId)[1],
                recursive,
                mundane
            )

        }).reduce((map, r) => {
            map.set(r.id, r);
            return map;
        }, new Map());
        for (let n = 0; n < 9; n++) {
            rooms.forEach(r => {
                this.applyRecursion(rooms, r, n);
                const summary = new Set();
                r.doors[n + 1].forEach((door, direction1) => {
                    Object.keys(door.distances).forEach(direction2 => {
                        summary.add(`${[direction1, direction2].sort().join("->")} ${door.distances[direction2]}`)
                    })
                });
                console.log(`${r.id} ${Array.from(summary).join(", ")}`);
            })                        
        }
        return rooms.get("T").doors[9].west.distances["east"].toString();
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

